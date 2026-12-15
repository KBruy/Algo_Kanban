"""Admin: archiwizacja i usuwanie kategorii."""

from fastapi import APIRouter, Depends, HTTPException, status
from psycopg import Connection

from app.db import get_conn

router = APIRouter()


@router.post("/categories/{category_id}/archive")
def archive_category(category_id: int, conn: Connection = Depends(get_conn)):
    """Archiwizacja kategorii, gdy wszystkie jej panele są zamknięte (zostaje w statystykach)."""
    category = conn.execute("SELECT is_active FROM categories WHERE id = %s FOR UPDATE",
                            (category_id,)).fetchone()
    if category is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Kategoria nie istnieje")
    if not category["is_active"]:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Kategoria jest już zarchiwizowana")
    if conn.execute("SELECT 1 FROM panels WHERE category_id = %s AND is_active",
                    (category_id,)).fetchone():
        raise HTTPException(status.HTTP_400_BAD_REQUEST,
                            "Najpierw zamknij wszystkie panele kategorii")
    return conn.execute(
        "UPDATE categories SET is_active = false WHERE id = %s"
        " RETURNING id, name, position, is_active",
        (category_id,),
    ).fetchone()


@router.delete("/categories/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_category(category_id: int, conn: Connection = Depends(get_conn)):
    """Usunięcie kategorii bez żadnych kart (razem z jej panelami, kolumnami i tagami)."""
    if conn.execute("SELECT 1 FROM categories WHERE id = %s FOR UPDATE",
                    (category_id,)).fetchone() is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Kategoria nie istnieje")
    if conn.execute("SELECT 1 FROM cards WHERE category_id = %s", (category_id,)).fetchone():
        raise HTTPException(status.HTTP_400_BAD_REQUEST,
                            "Kategoria ma karty, można ją tylko zarchiwizować")
    conn.execute("DELETE FROM categories WHERE id = %s", (category_id,))
