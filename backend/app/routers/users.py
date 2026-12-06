from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from psycopg import Connection, errors
from pydantic import BaseModel, EmailStr, Field, StringConstraints, field_validator

from app.db import get_conn
from app.deps import require_admin
from app.security import hash_password

router = APIRouter(prefix="/users", tags=["users"])


class UserCreate(BaseModel):
    email: EmailStr = Field(max_length=254)
    password: str = Field(min_length=8, max_length=72)  # bcrypt bierze max 72 bajty
    # strip_whitespace: same spacje nie przejdą jako imię
    first_name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=50)]
    last_name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=80)]

    @field_validator("password")
    @classmethod
    def password_bytes(cls, v: str) -> str:
        # bcrypt liczy bajty, a polskie znaki mają po 2 bajty w UTF-8
        if len(v.encode()) > 72:
            raise ValueError("Hasło jest za długie (max 72 bajty)")
        return v


class UserDeactivate(BaseModel):
    new_pm_id: int | None = None


@router.post("", status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_admin)])
def create_user(data: UserCreate, conn: Connection = Depends(get_conn)):
    try:
        user = conn.execute(
            "INSERT INTO users (email, password_hash) VALUES (%s, %s) RETURNING id, email, role",
            (data.email, hash_password(data.password)),
        ).fetchone()
    except errors.UniqueViolation:
        raise HTTPException(status.HTTP_409_CONFLICT, "Konto z tym e-mailem już istnieje")

    conn.execute(
        "INSERT INTO user_profiles (user_id, first_name, last_name) VALUES (%s, %s, %s)",
        (user["id"], data.first_name, data.last_name),
    )
    return user


@router.post("/{user_id}/deactivate", status_code=status.HTTP_204_NO_CONTENT)
def deactivate_user(
    user_id: int,
    data: UserDeactivate,
    conn: Connection = Depends(get_conn),
    admin: dict = Depends(require_admin),
):
    try:
        conn.execute(
            "CALL deactivate_user(%s, %s, %s)",
            (user_id, admin["id"], data.new_pm_id),
        )
    except errors.RaiseException as e:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, e.diag.message_primary)
