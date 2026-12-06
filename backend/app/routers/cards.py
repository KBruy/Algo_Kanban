from datetime import date
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, status
from psycopg import Connection
from pydantic import BaseModel, Field

from app.db import get_conn
from app.deps import get_current_user

router = APIRouter(tags=["cards"])


class CardCreate(BaseModel):
    title: str = Field(min_length=1, max_length=150)
    description: str | None = Field(default=None, max_length=7000)
    priority: Literal["P0", "P1", "P2", "NTH"] = "P2"
    effort: Literal["S", "M", "L", "XL"] | None = None
    deadline: date | None = None
    assignee_ids: list[int] = []
    tag_ids: list[int] = []


class CardMove(BaseModel):
    column_id: int
    position: int = Field(ge=1)


class AssigneeAdd(BaseModel):
    user_id: int


# Karta z osobami i tagami; json_agg składa listy od razu w bazie
CARD_SELECT = """
    SELECT c.id, c.panel_id, c.column_id, c.position, c.title, c.description,
           c.priority, c.effort, c.deadline, c.author_id, c.created_at,
           cs.days_in_status, cs.is_archived,
           coalesce((SELECT json_agg(json_build_object(
                        'id', u.id, 'first_name', up.first_name, 'last_name', up.last_name)
                        ORDER BY up.last_name)
                     FROM card_assignees ca
                     JOIN users u          ON u.id = ca.user_id
                     JOIN user_profiles up ON up.user_id = u.id
                     WHERE ca.card_id = c.id), '[]') AS assignees,
           coalesce((SELECT json_agg(json_build_object(
                        'id', t.id, 'name', t.name, 'color', t.color) ORDER BY t.name)
                     FROM card_tags ct
                     JOIN tags t ON t.id = ct.tag_id
                     WHERE ct.card_id = c.id), '[]') AS tags
    FROM cards c
    JOIN v_card_status cs ON cs.card_id = c.id
"""


def get_card_or_404(conn: Connection, card_id: int) -> dict:
    card = conn.execute(CARD_SELECT + " WHERE c.id = %s", (card_id,)).fetchone()
    if card is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Karta nie istnieje")
    return card


@router.post("/panels/{panel_id}/cards", status_code=status.HTTP_201_CREATED)
def create_card(panel_id: int, data: CardCreate, conn: Connection = Depends(get_conn),
                user: dict = Depends(get_current_user)):
    """T1: nowa karta trafia na dół pierwszej kolumny."""
    row = conn.execute(
        "CALL create_card(p_panel_id => %s, p_author_id => %s, p_title => %s,"
        " p_description => %s, p_priority => %s, p_effort => %s, p_deadline => %s,"
        " p_assignee_ids => %s::int[], p_tag_ids => %s::int[])",
        (panel_id, user["id"], data.title.strip(), data.description, data.priority,
         data.effort, data.deadline, data.assignee_ids, data.tag_ids),
    ).fetchone()
    return get_card_or_404(conn, row["p_card_id"])


@router.get("/panels/{panel_id}/board", dependencies=[Depends(get_current_user)])
def get_board(panel_id: int, conn: Connection = Depends(get_conn)):
    """Kolumny panelu z kartami (bez kart z archiwum)."""
    panel = conn.execute(
        "SELECT id, category_id, name, repo_url, pm_id, is_active FROM panels WHERE id = %s",
        (panel_id,),
    ).fetchone()
    if panel is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Panel nie istnieje")

    columns = conn.execute(
        "SELECT id, name, position, is_done FROM board_columns"
        " WHERE category_id = %s ORDER BY position",
        (panel["category_id"],),
    ).fetchall()
    cards = conn.execute(
        CARD_SELECT + " WHERE c.panel_id = %s AND NOT cs.is_archived ORDER BY c.position",
        (panel_id,),
    ).fetchall()

    for column in columns:
        column["cards"] = [c for c in cards if c["column_id"] == column["id"]]
    return {**panel, "columns": columns}


@router.get("/cards/{card_id}", dependencies=[Depends(get_current_user)])
def get_card(card_id: int, conn: Connection = Depends(get_conn)):
    return get_card_or_404(conn, card_id)


@router.post("/cards/{card_id}/move")
def move_card(card_id: int, data: CardMove, conn: Connection = Depends(get_conn),
              user: dict = Depends(get_current_user)):
    """T2: przesunięcie karty; reguły (przypisana osoba, archiwum, kategoria) sprawdza procedura."""
    conn.execute("CALL move_card(%s, %s, %s, %s)",
                 (card_id, data.column_id, data.position, user["id"]))
    return get_card_or_404(conn, card_id)


@router.post("/cards/{card_id}/assignees", status_code=status.HTTP_201_CREATED)
def assign_user(card_id: int, data: AssigneeAdd, conn: Connection = Depends(get_conn),
                user: dict = Depends(get_current_user)):
    """T3: przypisanie osoby (tylko aktywne konto, karta poza Done)."""
    conn.execute("CALL assign_user(%s, %s, %s)", (card_id, data.user_id, user["id"]))
    return get_card_or_404(conn, card_id)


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
