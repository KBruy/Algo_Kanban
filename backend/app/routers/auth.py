import hashlib
import secrets

from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi.security import OAuth2PasswordRequestForm
from psycopg import Connection
from pydantic import BaseModel, EmailStr, Field, field_validator

from app.config import settings
from app.db import get_conn
from app.deps import get_current_user
from app.limiter import RateLimiter, client_ip
from app.mailer import send_mail
from app.security import create_access_token, hash_password, verify_password

router = APIRouter(prefix="/auth", tags=["auth"])

password_limiter = RateLimiter(window=15 * 60)  # zgadywanie hasła
reset_mail_limiter = RateLimiter(window=60 * 60)  # maile z linkiem do resetu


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


def login_limits(email: str, ip: str) -> dict[tuple, int]:
    """Ile złych haseł wolno wpisać w 15 minut.

    Z jednego adresu na jedno konto idzie najwyżej 5 z 20 prób, więc jedna osoba
    nie zablokuje komuś konta. Cała uczelnia może mieć jeden adres, stąd 30.
    """
    return {("account+ip", email, ip): 5, ("account", email): 20, ("ip", ip): 30}


@router.post("/login")
def login(
    request: Request,
    form: OAuth2PasswordRequestForm = Depends(),
    conn: Connection = Depends(get_conn),
):
    # Ten sam zapis e-maila idzie do limitu i do zapytania, żeby inną pisownią
    # nie dało się obejść limitu. Dłuższego niż 254 znaki nie ma w bazie.
    email = form.username.lower()[:254]
    limits = login_limits(email, client_ip(request))
    password_limiter.hit(limits)
    user = conn.execute(
        "SELECT id, password_hash FROM users WHERE lower(email) = %s AND is_active",
        (email,),
    ).fetchone()
    if user is None or not verify_password(form.password, user["password_hash"]):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Zły e-mail lub hasło")
    password_limiter.undo(limits)  # udane logowanie nie zużywa limitu
    return {"access_token": create_access_token(user["id"]), "token_type": "bearer"}


@router.get("/me")
def me(user: dict = Depends(get_current_user)):
    return user


@router.post("/change-password", status_code=status.HTTP_204_NO_CONTENT)
def change_password(data: PasswordChange, conn: Connection = Depends(get_conn),
                    user: dict = Depends(get_current_user)):
    """Zmiana własnego hasła; zdejmuje wymóg zmiany hasła po pierwszym logowaniu."""
    limits = {("change-password", user["id"]): 5}  # ktoś mógł przejąć samą sesję
    password_limiter.hit(limits)
    current = conn.execute("SELECT password_hash FROM users WHERE id = %s",
                           (user["id"],)).fetchone()
    if not verify_password(data.old_password, current["password_hash"]):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Obecne hasło jest niepoprawne")
    password_limiter.undo(limits)
    if data.new_password == data.old_password:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Nowe hasło musi się różnić od obecnego")
    conn.execute(
        "UPDATE users SET password_hash = %s, must_change_password = false WHERE id = %s",
        (hash_password(data.new_password), user["id"]),
    )


@router.post("/forgot-password", status_code=status.HTTP_204_NO_CONTENT)
def forgot_password(request: Request, data: ForgotPassword, conn: Connection = Depends(get_conn)):
    """Reset hasła, krok 1: jednorazowy link ważny godzinę.

    Odpowiedź jest zawsze taka sama, żeby nie zdradzać, czy konto istnieje.
    Limit (też dla nieistniejących kont): 3 maile na godzinę na konto, 10 z jednego adresu.
    """
    email = data.email.lower()
    reset_mail_limiter.hit({("account", email): 3, ("ip", client_ip(request)): 10})
    user = conn.execute(
        "SELECT id, email FROM users WHERE lower(email) = %s AND is_active",
        (email,),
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
