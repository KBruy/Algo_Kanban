"""Dodanie i zdjęcie tagu z karty."""

from fastapi import APIRouter, Depends, HTTPException, status
from psycopg import Connection
from pydantic import BaseModel

from app.db import get_conn
from app.deps import get_current_user
from app.routers.cards.core import get_card_or_404, lock_card

router = APIRouter()


class TagAdd(BaseModel):
    tag_id: int


@router.post("/cards/{card_id}/tags", status_code=status.HTTP_201_CREATED)
def add_tag(card_id: int, data: TagAdd, conn: Connection = Depends(get_conn),
            user: dict = Depends(get_current_user)):
    card = lock_card(conn, card_id)
    # klucz złożony (tag_id, category_id) odrzuci tag z innej kategorii (400 z errors.py)
    conn.execute(
        "INSERT INTO card_tags (card_id, tag_id, category_id) VALUES (%s, %s, %s)",
        (card_id, data.tag_id, card["category_id"]),
    )
    conn.execute(
        "INSERT INTO card_events (card_id, type, actor_id, tag_id, new_value)"
        " SELECT %s, 'tag_added', %s, id, name FROM tags WHERE id = %s",
        (card_id, user["id"], data.tag_id),
    )
    return get_card_or_404(conn, card_id)


@router.delete("/cards/{card_id}/tags/{tag_id}")
def remove_tag(card_id: int, tag_id: int, conn: Connection = Depends(get_conn),
               user: dict = Depends(get_current_user)):
    lock_card(conn, card_id)
    removed = conn.execute(
        "DELETE FROM card_tags WHERE card_id = %s AND tag_id = %s RETURNING tag_id",
        (card_id, tag_id),
    ).fetchone()
    if removed is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Karta nie ma tego tagu")
    conn.execute(
        "INSERT INTO card_events (card_id, type, actor_id, tag_id, old_value)"
        " SELECT %s, 'tag_removed', %s, id, name FROM tags WHERE id = %s",
        (card_id, user["id"], tag_id),
    )
    return get_card_or_404(conn, card_id)
