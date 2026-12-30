from pathlib import Path

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

# .env leży w katalogu głównym repo (obok docker-compose.yml)
ENV_FILE = Path(__file__).resolve().parents[2] / ".env"
# domyślny katalog na avatary i zdjęcia z kart (poza gitem)
DEFAULT_UPLOAD_DIR = Path(__file__).resolve().parents[2] / "uploads"


class Settings(BaseSettings):
    # hide_input_in_errors: błąd w .env nie wypisze sekretów do konsoli
    model_config = SettingsConfigDict(env_file=ENV_FILE, extra="ignore", hide_input_in_errors=True)

    database_url: str
    jwt_secret: str
    jwt_expire_minutes: int = 480
    frontend_url: str = "http://localhost:5173"  # do linku w mailu z resetem hasła
    upload_dir: Path = DEFAULT_UPLOAD_DIR

    # Mail (Gmail: smtp.gmail.com, port 587, hasło aplikacji). Puste SMTP_HOST = brak wysyłki.
    smtp_host: str = ""
    smtp_port: int = 587
    smtp_timeout: int = 10  # sekundy, żeby request nie wisiał na niedostępnym serwerze
    smtp_user: str = ""
    smtp_password: str = ""
    mail_from: str = ""
    mail_console: bool = False  # tylko lokalnie: treść maili w konsoli zamiast wysyłki

    @field_validator("jwt_secret")
    @classmethod
    def own_jwt_secret(cls, v: str) -> str:
        # Kto zna ten klucz, sam podpisze sobie token admina. Dawny przykład z .env.example
        # jest w historii publicznego repo, więc backend z nim nie wystartuje.
        if len(v) < 32 or v == "change-me-to-a-long-random-string":
            raise ValueError("wygeneruj własny klucz (min. 32 znaki) i wpisz go do .env:"
                             ' python3 -c "import secrets; print(secrets.token_hex(32))"')
        return v


settings = Settings()
