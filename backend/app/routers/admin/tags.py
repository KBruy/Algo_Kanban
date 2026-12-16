"""Admin: tagi kategorii (tworzenie, edycja, usuwanie)."""

from typing import Annotated, Literal

from fastapi import APIRouter, Depends, HTTPException, status
from psycopg import Connection, errors
from pydantic import BaseModel, StringConstraints

from app.db import get_conn
from app.deps import require_admin

router = APIRouter()


TagColor = Literal["red", "orange", "yellow", "green", "teal", "blue",
                   "purple", "pink", "brown", "gray", "black", "white"]


class TagCreate(BaseModel):
    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=30)]
    color: TagColor


@router.post("/categories/{category_id}/tags", status_code=status.HTTP_201_CREATED)
def create_tag(category_id: int, data: TagCreate, conn: Connection = Depends(get_conn)):
    category = conn.execute("SELECT is_active FROM categories WHERE id = %s",
                            (category_id,)).fetchone()
    if category is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Kategoria nie istnieje")
    if not category["is_active"]:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Kategoria jest zarchiwizowana")
    try:
        return conn.execute(
            "INSERT INTO tags (category_id, name, color) VALUES (%s, %s, %s)"
            " RETURNING id, category_id, name, color",
            (category_id, data.name, data.color),
        ).fetchone()
    except errors.UniqueViolation:
        raise HTTPException(status.HTTP_409_CONFLICT, "Taki tag już jest w tej kategorii")


class TagUpdate(BaseModel):
    """Wysyłasz tylko pola do zmiany."""
    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=30)] = None
    color: TagColor = None


@router.patch("/tags/{tag_id}")
def update_tag(tag_id: int, data: TagUpdate, conn: Connection = Depends(get_conn)):
    changes = data.model_dump(exclude_unset=True)  # null daje 422
    tag = conn.execute("SELECT id FROM tags WHERE id = %s FOR UPDATE", (tag_id,)).fetchone()
    if tag is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Taki tag nie istnieje")
    try:
        for field, value in changes.items():
            # nazwa kolumny pochodzi z modelu (stała lista), wartość idzie jako parametr
            conn.execute(f"UPDATE tags SET {field} = %s WHERE id = %s", (value, tag_id))
    except errors.UniqueViolation:
        raise HTTPException(status.HTTP_409_CONFLICT, "Taki tag już jest w tej kategorii")
    return conn.execute("SELECT id, category_id, name, color FROM tags WHERE id = %s",
                        (tag_id,)).fetchone()


@router.delete("/tags/{tag_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_tag(tag_id: int, conn: Connection = Depends(get_conn),
               admin: dict = Depends(require_admin)):
    """Usunięcie tagu kategorii; karty, które go miały, dostają wpis tag_removed w historii."""
    if conn.execute("SELECT 1 FROM tags WHERE id = %s FOR UPDATE",
                    (tag_id,)).fetchone() is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Taki tag nie istnieje")
    conn.execute(
        "INSERT INTO card_events (card_id, type, actor_id, tag_id, old_value)"
        " SELECT ct.card_id, 'tag_removed', %s, t.id, t.name"
        " FROM card_tags ct JOIN tags t ON t.id = ct.tag_id WHERE ct.tag_id = %s",
        (admin["id"], tag_id),
    )
    conn.execute("DELETE FROM tags WHERE id = %s", (tag_id,))
