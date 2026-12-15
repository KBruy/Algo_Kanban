"""T2: przesunięcie karty do innej kolumny i do innego panelu."""

from fastapi import APIRouter, Depends, HTTPException, status
from psycopg import Connection
from pydantic import BaseModel, Field

from app.db import get_conn
from app.deps import get_current_user
from app.routers.cards.core import get_card_or_404, lock_card

router = APIRouter()


class CardMove(BaseModel):
    column_id: int
    position: int = Field(ge=1)


class CardPanelChange(BaseModel):
    panel_id: int


@router.post("/cards/{card_id}/move")
def move_card(card_id: int, data: CardMove, conn: Connection = Depends(get_conn),
              user: dict = Depends(get_current_user)):
    """T2: przesunięcie karty; reguły (przypisana osoba, archiwum, kategoria) sprawdza procedura."""
    conn.execute("CALL move_card(%s, %s, %s, %s)",
                 (card_id, data.column_id, data.position, user["id"]))
    return get_card_or_404(conn, card_id)


@router.post("/cards/{card_id}/panel")
def change_panel(card_id: int, data: CardPanelChange, conn: Connection = Depends(get_conn),
                 user: dict = Depends(get_current_user)):
    """Przeniesienie karty do innego panelu tej samej kategorii, na koniec tej samej kolumny."""
    card = lock_card(conn, card_id)
    target = conn.execute(
        "SELECT name FROM panels WHERE id = %s AND category_id = %s AND is_active FOR UPDATE",
        (data.panel_id, card["category_id"]),
    ).fetchone()
    if target is None or data.panel_id == card["panel_id"]:
        raise HTTPException(status.HTTP_400_BAD_REQUEST,
                            "Docelowy panel musi być innym, otwartym panelem tej samej kategorii")
    if get_card_or_404(conn, card_id)["is_archived"]:
        raise HTTPException(status.HTTP_400_BAD_REQUEST,
                            "Karta jest w archiwum, najpierw trzeba ją przywrócić")

    old_panel = conn.execute("SELECT name FROM panels WHERE id = %s",
                             (card["panel_id"],)).fetchone()["name"]
    # zamknięcie luki w starym panelu
    conn.execute(
        "UPDATE cards SET position = position - 1"
        " WHERE panel_id = %s AND column_id = %s AND position > %s",
        (card["panel_id"], card["column_id"], card["position"]),
    )
    conn.execute(
        "UPDATE cards SET panel_id = %(panel)s,"
        " position = (SELECT count(*) + 1 FROM cards"
        "             WHERE panel_id = %(panel)s AND column_id = %(column)s)"
        " WHERE id = %(card)s",
        {"panel": data.panel_id, "column": card["column_id"], "card": card_id},
    )
    conn.execute(
        "INSERT INTO card_events (card_id, type, actor_id, old_value, new_value)"
        " VALUES (%s, 'panel_changed', %s, %s, %s)",
        (card_id, user["id"], old_panel, target["name"]),
    )
    return get_card_or_404(conn, card_id)
