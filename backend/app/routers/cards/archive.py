"""Zakładka Archiwum."""

from fastapi import APIRouter, Depends
from psycopg import Connection

from app.db import get_conn
from app.deps import get_current_user

router = APIRouter()


@router.get("/archive", dependencies=[Depends(get_current_user)])
def archive(category_id: int | None = None, q: str | None = None,
            conn: Connection = Depends(get_conn)):
    """Archiwum: karty w Done od ponad 5 dni, od ostatnio zamkniętych."""
    return conn.execute(
        """
        SELECT cc.card_id, cc.title, cc.category_id, cc.category_name,
               cc.panel_id, cc.panel_name, cc.closed_at,
               coalesce(json_agg(json_build_object(
                            'id', up.user_id, 'first_name', up.first_name,
                            'last_name', up.last_name) ORDER BY up.last_name)
                        FILTER (WHERE up.user_id IS NOT NULL), '[]') AS assignees
        FROM v_closed_cards cc
        LEFT JOIN card_assignees ca ON ca.card_id = cc.card_id
        LEFT JOIN user_profiles up  ON up.user_id = ca.user_id
        WHERE cc.is_archived
          AND (%(cat)s::int IS NULL OR cc.category_id = %(cat)s)
          AND (%(q)s::text IS NULL
               OR cc.title ILIKE '%%' || %(q)s || '%%' OR '#' || cc.card_id = %(q)s)
        GROUP BY cc.card_id, cc.title, cc.category_id, cc.category_name,
                 cc.panel_id, cc.panel_name, cc.closed_at
        ORDER BY cc.closed_at DESC
        """,
        {"cat": category_id, "q": q.strip() if q and q.strip() else None},
    ).fetchall()
