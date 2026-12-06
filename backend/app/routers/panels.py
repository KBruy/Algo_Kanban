from fastapi import APIRouter, Depends, HTTPException, status
from psycopg import Connection
from pydantic import BaseModel, Field

from app.db import get_conn
from app.deps import get_current_user, require_admin

router = APIRouter(prefix="/panels", tags=["panels"])


class PanelCreate(BaseModel):
    category_id: int
    name: str = Field(min_length=1, max_length=80)
    pm_id: int
    repo_url: str | None = Field(default=None, max_length=255, pattern=r"^https://github\.com/.+")


@router.post("", status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_admin)])
def create_panel(data: PanelCreate, conn: Connection = Depends(get_conn)):
    pm = conn.execute(
        "SELECT 1 FROM users WHERE id = %s AND is_active", (data.pm_id,)
    ).fetchone()
    if pm is None:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "PM-em może być tylko aktywne konto")

    # blokada kategorii: równoległe tworzenie paneli nie dostanie tej samej pozycji
    conn.execute("SELECT 1 FROM categories WHERE id = %s FOR UPDATE", (data.category_id,))
    return conn.execute(
        "INSERT INTO panels (category_id, name, repo_url, pm_id, position)"
        " VALUES (%s, %s, %s, %s,"
        "         (SELECT coalesce(max(position), 0) + 1 FROM panels WHERE category_id = %s))"
        " RETURNING id, category_id, name, repo_url, pm_id, position, is_active",
        (data.category_id, data.name.strip(), data.repo_url, data.pm_id, data.category_id),
    ).fetchone()


@router.post("/{panel_id}/close", status_code=status.HTTP_204_NO_CONTENT)
def close_panel(panel_id: int, conn: Connection = Depends(get_conn),
                user: dict = Depends(get_current_user)):
    """T6: zamknięcie panelu. Może admin albo PM tego panelu."""
    panel = conn.execute("SELECT pm_id FROM panels WHERE id = %s", (panel_id,)).fetchone()
    if panel is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Panel nie istnieje")
    if user["role"] != "admin" and user["id"] != panel["pm_id"]:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Panel zamyka admin albo jego PM")

    conn.execute("CALL close_panel(%s)", (panel_id,))
