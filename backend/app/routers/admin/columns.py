"""Admin: kolumny kategorii (nazwa, kolejność, usuwanie pustej)."""

from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from psycopg import Connection, errors
from pydantic import BaseModel, Field, StringConstraints

from app.db import get_conn

router = APIRouter()


class ColumnRename(BaseModel):
    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=50)]


@router.patch("/columns/{column_id}")
def rename_column(column_id: int, data: ColumnRename, conn: Connection = Depends(get_conn)):
    """Zmiana nazwy kolumny; historia kart zostaje ze starą nazwą (logi trzymają nazwy)."""
    try:
        column = conn.execute(
            "UPDATE board_columns SET name = %s WHERE id = %s"
            " RETURNING id, category_id, name, position, is_done",
            (data.name, column_id),
        ).fetchone()
    except errors.UniqueViolation:
        raise HTTPException(status.HTTP_409_CONFLICT, "Taka kolumna już jest w tej kategorii")
    if column is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Taka kolumna nie istnieje")
    return column


class ColumnOrder(BaseModel):
    column_ids: list[int] = Field(min_length=1, max_length=50)  # kolumny bez Done, od lewej


@router.put("/categories/{category_id}/columns/order")
def reorder_columns(category_id: int, data: ColumnOrder, conn: Connection = Depends(get_conn)):
    """Nowa kolejność kolumn po przeciągnięciu; Done zawsze zostaje ostatnia."""
    # blokada kategorii, jak przy dodawaniu kolumny: pozycje zmienia jedna operacja naraz
    if conn.execute("SELECT 1 FROM categories WHERE id = %s FOR UPDATE",
                    (category_id,)).fetchone() is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Kategoria nie istnieje")
    current = conn.execute(
        "SELECT id FROM board_columns WHERE category_id = %s AND NOT is_done",
        (category_id,),
    ).fetchall()
    if len(data.column_ids) != len(set(data.column_ids)) \
            or set(data.column_ids) != {c["id"] for c in current}:
        raise HTTPException(status.HTTP_400_BAD_REQUEST,
                            "Podaj każdą kolumnę kategorii (oprócz Done) dokładnie raz")
    # karta bez przypisanych stoi w pierwszej kolumnie, więc pierwszą może zostać tylko taka,
    # poza którą nie ma kart bez przypisanych
    if conn.execute(
        "SELECT 1 FROM cards c JOIN board_columns bc ON bc.id = c.column_id"
        " WHERE c.category_id = %s AND NOT bc.is_done AND c.column_id <> %s"
        " AND NOT EXISTS (SELECT 1 FROM card_assignees ca WHERE ca.card_id = c.id)",
        (category_id, data.column_ids[0]),
    ).fetchone():
        raise HTTPException(status.HTTP_400_BAD_REQUEST,
                            "Karty bez przypisanych muszą zostać w pierwszej kolumnie")
    conn.execute(
        "UPDATE board_columns bc SET position = o.ord"
        " FROM unnest(%s::int[]) WITH ORDINALITY AS o(id, ord) WHERE bc.id = o.id",
        (data.column_ids,),
    )
    conn.execute("UPDATE board_columns SET position = %s WHERE category_id = %s AND is_done",
                 (len(data.column_ids) + 1, category_id))
    return conn.execute(
        "SELECT id, name, position, is_done FROM board_columns"
        " WHERE category_id = %s ORDER BY position",
        (category_id,),
    ).fetchall()


@router.delete("/columns/{column_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_column(column_id: int, conn: Connection = Depends(get_conn)):
    """Usunięcie pustej kolumny (bez kart we wszystkich panelach); Done zostaje zawsze."""
    column = conn.execute(
        "SELECT category_id, position, is_done FROM board_columns WHERE id = %s", (column_id,)
    ).fetchone()
    if column is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Taka kolumna nie istnieje")
    # blokada kategorii, jak przy dodawaniu i zmianie kolejności kolumn
    conn.execute("SELECT 1 FROM categories WHERE id = %s FOR UPDATE", (column["category_id"],))
    if column["is_done"]:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Kolumny Done nie można usunąć")
    if conn.execute("SELECT 1 FROM cards WHERE column_id = %s", (column_id,)).fetchone():
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Kolumna ma karty, najpierw je przenieś")
    if conn.execute(
        "SELECT count(*) AS n FROM board_columns WHERE category_id = %s AND NOT is_done",
        (column["category_id"],),
    ).fetchone()["n"] == 1:
        raise HTTPException(status.HTTP_400_BAD_REQUEST,
                            "Przed Done musi zostać co najmniej jedna kolumna")
    conn.execute("DELETE FROM board_columns WHERE id = %s", (column_id,))
    # zamknięcie luki w pozycjach
    conn.execute("UPDATE board_columns SET position = position - 1"
                 " WHERE category_id = %s AND position > %s",
                 (column["category_id"], column["position"]))
