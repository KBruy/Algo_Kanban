from datetime import date
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query, status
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


class CardUpdate(BaseModel):
    """Edycja karty: zmieniane są tylko pola wysłane w żądaniu."""
    title: str | None = Field(default=None, min_length=1, max_length=150)
    description: str | None = Field(default=None, max_length=7000)
    priority: Literal["P0", "P1", "P2", "NTH"] | None = None
    effort: Literal["S", "M", "L", "XL"] | None = None
    deadline: date | None = None


class CardPanelChange(BaseModel):
    panel_id: int


class TagAdd(BaseModel):
    tag_id: int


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


@router.patch("/cards/{card_id}")
def update_card(card_id: int, data: CardUpdate, conn: Connection = Depends(get_conn),
                user: dict = Depends(get_current_user)):
    """Edycja pól karty; każda zmiana trafia do historii (card_events)."""
    card = lock_card(conn, card_id)
    changes = data.model_dump(exclude_unset=True)  # tylko pola, które przyszły w żądaniu

    if changes.get("title") is not None:
        changes["title"] = changes["title"].strip()
    if "title" in changes and not changes["title"]:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Tytuł nie może być pusty")
    if "priority" in changes and changes["priority"] is None:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Priorytet jest obowiązkowy")
    if changes.get("deadline") and changes["deadline"] < date.today():
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Deadline nie może być w przeszłości")

    for field, new in changes.items():
        old = card[field]
        if old == new:
            continue
        # nazwa kolumny pochodzi z modelu (stała lista), wartość idzie jako parametr
        conn.execute(f"UPDATE cards SET {field} = %s WHERE id = %s", (new, card_id))
        if field == "description":  # opis bez treści w logu
            old_value = new_value = None
        else:
            old_value = None if old is None else str(old)
            new_value = None if new is None else str(new)
        conn.execute(
            "INSERT INTO card_events (card_id, type, actor_id, old_value, new_value)"
            " VALUES (%s, %s, %s, %s, %s)",
            (card_id, f"{field}_changed", user["id"], old_value, new_value),
        )
    return get_card_or_404(conn, card_id)


@router.post("/cards/{card_id}/panel")
def change_panel(card_id: int, data: CardPanelChange, conn: Connection = Depends(get_conn),
                 user: dict = Depends(get_current_user)):
    """Przeniesienie karty do innego panelu tej samej kategorii, na koniec tej samej kolumny."""
    card = lock_card(conn, card_id)
    target = conn.execute(
        "SELECT name FROM panels WHERE id = %s AND category_id = %s AND is_active FOR UPDATE",
        (data.panel_id, card["category_id"]),
    ).fetchone()
    if target is None or data.panel_id == card["panel_id"]:
        raise HTTPException(status.HTTP_400_BAD_REQUEST,
                            "Docelowy panel musi być innym, otwartym panelem tej samej kategorii")
    if get_card_or_404(conn, card_id)["is_archived"]:
        raise HTTPException(status.HTTP_400_BAD_REQUEST,
                            "Karta jest w archiwum, najpierw trzeba ją przywrócić")

    old_panel = conn.execute("SELECT name FROM panels WHERE id = %s",
                             (card["panel_id"],)).fetchone()["name"]
    # zamknięcie luki w starym panelu
    conn.execute(
        "UPDATE cards SET position = position - 1"
        " WHERE panel_id = %s AND column_id = %s AND position > %s",
        (card["panel_id"], card["column_id"], card["position"]),
    )
    conn.execute(
        "UPDATE cards SET panel_id = %(panel)s,"
        " position = (SELECT count(*) + 1 FROM cards"
        "             WHERE panel_id = %(panel)s AND column_id = %(column)s)"
        " WHERE id = %(card)s",
        {"panel": data.panel_id, "column": card["column_id"], "card": card_id},
    )
    conn.execute(
        "INSERT INTO card_events (card_id, type, actor_id, old_value, new_value)"
        " VALUES (%s, 'panel_changed', %s, %s, %s)",
        (card_id, user["id"], old_panel, target["name"]),
    )
    return get_card_or_404(conn, card_id)


@router.delete("/cards/{card_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_card(card_id: int, conn: Connection = Depends(get_conn),
                user: dict = Depends(get_current_user)):
    """Usuwa autor, przypisany, PM panelu albo admin; tylko karta, która nigdy nie była w Done."""
    card = lock_card(conn, card_id)
    allowed = conn.execute(
        "SELECT %(user)s = %(author)s"
        "    OR %(role)s = 'admin'"
        "    OR EXISTS (SELECT 1 FROM card_assignees WHERE card_id = %(card)s AND user_id = %(user)s)"
        "    OR EXISTS (SELECT 1 FROM panels WHERE id = %(panel)s AND pm_id = %(user)s) AS ok",
        {"user": user["id"], "author": card["author_id"], "role": user["role"],
         "card": card_id, "panel": card["panel_id"]},
    ).fetchone()["ok"]
    if not allowed:
        raise HTTPException(status.HTTP_403_FORBIDDEN,
                            "Kartę usuwa autor, przypisana osoba, PM panelu albo admin")

    was_done = conn.execute(
        "SELECT EXISTS (SELECT 1 FROM card_events e"
        "               JOIN board_columns bc ON bc.id = e.to_column_id"
        "               WHERE e.card_id = %s AND bc.is_done) AS was_done",
        (card_id,),
    ).fetchone()["was_done"]
    if was_done or card["is_done"]:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Karty, która była w Done, nie można usunąć")

    # komentarze, tagi, przypisania i historia usuwają się kaskadowo
    conn.execute("DELETE FROM cards WHERE id = %s", (card_id,))
    conn.execute(
        "UPDATE cards SET position = position - 1"
        " WHERE panel_id = %s AND column_id = %s AND position > %s",
        (card["panel_id"], card["column_id"], card["position"]),
    )


@router.delete("/cards/{card_id}/assignees/{user_id}")
def unassign_user(card_id: int, user_id: int, conn: Connection = Depends(get_conn),
                  user: dict = Depends(get_current_user)):
    card = lock_card(conn, card_id)
    if card["is_done"]:
        raise HTTPException(status.HTTP_400_BAD_REQUEST,
                            "Przypisanych nie można zmieniać, gdy karta jest w Done")
    removed = conn.execute(
        "DELETE FROM card_assignees WHERE card_id = %s AND user_id = %s RETURNING user_id",
        (card_id, user_id),
    ).fetchone()
    if removed is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Ta osoba nie jest przypisana do karty")
    conn.execute(
        "INSERT INTO card_events (card_id, type, actor_id, target_user_id)"
        " VALUES (%s, 'assignee_removed', %s, %s)",
        (card_id, user["id"], user_id),
    )
    return get_card_or_404(conn, card_id)


@router.post("/cards/{card_id}/tags", status_code=status.HTTP_201_CREATED)
def add_tag(card_id: int, data: TagAdd, conn: Connection = Depends(get_conn),
            user: dict = Depends(get_current_user)):
    card = lock_card(conn, card_id)
    # klucz złożony (tag_id, category_id) odrzuci tag z innej kategorii (400 z errors.py)
    conn.execute(
        "INSERT INTO card_tags (card_id, tag_id, category_id) VALUES (%s, %s, %s)",
        (card_id, data.tag_id, card["category_id"]),
    )
    conn.execute(
        "INSERT INTO card_events (card_id, type, actor_id, tag_id, new_value)"
        " SELECT %s, 'tag_added', %s, id, name FROM tags WHERE id = %s",
        (card_id, user["id"], data.tag_id),
    )
    return get_card_or_404(conn, card_id)


@router.delete("/cards/{card_id}/tags/{tag_id}")
def remove_tag(card_id: int, tag_id: int, conn: Connection = Depends(get_conn),
               user: dict = Depends(get_current_user)):
    lock_card(conn, card_id)
    removed = conn.execute(
        "DELETE FROM card_tags WHERE card_id = %s AND tag_id = %s RETURNING tag_id",
        (card_id, tag_id),
    ).fetchone()
    if removed is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Karta nie ma tego tagu")
    conn.execute(
        "INSERT INTO card_events (card_id, type, actor_id, tag_id, old_value)"
        " SELECT %s, 'tag_removed', %s, id, name FROM tags WHERE id = %s",
        (card_id, user["id"], tag_id),
    )
    return get_card_or_404(conn, card_id)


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
