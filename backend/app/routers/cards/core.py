"""Wspólne elementy endpointów kart: odczyt karty i blokada wiersza."""
from fastapi import HTTPException, status
from psycopg import Connection

# Karta z osobami i tagami; json_agg składa listy od razu w bazie
CARD_SELECT = """
    SELECT c.id, c.panel_id, c.column_id, c.position, c.title, c.description,
           c.priority, c.effort, c.deadline, c.author_id, c.created_at,
           p.pm_id, cs.days_in_status, cs.is_archived,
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
    JOIN panels p         ON p.id = c.panel_id
    JOIN v_card_status cs ON cs.card_id = c.id
"""


def get_card_or_404(conn: Connection, card_id: int) -> dict:
    card = conn.execute(CARD_SELECT + " WHERE c.id = %s", (card_id,)).fetchone()
    if card is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Karta nie istnieje")
    return card


def lock_card(conn: Connection, card_id: int) -> dict:
    """Blokuje kartę do końca transakcji; 404, gdy nie istnieje."""
    card = conn.execute(
        "SELECT c.*, bc.is_done FROM cards c JOIN board_columns bc ON bc.id = c.column_id"
        " WHERE c.id = %s FOR UPDATE OF c",
        (card_id,),
    ).fetchone()
    if card is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Karta nie istnieje")
    return card
