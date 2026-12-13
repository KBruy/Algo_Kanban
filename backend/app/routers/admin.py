from typing import Annotated, Literal

from fastapi import APIRouter, Depends, HTTPException, status
from psycopg import Connection, errors
from pydantic import BaseModel, EmailStr, Field, StringConstraints

from app.db import get_conn
from app.deps import require_admin
from app.routers.auth import NewPassword
from app.security import hash_password

# Cały router tylko dla admina
router = APIRouter(prefix="/admin", tags=["admin"], dependencies=[Depends(require_admin)])


@router.get("/users")
def list_users(conn: Connection = Depends(get_conn)):
    """Lista kont dla panelu admina: dane z listy członków plus e-mail i GitHub."""
    return conn.execute(
        """
        SELECT user_id, email, role, is_active, first_name, last_name, student_number,
               club_function, study_year, department, field_short_name, field_name,
               github_url, sections, completed_count
        FROM v_member_list
        ORDER BY user_id
        """
    ).fetchall()


class UserUpdate(BaseModel):
    """Dane, które zmienia tylko admin. Wysyłasz tylko pola do zmiany."""
    first_name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=50)] = None
    last_name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=80)] = None
    student_number: str | None = Field(default=None, pattern=r"^[0-9]{6}$")  # null usuwa indeks
    email: EmailStr = Field(default=None, max_length=254)
    club_function: Literal["president", "vice_president", "board_member", "member", "supervisor"] = None
    role: Literal["admin", "member"] = None


@router.patch("/users/{user_id}")
def update_user(user_id: int, data: UserUpdate, conn: Connection = Depends(get_conn)):
    changes = data.model_dump(exclude_unset=True)  # null w imieniu lub nazwisku daje 422

    role = changes.pop("role", None)
    if role is not None:
        # Te same blokady i w tej samej kolejności co w deactivate_user (najpierw admini,
        # potem konto), żeby dwie równoległe zmiany nie zostawiły aplikacji bez admina.
        conn.execute("SELECT 1 FROM users WHERE role = 'admin' AND is_active FOR UPDATE")
        user = conn.execute("SELECT role FROM users WHERE id = %s FOR UPDATE",
                            (user_id,)).fetchone()
        if user is None:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Takie konto nie istnieje")
        if user["role"] == "admin" and role == "member" and conn.execute(
                "SELECT 1 FROM users WHERE role = 'admin' AND is_active AND id <> %s", (user_id,)
        ).fetchone() is None:
            raise HTTPException(status.HTTP_400_BAD_REQUEST,
                                "Nie można odebrać roli ostatniemu aktywnemu adminowi")
        conn.execute("UPDATE users SET role = %s WHERE id = %s", (role, user_id))

    profile = conn.execute("SELECT club_function FROM user_profiles WHERE user_id = %s FOR UPDATE",
                           (user_id,)).fetchone()
    if profile is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Takie konto nie istnieje")
    function = changes.pop("club_function", None) or profile["club_function"]
    if function == "supervisor" and changes.get("student_number"):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Opiekun nie ma numeru indeksu")
    if function != profile["club_function"]:
        # Opiekun ma tylko katedrę, student nie ma katedry (CHECK w bazie).
        # Przy zmianie czyścimy pola, które nie pasują do nowej funkcji, w jednym UPDATE,
        # bo CHECK sprawdza wiersz po całej instrukcji.
        conn.execute(
            "UPDATE user_profiles SET club_function = %(f)s,"
            " student_number    = CASE WHEN %(sup)s THEN NULL ELSE student_number END,"
            " field_of_study_id = CASE WHEN %(sup)s THEN NULL ELSE field_of_study_id END,"
            " study_year        = CASE WHEN %(sup)s THEN NULL ELSE study_year END,"
            " department        = CASE WHEN %(sup)s THEN department ELSE NULL END"
            " WHERE user_id = %(id)s",
            {"f": function, "sup": function == "supervisor", "id": user_id},
        )

    email = changes.pop("email", None)  # e-mail jest w users, reszta w user_profiles
    if email is not None:
        try:
            conn.execute("UPDATE users SET email = %s WHERE id = %s", (email, user_id))
        except errors.UniqueViolation:
            raise HTTPException(status.HTTP_409_CONFLICT, "Ten e-mail ma już inne konto")

    try:
        for field, value in changes.items():
            # nazwa kolumny pochodzi z modelu (stała lista), wartość idzie jako parametr
            conn.execute(f"UPDATE user_profiles SET {field} = %s WHERE user_id = %s",
                         (value, user_id))
    except errors.UniqueViolation:
        raise HTTPException(status.HTTP_409_CONFLICT, "Ten numer indeksu ma już inne konto")
    return conn.execute(
        "SELECT user_id, email, role, is_active, first_name, last_name, student_number,"
        " club_function FROM v_member_list WHERE user_id = %s",
        (user_id,),
    ).fetchone()


@router.post("/users/{user_id}/reset-password", status_code=status.HTTP_204_NO_CONTENT)
def reset_user_password(user_id: int, data: NewPassword, conn: Connection = Depends(get_conn)):
    """Awaryjny reset przez admina: hasło tymczasowe, które członek musi zmienić po zalogowaniu."""
    user = conn.execute(
        "UPDATE users SET password_hash = %s, must_change_password = true"
        " WHERE id = %s AND is_active RETURNING id",
        (hash_password(data.new_password), user_id),
    ).fetchone()
    if user is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Takie aktywne konto nie istnieje")


TagColor = Literal["red", "orange", "yellow", "green", "teal", "blue",
                   "purple", "pink", "brown", "gray", "black", "white"]


class TagCreate(BaseModel):
    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=30)]
    color: TagColor


@router.post("/categories/{category_id}/tags", status_code=status.HTTP_201_CREATED)
def create_tag(category_id: int, data: TagCreate, conn: Connection = Depends(get_conn)):
    category = conn.execute("SELECT is_active FROM categories WHERE id = %s",
                            (category_id,)).fetchone()
    if category is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Kategoria nie istnieje")
    if not category["is_active"]:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Kategoria jest zarchiwizowana")
    try:
        return conn.execute(
            "INSERT INTO tags (category_id, name, color) VALUES (%s, %s, %s)"
            " RETURNING id, category_id, name, color",
            (category_id, data.name, data.color),
        ).fetchone()
    except errors.UniqueViolation:
        raise HTTPException(status.HTTP_409_CONFLICT, "Taki tag już jest w tej kategorii")


class TagUpdate(BaseModel):
    """Wysyłasz tylko pola do zmiany."""
    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=30)] = None
    color: TagColor = None


@router.patch("/tags/{tag_id}")
def update_tag(tag_id: int, data: TagUpdate, conn: Connection = Depends(get_conn)):
    changes = data.model_dump(exclude_unset=True)  # null daje 422
    tag = conn.execute("SELECT id FROM tags WHERE id = %s FOR UPDATE", (tag_id,)).fetchone()
    if tag is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Taki tag nie istnieje")
    try:
        for field, value in changes.items():
            # nazwa kolumny pochodzi z modelu (stała lista), wartość idzie jako parametr
            conn.execute(f"UPDATE tags SET {field} = %s WHERE id = %s", (value, tag_id))
    except errors.UniqueViolation:
        raise HTTPException(status.HTTP_409_CONFLICT, "Taki tag już jest w tej kategorii")
    return conn.execute("SELECT id, category_id, name, color FROM tags WHERE id = %s",
                        (tag_id,)).fetchone()


class FieldOfStudyCreate(BaseModel):
    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100)]
    short_name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=10)]


@router.post("/fields-of-study", status_code=status.HTTP_201_CREATED)
def create_field_of_study(data: FieldOfStudyCreate, conn: Connection = Depends(get_conn)):
    try:
        return conn.execute(
            "INSERT INTO fields_of_study (name, short_name) VALUES (%s, %s)"
            " RETURNING id, name, short_name",
            (data.name, data.short_name),
        ).fetchone()
    except errors.UniqueViolation:
        raise HTTPException(status.HTTP_409_CONFLICT, "Taki kierunek albo skrót już istnieje")


class FieldOfStudyUpdate(BaseModel):
    """Wysyłasz tylko pola do zmiany."""
    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100)] = None
    short_name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=10)] = None


@router.patch("/fields-of-study/{field_id}")
def update_field_of_study(field_id: int, data: FieldOfStudyUpdate,
                          conn: Connection = Depends(get_conn)):
    changes = data.model_dump(exclude_unset=True)  # null daje 422
    if conn.execute("SELECT 1 FROM fields_of_study WHERE id = %s FOR UPDATE",
                    (field_id,)).fetchone() is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Taki kierunek nie istnieje")
    try:
        for field, value in changes.items():
            # nazwa kolumny pochodzi z modelu (stała lista), wartość idzie jako parametr
            conn.execute(f"UPDATE fields_of_study SET {field} = %s WHERE id = %s",
                         (value, field_id))
    except errors.UniqueViolation:
        raise HTTPException(status.HTTP_409_CONFLICT, "Taki kierunek albo skrót już istnieje")
    return conn.execute("SELECT id, name, short_name FROM fields_of_study WHERE id = %s",
                        (field_id,)).fetchone()


@router.delete("/fields-of-study/{field_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_field_of_study(field_id: int, conn: Connection = Depends(get_conn)):
    try:
        deleted = conn.execute("DELETE FROM fields_of_study WHERE id = %s RETURNING id",
                               (field_id,)).fetchone()
    except errors.ForeignKeyViolation:  # RESTRICT: kierunek ma ktoś w profilu
        raise HTTPException(status.HTTP_400_BAD_REQUEST,
                            "Kierunek jest przypisany do członków, najpierw go u nich zmień")
    if deleted is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Taki kierunek nie istnieje")


class ColumnRename(BaseModel):
    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=50)]


@router.patch("/columns/{column_id}")
def rename_column(column_id: int, data: ColumnRename, conn: Connection = Depends(get_conn)):
    """Zmiana nazwy kolumny; historia kart zostaje ze starą nazwą (logi trzymają nazwy)."""
    try:
        column = conn.execute(
            "UPDATE board_columns SET name = %s WHERE id = %s"
            " RETURNING id, category_id, name, position, is_done",
            (data.name, column_id),
        ).fetchone()
    except errors.UniqueViolation:
        raise HTTPException(status.HTTP_409_CONFLICT, "Taka kolumna już jest w tej kategorii")
    if column is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Taka kolumna nie istnieje")
    return column


class ColumnOrder(BaseModel):
    column_ids: list[int] = Field(min_length=1, max_length=50)  # kolumny bez Done, od lewej


@router.put("/categories/{category_id}/columns/order")
def reorder_columns(category_id: int, data: ColumnOrder, conn: Connection = Depends(get_conn)):
    """Nowa kolejność kolumn po przeciągnięciu; Done zawsze zostaje ostatnia."""
    # blokada kategorii, jak przy dodawaniu kolumny: pozycje zmienia jedna operacja naraz
    if conn.execute("SELECT 1 FROM categories WHERE id = %s FOR UPDATE",
                    (category_id,)).fetchone() is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Kategoria nie istnieje")
    current = conn.execute(
        "SELECT id FROM board_columns WHERE category_id = %s AND NOT is_done",
        (category_id,),
    ).fetchall()
    if len(data.column_ids) != len(set(data.column_ids)) \
            or set(data.column_ids) != {c["id"] for c in current}:
        raise HTTPException(status.HTTP_400_BAD_REQUEST,
                            "Podaj każdą kolumnę kategorii (oprócz Done) dokładnie raz")
    # karta bez przypisanych stoi w pierwszej kolumnie, więc pierwszą może zostać tylko taka,
    # poza którą nie ma kart bez przypisanych
    if conn.execute(
        "SELECT 1 FROM cards c JOIN board_columns bc ON bc.id = c.column_id"
        " WHERE c.category_id = %s AND NOT bc.is_done AND c.column_id <> %s"
        " AND NOT EXISTS (SELECT 1 FROM card_assignees ca WHERE ca.card_id = c.id)",
        (category_id, data.column_ids[0]),
    ).fetchone():
        raise HTTPException(status.HTTP_400_BAD_REQUEST,
                            "Karty bez przypisanych muszą zostać w pierwszej kolumnie")
    conn.execute(
        "UPDATE board_columns bc SET position = o.ord"
        " FROM unnest(%s::int[]) WITH ORDINALITY AS o(id, ord) WHERE bc.id = o.id",
        (data.column_ids,),
    )
    conn.execute("UPDATE board_columns SET position = %s WHERE category_id = %s AND is_done",
                 (len(data.column_ids) + 1, category_id))
    return conn.execute(
        "SELECT id, name, position, is_done FROM board_columns"
        " WHERE category_id = %s ORDER BY position",
        (category_id,),
    ).fetchall()


class PanelUpdate(BaseModel):
    """Wysyłasz tylko pola do zmiany; null w repo_url usuwa link."""
    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=80)] = None
    repo_url: str | None = Field(default=None, max_length=255, pattern=r"^https://github\.com/.+")
    pm_id: int = None


@router.patch("/panels/{panel_id}")
def update_panel(panel_id: int, data: PanelUpdate, conn: Connection = Depends(get_conn)):
    changes = data.model_dump(exclude_unset=True)  # null w nazwie daje 422
    if conn.execute("SELECT 1 FROM panels WHERE id = %s FOR UPDATE",
                    (panel_id,)).fetchone() is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Panel nie istnieje")
    if "pm_id" in changes and conn.execute(
            "SELECT 1 FROM users WHERE id = %s AND is_active", (changes["pm_id"],)
    ).fetchone() is None:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "PM-em może być tylko aktywne konto")
    try:
        for field, value in changes.items():
            # nazwa kolumny pochodzi z modelu (stała lista), wartość idzie jako parametr
            conn.execute(f"UPDATE panels SET {field} = %s WHERE id = %s", (value, panel_id))
    except errors.UniqueViolation:
        raise HTTPException(status.HTTP_409_CONFLICT, "Taki panel już jest w tej kategorii")
    return conn.execute(
        "SELECT id, category_id, name, repo_url, pm_id, position, is_active"
        " FROM panels WHERE id = %s",
        (panel_id,),
    ).fetchone()


@router.post("/panels/{panel_id}/restore")
def restore_panel(panel_id: int, conn: Connection = Depends(get_conn)):
    """Przywrócenie zamkniętego panelu na tablicę (przycisk „Przywróć”)."""
    panel = conn.execute(
        "SELECT p.is_active, u.is_active AS pm_active, c.is_active AS category_active"
        " FROM panels p JOIN users u ON u.id = p.pm_id JOIN categories c ON c.id = p.category_id"
        " WHERE p.id = %s FOR UPDATE OF p",
        (panel_id,),
    ).fetchone()
    if panel is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Panel nie istnieje")
    if panel["is_active"]:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Panel nie jest zamknięty")
    if not panel["category_active"]:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Kategoria panelu jest zarchiwizowana")
    if not panel["pm_active"]:
        # dezaktywacja przepina PM-a tylko w otwartych panelach
        raise HTTPException(status.HTTP_400_BAD_REQUEST,
                            "PM panelu ma nieaktywne konto, najpierw ustaw nowego PM-a")
    return conn.execute(
        "UPDATE panels SET is_active = true WHERE id = %s"
        " RETURNING id, category_id, name, repo_url, pm_id, position, is_active",
        (panel_id,),
    ).fetchone()


@router.post("/categories/{category_id}/archive")
def archive_category(category_id: int, conn: Connection = Depends(get_conn)):
    """Archiwizacja kategorii, gdy wszystkie jej panele są zamknięte (zostaje w statystykach)."""
    category = conn.execute("SELECT is_active FROM categories WHERE id = %s FOR UPDATE",
                            (category_id,)).fetchone()
    if category is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Kategoria nie istnieje")
    if not category["is_active"]:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Kategoria jest już zarchiwizowana")
    if conn.execute("SELECT 1 FROM panels WHERE category_id = %s AND is_active",
                    (category_id,)).fetchone():
        raise HTTPException(status.HTTP_400_BAD_REQUEST,
                            "Najpierw zamknij wszystkie panele kategorii")
    return conn.execute(
        "UPDATE categories SET is_active = false WHERE id = %s"
        " RETURNING id, name, position, is_active",
        (category_id,),
    ).fetchone()


@router.delete("/categories/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_category(category_id: int, conn: Connection = Depends(get_conn)):
    """Usunięcie kategorii bez żadnych kart (razem z jej panelami, kolumnami i tagami)."""
    if conn.execute("SELECT 1 FROM categories WHERE id = %s FOR UPDATE",
                    (category_id,)).fetchone() is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Kategoria nie istnieje")
    if conn.execute("SELECT 1 FROM cards WHERE category_id = %s", (category_id,)).fetchone():
        raise HTTPException(status.HTTP_400_BAD_REQUEST,
                            "Kategoria ma karty, można ją tylko zarchiwizować")
    conn.execute("DELETE FROM categories WHERE id = %s", (category_id,))


@router.delete("/tags/{tag_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_tag(tag_id: int, conn: Connection = Depends(get_conn),
               admin: dict = Depends(require_admin)):
    """Usunięcie tagu kategorii; karty, które go miały, dostają wpis tag_removed w historii."""
    if conn.execute("SELECT 1 FROM tags WHERE id = %s FOR UPDATE",
                    (tag_id,)).fetchone() is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Taki tag nie istnieje")
    conn.execute(
        "INSERT INTO card_events (card_id, type, actor_id, tag_id, old_value)"
        " SELECT ct.card_id, 'tag_removed', %s, t.id, t.name"
        " FROM card_tags ct JOIN tags t ON t.id = ct.tag_id WHERE ct.tag_id = %s",
        (admin["id"], tag_id),
    )
    conn.execute("DELETE FROM tags WHERE id = %s", (tag_id,))


@router.delete("/columns/{column_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_column(column_id: int, conn: Connection = Depends(get_conn)):
    """Usunięcie pustej kolumny (bez kart we wszystkich panelach); Done zostaje zawsze."""
    column = conn.execute(
        "SELECT category_id, position, is_done FROM board_columns WHERE id = %s", (column_id,)
    ).fetchone()
    if column is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Taka kolumna nie istnieje")
    # blokada kategorii, jak przy dodawaniu i zmianie kolejności kolumn
    conn.execute("SELECT 1 FROM categories WHERE id = %s FOR UPDATE", (column["category_id"],))
    if column["is_done"]:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Kolumny Done nie można usunąć")
    if conn.execute("SELECT 1 FROM cards WHERE column_id = %s", (column_id,)).fetchone():
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Kolumna ma karty, najpierw je przenieś")
    if conn.execute(
        "SELECT count(*) AS n FROM board_columns WHERE category_id = %s AND NOT is_done",
        (column["category_id"],),
    ).fetchone()["n"] == 1:
        raise HTTPException(status.HTTP_400_BAD_REQUEST,
                            "Przed Done musi zostać co najmniej jedna kolumna")
    conn.execute("DELETE FROM board_columns WHERE id = %s", (column_id,))
    # zamknięcie luki w pozycjach
    conn.execute("UPDATE board_columns SET position = position - 1"
                 " WHERE category_id = %s AND position > %s",
                 (column["category_id"], column["position"]))
