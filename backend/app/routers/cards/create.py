"""T1: tworzenie karty."""
from datetime import date
from typing import Literal

from fastapi import APIRouter, Depends, status
from psycopg import Connection
from pydantic import BaseModel, Field

from app.db import get_conn
from app.deps import get_current_user
from app.routers.cards.core import get_card_or_404

router = APIRouter()


class CardCreate(BaseModel):
    title: str = Field(min_length=1, max_length=150)
    description: str | None = Field(default=None, max_length=7000)
    priority: Literal["P0", "P1", "P2", "NTH"] = "P2"
    effort: Literal["S", "M", "L", "XL"] | None = None
    deadline: date | None = None
    assignee_ids: list[int] = []
    tag_ids: list[int] = []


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
