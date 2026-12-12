from fastapi import APIRouter, Depends, HTTPException, status
from psycopg import Connection
from pydantic import BaseModel, Field

from app.db import get_conn
from app.deps import get_current_user, require_admin

router = APIRouter(prefix="/categories", tags=["categories"])


class CategoryCreate(BaseModel):
    name: str = Field(min_length=1, max_length=50)


class ColumnCreate(BaseModel):
    name: str = Field(min_length=1, max_length=50)


def get_category_or_404(conn: Connection, category_id: int) -> dict:
    category = conn.execute(
        "SELECT id, name, position, is_active FROM categories WHERE id = %s",
        (category_id,),
    ).fetchone()
    if category is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Kategoria nie istnieje")
    return category


@router.get("", dependencies=[Depends(get_current_user)])
def list_categories(conn: Connection = Depends(get_conn)):
    return conn.execute(
        "SELECT id, name, position FROM categories WHERE is_active ORDER BY position"
    ).fetchall()


@router.post("", status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_admin)])
def create_category(data: CategoryCreate, conn: Connection = Depends(get_conn)):
    # procedura tworzy kategorię razem z kolumną Done
    row = conn.execute("CALL create_category(%s, NULL)", (data.name.strip(),)).fetchone()
    return get_category_or_404(conn, row["p_category_id"])


@router.get("/{category_id}/columns", dependencies=[Depends(get_current_user)])
def list_columns(category_id: int, conn: Connection = Depends(get_conn)):
    get_category_or_404(conn, category_id)
    return conn.execute(
        "SELECT id, name, position, is_done FROM board_columns"
        " WHERE category_id = %s ORDER BY position",
        (category_id,),
    ).fetchall()


@router.get("/{category_id}/tags", dependencies=[Depends(get_current_user)])
def list_tags(category_id: int, conn: Connection = Depends(get_conn)):
    """Tagi kategorii: do filtra tablicy, do karty i do wyboru sekcji w profilu."""
    get_category_or_404(conn, category_id)
    return conn.execute(
        "SELECT id, name, color FROM tags WHERE category_id = %s ORDER BY name",
        (category_id,),
    ).fetchall()


@router.post("/{category_id}/columns", status_code=status.HTTP_201_CREATED,
             dependencies=[Depends(require_admin)])
def create_column(category_id: int, data: ColumnCreate, conn: Connection = Depends(get_conn)):
    get_category_or_404(conn, category_id)
    # blokada kategorii: równoległe dodawanie kolumn nie dostanie tej samej pozycji
    conn.execute("SELECT 1 FROM categories WHERE id = %s FOR UPDATE", (category_id,))
    # nowa kolumna trafia tuż przed Done, Done zostaje ostatnia
    position = conn.execute(
        "SELECT coalesce(max(position), 0) + 1 AS position FROM board_columns"
        " WHERE category_id = %s AND NOT is_done",
        (category_id,),
    ).fetchone()["position"]
    conn.execute(
        "UPDATE board_columns SET position = %s WHERE category_id = %s AND is_done",
        (position + 1, category_id),
    )
    return conn.execute(
        "INSERT INTO board_columns (category_id, name, position) VALUES (%s, %s, %s)"
        " RETURNING id, name, position, is_done",
        (category_id, data.name.strip(), position),
    ).fetchone()


@router.get("/{category_id}/panels", dependencies=[Depends(get_current_user)])
def list_panels(category_id: int, include_closed: bool = False,
                conn: Connection = Depends(get_conn)):
    get_category_or_404(conn, category_id)
    return conn.execute(
        "SELECT p.id, p.name, p.repo_url, p.pm_id, p.position, p.is_active,"
        "       s.active_count, s.done_count"
        " FROM panels p JOIN v_panel_stats s ON s.panel_id = p.id"
        " WHERE p.category_id = %s AND (p.is_active OR %s)"
        " ORDER BY p.position",
        (category_id, include_closed),
    ).fetchall()
