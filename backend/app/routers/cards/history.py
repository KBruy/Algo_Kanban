"""Historia karty: komentarze i logi na jednej osi czasu."""

from fastapi import APIRouter, Depends
from psycopg import Connection

from app.db import get_conn
from app.deps import get_current_user
from app.routers.cards.core import get_card_or_404

router = APIRouter()


@router.get("/cards/{card_id}/history", dependencies=[Depends(get_current_user)])
def card_history(card_id: int, conn: Connection = Depends(get_conn)):
    """Komentarze i zdarzenia z logu na jednej osi czasu (od najstarszych)."""
    get_card_or_404(conn, card_id)
    return conn.execute(
        """
        SELECT 'comment' AS kind, cm.id, cm.created_at, cm.author_id AS actor_id,
               up.first_name || ' ' || up.last_name AS actor,
               NULL AS type, cm.content, NULL AS old_value, NULL AS new_value,
               NULL AS target_user
        FROM comments cm
        JOIN user_profiles up ON up.user_id = cm.author_id
        WHERE cm.card_id = %(card)s
        UNION ALL
        SELECT 'event', e.id, e.created_at, e.actor_id,
               up.first_name || ' ' || up.last_name,
               e.type::text, NULL, e.old_value, e.new_value,
               tu.first_name || ' ' || tu.last_name
        FROM card_events e
        JOIN user_profiles up      ON up.user_id = e.actor_id
        LEFT JOIN user_profiles tu ON tu.user_id = e.target_user_id
        WHERE e.card_id = %(card)s
        ORDER BY created_at, kind DESC, id
        """,
        {"card": card_id},
    ).fetchall()
