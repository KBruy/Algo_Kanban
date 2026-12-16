"""Przywrócenie karty z archiwum do widocznego Done."""

from fastapi import APIRouter, Depends, HTTPException, status
from psycopg import Connection

from app.db import get_conn
from app.deps import get_current_user
from app.routers.cards.core import get_card_or_404

router = APIRouter()


@router.post("/cards/{card_id}/restore")
def restore_card(card_id: int, conn: Connection = Depends(get_conn),
                 user: dict = Depends(get_current_user)):
    """T4: przywrócenie karty z archiwum do widocznego Done (wpis w historii)."""
    # blokada karty: drugie równoległe przywrócenie zobaczy już kartę poza archiwum
    conn.execute("SELECT 1 FROM cards WHERE id = %s FOR UPDATE", (card_id,))
    card = get_card_or_404(conn, card_id)
    if not card["is_archived"]:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Karta nie jest w archiwum")
    conn.execute(
        "INSERT INTO card_events (card_id, type, actor_id)"
        " VALUES (%s, 'restored_from_archive', %s)",
        (card_id, user["id"]),
    )
    return get_card_or_404(conn, card_id)
