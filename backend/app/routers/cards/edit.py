"""Edycja pól karty (każda zmiana trafia do logu)."""
from datetime import date
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, status
from psycopg import Connection
from pydantic import BaseModel, Field

from app.db import get_conn
from app.deps import get_current_user
from app.routers.cards.core import get_card_or_404, lock_card

router = APIRouter()


class CardUpdate(BaseModel):
    """Edycja karty: zmieniane są tylko pola wysłane w żądaniu."""
    title: str | None = Field(default=None, min_length=1, max_length=150)
    description: str | None = Field(default=None, max_length=7000)
    priority: Literal["P0", "P1", "P2", "NTH"] | None = None
    effort: Literal["S", "M", "L", "XL"] | None = None
    deadline: date | None = None


def can_edit_content(conn: Connection, card: dict, user: dict) -> bool:
    """Treść zadania (tytuł i opis) należy do autora, PM-a panelu i admina."""
    if user["role"] == "admin" or user["id"] == card["author_id"]:
        return True
    panel = conn.execute("SELECT pm_id FROM panels WHERE id = %s", (card["panel_id"],)).fetchone()
    return user["id"] == panel["pm_id"]


@router.patch("/cards/{card_id}")
def update_card(card_id: int, data: CardUpdate, conn: Connection = Depends(get_conn),
                user: dict = Depends(get_current_user)):
    """Edycja pól karty; każda zmiana trafia do historii (card_events).

    Tytuł i opis zmienia tylko autor, PM panelu albo admin, resztę każdy zalogowany.
    """
    card = lock_card(conn, card_id)
    changes = data.model_dump(exclude_unset=True)  # tylko pola, które przyszły w żądaniu
    if changes.keys() & {"title", "description"} and not can_edit_content(conn, card, user):
        raise HTTPException(status.HTTP_403_FORBIDDEN,
                            "Tytuł i opis zmienia osoba zgłaszająca, PM panelu albo admin")

    if changes.get("title") is not None:
        changes["title"] = changes["title"].strip()
    if "title" in changes and not changes["title"]:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Tytuł nie może być pusty")
    if "priority" in changes and changes["priority"] is None:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Priorytet jest obowiązkowy")
    if changes.get("deadline") and changes["deadline"] < date.today():
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Deadline nie może być w przeszłości")

    for field, new in changes.items():
        old = card[field]
        if old == new:
            continue
        # nazwa kolumny pochodzi z modelu (stała lista), wartość idzie jako parametr
        conn.execute(f"UPDATE cards SET {field} = %s WHERE id = %s", (new, card_id))
        if field == "description":  # opis bez treści w logu
            old_value = new_value = None
        else:
            old_value = None if old is None else str(old)
            new_value = None if new is None else str(new)
        conn.execute(
            "INSERT INTO card_events (card_id, type, actor_id, old_value, new_value)"
            " VALUES (%s, %s, %s, %s, %s)",
            (card_id, f"{field}_changed", user["id"], old_value, new_value),
        )
    return get_card_or_404(conn, card_id)
