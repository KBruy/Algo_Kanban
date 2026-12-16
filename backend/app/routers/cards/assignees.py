"""T3: przypisanie i zdjęcie osoby z karty."""

from fastapi import APIRouter, Depends, HTTPException, status
from psycopg import Connection
from pydantic import BaseModel

from app.db import get_conn
from app.deps import get_current_user
from app.routers.cards.core import get_card_or_404, lock_card

router = APIRouter()


class AssigneeAdd(BaseModel):
    user_id: int


@router.post("/cards/{card_id}/assignees", status_code=status.HTTP_201_CREATED)
def assign_user(card_id: int, data: AssigneeAdd, conn: Connection = Depends(get_conn),
                user: dict = Depends(get_current_user)):
    """T3: przypisanie osoby (tylko aktywne konto, karta poza Done)."""
    conn.execute("CALL assign_user(%s, %s, %s)", (card_id, data.user_id, user["id"]))
    return get_card_or_404(conn, card_id)


@router.delete("/cards/{card_id}/assignees/{user_id}")
def unassign_user(card_id: int, user_id: int, conn: Connection = Depends(get_conn),
                  user: dict = Depends(get_current_user)):
    card = lock_card(conn, card_id)
    if card["is_done"]:
        raise HTTPException(status.HTTP_400_BAD_REQUEST,
                            "Przypisanych nie można zmieniać, gdy karta jest w Done")
    removed = conn.execute(
        "DELETE FROM card_assignees WHERE card_id = %s AND user_id = %s RETURNING user_id",
        (card_id, user_id),
    ).fetchone()
    if removed is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Ta osoba nie jest przypisana do karty")
    conn.execute(
        "INSERT INTO card_events (card_id, type, actor_id, target_user_id)"
        " VALUES (%s, 'assignee_removed', %s, %s)",
        (card_id, user["id"], user_id),
    )
    return get_card_or_404(conn, card_id)
