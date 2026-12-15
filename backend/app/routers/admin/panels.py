"""Admin: edycja panelu (nazwa, repo, PM) i przywracanie zamkniętego."""

from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from psycopg import Connection, errors
from pydantic import BaseModel, Field, StringConstraints

from app.db import get_conn

router = APIRouter()


class PanelUpdate(BaseModel):
    """Wysyłasz tylko pola do zmiany; null w repo_url usuwa link."""
    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=80)] = None
    repo_url: str | None = Field(default=None, max_length=255, pattern=r"^https://github\.com/.+")
    pm_id: int = None


@router.patch("/panels/{panel_id}")
def update_panel(panel_id: int, data: PanelUpdate, conn: Connection = Depends(get_conn)):
    changes = data.model_dump(exclude_unset=True)  # null w nazwie daje 422
    if conn.execute("SELECT 1 FROM panels WHERE id = %s FOR UPDATE",
                    (panel_id,)).fetchone() is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Panel nie istnieje")
    if "pm_id" in changes and conn.execute(
            "SELECT 1 FROM users WHERE id = %s AND is_active", (changes["pm_id"],)
    ).fetchone() is None:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "PM-em może być tylko aktywne konto")
    try:
        for field, value in changes.items():
            # nazwa kolumny pochodzi z modelu (stała lista), wartość idzie jako parametr
            conn.execute(f"UPDATE panels SET {field} = %s WHERE id = %s", (value, panel_id))
    except errors.UniqueViolation:
        raise HTTPException(status.HTTP_409_CONFLICT, "Taki panel już jest w tej kategorii")
    return conn.execute(
        "SELECT id, category_id, name, repo_url, pm_id, position, is_active"
        " FROM panels WHERE id = %s",
        (panel_id,),
    ).fetchone()


@router.post("/panels/{panel_id}/restore")
def restore_panel(panel_id: int, conn: Connection = Depends(get_conn)):
    """Przywrócenie zamkniętego panelu na tablicę (przycisk „Przywróć”)."""
    panel = conn.execute(
        "SELECT p.is_active, u.is_active AS pm_active, c.is_active AS category_active"
        " FROM panels p JOIN users u ON u.id = p.pm_id JOIN categories c ON c.id = p.category_id"
        " WHERE p.id = %s FOR UPDATE OF p",
        (panel_id,),
    ).fetchone()
    if panel is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Panel nie istnieje")
    if panel["is_active"]:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Panel nie jest zamknięty")
    if not panel["category_active"]:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Kategoria panelu jest zarchiwizowana")
    if not panel["pm_active"]:
        # dezaktywacja przepina PM-a tylko w otwartych panelach
        raise HTTPException(status.HTTP_400_BAD_REQUEST,
                            "PM panelu ma nieaktywne konto, najpierw ustaw nowego PM-a")
    return conn.execute(
        "UPDATE panels SET is_active = true WHERE id = %s"
        " RETURNING id, category_id, name, repo_url, pm_id, position, is_active",
        (panel_id,),
    ).fetchone()
