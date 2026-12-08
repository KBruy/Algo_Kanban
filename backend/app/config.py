from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

# .env leży w katalogu głównym repo (obok docker-compose.yml)
ENV_FILE = Path(__file__).resolve().parents[2] / ".env"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=ENV_FILE, extra="ignore")

    database_url: str
    jwt_secret: str
    jwt_expire_minutes: int = 480
    frontend_url: str = "http://localhost:5173"  # do linku w mailu z resetem hasła


settings = Settings()
