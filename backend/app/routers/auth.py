import hashlib
import secrets

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from psycopg import Connection
from pydantic import BaseModel, EmailStr, Field, field_validator

from app.config import settings
from app.db import get_conn
from app.deps import get_current_user
from app.mailer import send_mail
from app.security import create_access_token, hash_password, verify_password

router = APIRouter(prefix="/auth", tags=["auth"])


class NewPassword(BaseModel):
    """Wspólne zasady nowego hasła (zmiana i reset)."""
    new_password: str = Field(min_length=8, max_length=72)

    @field_validator("new_password")
    @classmethod
    def password_bytes(cls, v: str) -> str:
        # bcrypt liczy bajty, a polskie znaki mają po 2 bajty w UTF-8
        if len(v.encode()) > 72:
            raise ValueError("Hasło jest za długie (max 72 bajty)")
        return v


class PasswordChange(NewPassword):
    old_password: str


class PasswordReset(NewPassword):
    token: str


class ForgotPassword(BaseModel):
    email: EmailStr


def hash_token(token: str) -> str:
    """W bazie trzymamy tylko SHA-256 tokenu (64 znaki hex), sam token idzie w mailu."""
    return hashlib.sha256(token.encode()).hexdigest()


@router.post("/login")
def login(
    form: OAuth2PasswordRequestForm = Depends(),
    conn: Connection = Depends(get_conn),
):
    user = conn.execute(
        "SELECT id, password_hash FROM users WHERE lower(email) = lower(%s) AND is_active",
        (form.username,),
    ).fetchone()
    if user is None or not verify_password(form.password, user["password_hash"]):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Zły e-mail lub hasło")
    return {"access_token": create_access_token(user["id"]), "token_type": "bearer"}


@router.get("/me")
def me(user: dict = Depends(get_current_user)):
    return user


@router.post("/change-password", status_code=status.HTTP_204_NO_CONTENT)
def change_password(data: PasswordChange, conn: Connection = Depends(get_conn),
                    user: dict = Depends(get_current_user)):
    """Zmiana własnego hasła; zdejmuje wymóg zmiany hasła po pierwszym logowaniu."""
    current = conn.execute("SELECT password_hash FROM users WHERE id = %s",
                           (user["id"],)).fetchone()
    if not verify_password(data.old_password, current["password_hash"]):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Obecne hasło jest niepoprawne")
    if data.new_password == data.old_password:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Nowe hasło musi się różnić od obecnego")
    conn.execute(
        "UPDATE users SET password_hash = %s, must_change_password = false WHERE id = %s",
        (hash_password(data.new_password), user["id"]),
    )


@router.post("/forgot-password", status_code=status.HTTP_204_NO_CONTENT)
def forgot_password(data: ForgotPassword, conn: Connection = Depends(get_conn)):
    """Reset hasła, krok 1: jednorazowy link ważny godzinę.

    Odpowiedź jest zawsze taka sama, żeby nie zdradzać, czy konto istnieje.
    """
    user = conn.execute(
        "SELECT id, email FROM users WHERE lower(email) = lower(%s) AND is_active",
        (data.email,),
    ).fetchone()
    if user is None:
        return
    token = secrets.token_urlsafe(32)
    conn.execute(
        "INSERT INTO password_reset_tokens (user_id, token_hash, expires_at)"
        " VALUES (%s, %s, now() + interval '1 hour')",
        (user["id"], hash_token(token)),
    )
    send_mail(
        user["email"],
        "Algo Kanban: reset hasła",
        "Aby ustawić nowe hasło, otwórz link (ważny godzinę):\n"
        f"{settings.frontend_url}/reset-password?token={token}\n\n"
        "Jeśli to nie Ty prosiłeś o reset, zignoruj tę wiadomość.",
    )


@router.post("/reset-password", status_code=status.HTTP_204_NO_CONTENT)
def reset_password(data: PasswordReset, conn: Connection = Depends(get_conn)):
    """Reset hasła, krok 2: token z linku można użyć raz i tylko przed upływem godziny."""
    token_hash = hash_token(data.token)
    expired = HTTPException(status.HTTP_400_BAD_REQUEST, "Link wygasł albo został już użyty")
    token = conn.execute(
        "SELECT user_id FROM password_reset_tokens"
        " WHERE token_hash = %s AND used_at IS NULL AND expires_at > now()",
        (token_hash,),
    ).fetchone()
    if token is None:
        raise expired
    # Najpierw blokada użytkownika, potem tokenu: ta sama kolejność co w deactivate_user,
    # więc obie operacje nie zakleszczą się nawzajem.
    conn.execute("SELECT 1 FROM users WHERE id = %s FOR UPDATE", (token["user_id"],))
    token = conn.execute(
        "UPDATE password_reset_tokens SET used_at = now()"
        " WHERE token_hash = %s AND used_at IS NULL AND expires_at > now()"
        " RETURNING user_id",
        (token_hash,),
    ).fetchone()
    if token is None:  # ktoś użył tego linku w międzyczasie
        raise expired
    conn.execute(
        "UPDATE users SET password_hash = %s, must_change_password = false"
        " WHERE id = %s AND is_active",
        (hash_password(data.new_password), token["user_id"]),
    )
