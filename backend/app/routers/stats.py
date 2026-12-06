from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query, status
from psycopg import Connection

from app.db import get_conn
from app.deps import get_current_user

router = APIRouter(tags=["stats"], dependencies=[Depends(get_current_user)])

# Okres: date_to jest włącznie (w SQL < date_to + 1 dzień).
# Brak panel_ids = wszystkie panele.


def check_period(date_from: date, date_to: date) -> None:
    if date_from > date_to:
        raise HTTPException(status.HTTP_400_BAD_REQUEST,
                            "Data początkowa nie może być po końcowej")


@router.get("/stats/panels")
def panel_stats(date_from: date, date_to: date, panel_ids: list[int] = Query(default=[]),
                conn: Connection = Depends(get_conn)):
    """Z1: aktywne zadania paneli i zadania zamknięte w okresie."""
    check_period(date_from, date_to)
    return conn.execute(
        """
        SELECT p.id AS panel_id, p.name AS panel, cat.name AS category, p.is_active,
               count(cs.card_id) FILTER (WHERE NOT cs.is_done) AS active,
               count(cs.card_id) FILTER (WHERE cs.is_done
                                           AND cs.status_since >= %(from)s
                                           AND cs.status_since < %(to)s::date + 1) AS closed
        FROM panels p
        JOIN categories cat ON cat.id = p.category_id
        LEFT JOIN v_card_status cs ON cs.panel_id = p.id
        WHERE cardinality(%(ids)s::int[]) = 0 OR p.id = ANY (%(ids)s::int[])
        GROUP BY p.id, p.name, cat.name, cat.position, p.position
        ORDER BY cat.position, p.position
        """,
        {"from": date_from, "to": date_to, "ids": panel_ids},
    ).fetchall()


@router.get("/stats/ranking")
def ranking(date_from: date, date_to: date, panel_ids: list[int] = Query(default=[]),
            conn: Connection = Depends(get_conn)):
    """Z2: ranking członków wg liczby zamkniętych zadań w okresie."""
    check_period(date_from, date_to)
    return conn.execute(
        """
        SELECT rank() OVER (ORDER BY count(*) DESC) AS place,
               a.user_id, up.first_name, up.last_name, count(*) AS closed
        FROM v_closed_card_assignees a
        JOIN user_profiles up ON up.user_id = a.user_id
        WHERE a.closed_at >= %(from)s AND a.closed_at < %(to)s::date + 1
          AND (cardinality(%(ids)s::int[]) = 0 OR a.panel_id = ANY (%(ids)s::int[]))
        GROUP BY a.user_id, up.first_name, up.last_name
        ORDER BY place, up.last_name, up.first_name
        """,
        {"from": date_from, "to": date_to, "ids": panel_ids},
    ).fetchall()


@router.get("/members")
def members(q: str | None = None, field_of_study_id: int | None = None,
            sections: list[str] = Query(default=[]), conn: Connection = Depends(get_conn)):
    """Lista członków z filtrami; filtr sekcji to Z3 (osoba ma wszystkie wybrane sekcje)."""
    rows = conn.execute(
        """
        SELECT m.user_id, m.first_name, m.last_name, m.student_number, m.club_function,
               m.study_year, m.department, m.field_short_name, m.field_name,
               m.role, m.is_active, m.sections, m.completed_count
        FROM v_member_list m
        WHERE (%(q)s::text IS NULL
               OR m.first_name || ' ' || m.last_name ILIKE '%%' || %(q)s || '%%'
               OR m.student_number = %(q)s)
          AND (%(field)s::int IS NULL OR m.field_of_study_id = %(field)s)
          AND (cardinality(%(sections)s::text[]) = 0
               OR m.user_id IN (SELECT ut.user_id
                                FROM user_tags ut
                                JOIN tags t ON t.id = ut.tag_id
                                WHERE t.name = ANY (%(sections)s::text[])
                                GROUP BY ut.user_id
                                HAVING count(DISTINCT t.name) = cardinality(%(sections)s::text[])))
        ORDER BY m.last_name, m.first_name
        """,
        {"q": q.strip() if q else None, "field": field_of_study_id, "sections": sorted(set(sections))},  # bez powtórzeń
    ).fetchall()
    # licznik aktywnych członków (bez opiekuna)
    active_count = sum(1 for r in rows if r["is_active"] and r["club_function"] != "supervisor")
    return {"active_count": active_count, "members": rows}
