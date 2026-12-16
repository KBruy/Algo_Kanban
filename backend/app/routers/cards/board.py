"""Tablica panelu i tablica kategorii z filtrami."""
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query, status
from psycopg import Connection

from app.db import get_conn
from app.deps import get_current_user
from app.routers.cards.core import CARD_SELECT

router = APIRouter()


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


@router.get("/categories/{category_id}/board", dependencies=[Depends(get_current_user)])
def get_category_board(category_id: int, q: str | None = None,
                       priorities: list[Literal["P0", "P1", "P2", "NTH"]] = Query(default=[]),
                       assignee_ids: list[int] = Query(default=[]),
                       tag_ids: list[int] = Query(default=[]),
                       conn: Connection = Depends(get_conn)):
    """Ekran główny: otwarte panele kategorii z kartami (bez archiwum) i filtrami.

    q szuka w tytule albo po numerze (#12). Różne filtry łączy AND,
    wartości w jednym filtrze OR (np. dwa priorytety).
    """
    columns = conn.execute(
        "SELECT id, name, position, is_done FROM board_columns"
        " WHERE category_id = %s ORDER BY position",
        (category_id,),
    ).fetchall()
    if not columns:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Kategoria nie istnieje")

    panels = conn.execute(
        "SELECT id, name, repo_url, pm_id FROM panels"
        " WHERE category_id = %s AND is_active ORDER BY position",
        (category_id,),
    ).fetchall()
    cards = conn.execute(
        CARD_SELECT
        + """
        WHERE c.category_id = %(cat)s AND NOT cs.is_archived
          AND c.panel_id IN (SELECT id FROM panels WHERE category_id = %(cat)s AND is_active)
          AND (%(q)s::text IS NULL
               OR c.title ILIKE '%%' || %(q)s || '%%' OR '#' || c.id = %(q)s)
          AND (cardinality(%(prio)s::priority[]) = 0 OR c.priority = ANY (%(prio)s::priority[]))
          AND (cardinality(%(users)s::int[]) = 0
               OR EXISTS (SELECT 1 FROM card_assignees ca
                          WHERE ca.card_id = c.id AND ca.user_id = ANY (%(users)s::int[])))
          AND (cardinality(%(tags)s::int[]) = 0
               OR EXISTS (SELECT 1 FROM card_tags ct
                          WHERE ct.card_id = c.id AND ct.tag_id = ANY (%(tags)s::int[])))
        ORDER BY c.position
        """,
        {"cat": category_id, "q": q.strip() if q and q.strip() else None,
         "prio": priorities, "users": assignee_ids, "tags": tag_ids},
    ).fetchall()

    for panel in panels:
        panel["columns"] = {col["id"]: [] for col in columns}
    by_id = {p["id"]: p for p in panels}
    for card in cards:
        by_id[card["panel_id"]]["columns"][card["column_id"]].append(card)
    return {"columns": columns, "panels": panels}
