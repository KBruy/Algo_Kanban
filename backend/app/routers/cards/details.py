"""Szczegóły karty."""

from fastapi import APIRouter, Depends
from psycopg import Connection

from app.db import get_conn
from app.deps import get_current_user
from app.routers.cards.core import get_card_or_404

router = APIRouter()


@router.get("/cards/{card_id}", dependencies=[Depends(get_current_user)])
def get_card(card_id: int, conn: Connection = Depends(get_conn)):
    return get_card_or_404(conn, card_id)
