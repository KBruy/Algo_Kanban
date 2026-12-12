from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from psycopg import Connection, errors
from pydantic import BaseModel, EmailStr, Field, StringConstraints

from app.db import get_conn
from app.deps import require_admin

# Cały router tylko dla admina
router = APIRouter(prefix="/admin", tags=["admin"], dependencies=[Depends(require_admin)])


@router.get("/users")
def list_users(conn: Connection = Depends(get_conn)):
    """Lista kont dla panelu admina: dane z listy członków plus e-mail i GitHub."""
    return conn.execute(
        """
        SELECT user_id, email, role, is_active, first_name, last_name, student_number,
               club_function, study_year, department, field_short_name, field_name,
               github_url, sections, completed_count
        FROM v_member_list
        ORDER BY user_id
        """
    ).fetchall()


class UserUpdate(BaseModel):
    """Dane, które zmienia tylko admin. Wysyłasz tylko pola do zmiany."""
    first_name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=50)] = None
    last_name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=80)] = None
    student_number: str | None = Field(default=None, pattern=r"^[0-9]{6}$")  # null usuwa indeks
    email: EmailStr = Field(default=None, max_length=254)


@router.patch("/users/{user_id}")
def update_user(user_id: int, data: UserUpdate, conn: Connection = Depends(get_conn)):
    changes = data.model_dump(exclude_unset=True)  # null w imieniu lub nazwisku daje 422

    profile = conn.execute("SELECT club_function FROM user_profiles WHERE user_id = %s FOR UPDATE",
                           (user_id,)).fetchone()
    if profile is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Takie konto nie istnieje")
    if profile["club_function"] == "supervisor" and changes.get("student_number"):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Opiekun nie ma numeru indeksu")

    email = changes.pop("email", None)  # e-mail jest w users, reszta w user_profiles
    if email is not None:
        try:
            conn.execute("UPDATE users SET email = %s WHERE id = %s", (email, user_id))
        except errors.UniqueViolation:
            raise HTTPException(status.HTTP_409_CONFLICT, "Ten e-mail ma już inne konto")

    try:
        for field, value in changes.items():
            # nazwa kolumny pochodzi z modelu (stała lista), wartość idzie jako parametr
            conn.execute(f"UPDATE user_profiles SET {field} = %s WHERE user_id = %s",
                         (value, user_id))
    except errors.UniqueViolation:
        raise HTTPException(status.HTTP_409_CONFLICT, "Ten numer indeksu ma już inne konto")
    return conn.execute(
        "SELECT user_id, email, role, is_active, first_name, last_name, student_number,"
        " club_function FROM v_member_list WHERE user_id = %s",
        (user_id,),
    ).fetchone()
