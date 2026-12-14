from typing import Literal

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from psycopg import Connection
from pydantic import BaseModel, Field

from app.db import get_conn
from app.deps import get_current_user
from app.images import delete_file, save_image

router = APIRouter(tags=["profile"])

PROFILE_SELECT = (
    "SELECT user_id, email, role, is_active, first_name, last_name, student_number,"
    " club_function, study_year, department, field_of_study_id, field_short_name,"
    " field_name, github_url, avatar_path, sections, completed_count"
    " FROM v_member_list WHERE user_id = %s"
)


class ProfileUpdate(BaseModel):
    """Pola, które członek zmienia sam (imię, nazwisko, indeks i funkcję zmienia admin)."""
    github_url: str | None = Field(default=None, max_length=255,
                                   pattern=r"^https://github\.com/.+")
    field_of_study_id: int | None = None
    study_year: Literal["1", "2", "3", "4", "5", "5+"] | None = None
    department: str | None = Field(default=None, min_length=1, max_length=150)


@router.patch("/me/profile")
def update_my_profile(data: ProfileUpdate, conn: Connection = Depends(get_conn),
                      user: dict = Depends(get_current_user)):
    changes = data.model_dump(exclude_unset=True)  # tylko wysłane pola; null czyści pole

    # opiekun ma tylko katedrę, student nie ma katedry (to samo pilnuje CHECK w bazie)
    function = conn.execute("SELECT club_function FROM user_profiles WHERE user_id = %s",
                            (user["id"],)).fetchone()["club_function"]
    if function == "supervisor" and (changes.get("study_year") or changes.get("field_of_study_id")):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Opiekun nie ma kierunku ani roku studiów")
    if function != "supervisor" and changes.get("department"):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Katedrę ma tylko opiekun koła")
    if changes.get("field_of_study_id") is not None and conn.execute(
            "SELECT 1 FROM fields_of_study WHERE id = %s", (changes["field_of_study_id"],)
    ).fetchone() is None:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Taki kierunek nie istnieje")

    for field, value in changes.items():
        # nazwa kolumny pochodzi z modelu (stała lista), wartość idzie jako parametr
        conn.execute(f"UPDATE user_profiles SET {field} = %s WHERE user_id = %s",
                     (value, user["id"]))
    return conn.execute(PROFILE_SELECT, (user["id"],)).fetchone()


@router.post("/me/avatar")
def upload_my_avatar(file: UploadFile = File(...), conn: Connection = Depends(get_conn),
                     user: dict = Depends(get_current_user)):
    """Avatar: JPG/PNG/WebP do 4 MB, zapisany jako WebP 512 px; stary plik jest usuwany."""
    name, _ = save_image(file, max_side=512)
    old = conn.execute(
        "SELECT avatar_path FROM user_profiles WHERE user_id = %s FOR UPDATE", (user["id"],)
    ).fetchone()["avatar_path"]
    conn.execute("UPDATE user_profiles SET avatar_path = %s WHERE user_id = %s",
                 (name, user["id"]))
    delete_file(old)
    return conn.execute(PROFILE_SELECT, (user["id"],)).fetchone()


@router.get("/fields-of-study", dependencies=[Depends(get_current_user)])
def list_fields_of_study(conn: Connection = Depends(get_conn)):
    """Słownik kierunków do wyboru w profilu i do filtra listy członków."""
    return conn.execute(
        "SELECT id, name, short_name FROM fields_of_study ORDER BY short_name"
    ).fetchall()


class SectionsUpdate(BaseModel):
    tag_ids: list[int] = Field(max_length=50)


@router.put("/me/sections")
def update_my_sections(data: SectionsUpdate, conn: Connection = Depends(get_conn),
                       user: dict = Depends(get_current_user)):
    """Sekcje w profilu = tagi kategorii; cała lista jest podmieniana naraz."""
    tag_ids = sorted(set(data.tag_ids))
    found = conn.execute("SELECT count(*) AS n FROM tags WHERE id = ANY (%s::int[])",
                         (tag_ids,)).fetchone()["n"]
    if found != len(tag_ids):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Któraś z sekcji nie istnieje")
    conn.execute("DELETE FROM user_tags WHERE user_id = %s", (user["id"],))
    conn.execute("INSERT INTO user_tags (user_id, tag_id) SELECT %s, unnest(%s::int[])",
                 (user["id"], tag_ids))
    return conn.execute(PROFILE_SELECT, (user["id"],)).fetchone()


@router.get("/users/{user_id}/profile", dependencies=[Depends(get_current_user)])
def get_profile(user_id: int, conn: Connection = Depends(get_conn)):
    """Profil członka (po kliknięciu avatara) z jego zadaniami na tablicy (bez archiwum)."""
    profile = conn.execute(PROFILE_SELECT, (user_id,)).fetchone()
    if profile is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Taki członek nie istnieje")
    profile["cards"] = conn.execute(
        "SELECT c.id, c.title, c.priority, c.deadline, bc.name AS column_name, bc.is_done,"
        "       p.name AS panel_name, cat.name AS category_name"
        " FROM card_assignees ca"
        " JOIN cards c            ON c.id = ca.card_id"
        " JOIN v_card_status cs   ON cs.card_id = c.id"
        " JOIN board_columns bc   ON bc.id = c.column_id"
        " JOIN panels p           ON p.id = c.panel_id"
        " JOIN categories cat     ON cat.id = c.category_id"
        " WHERE ca.user_id = %s AND NOT cs.is_archived AND p.is_active"
        " ORDER BY bc.is_done, c.deadline NULLS LAST, c.id",
        (user_id,),
    ).fetchall()
    return profile
