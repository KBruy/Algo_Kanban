"""Usuwanie karty, która nigdy nie była w Done."""

from fastapi import APIRouter, Depends, HTTPException, status
from psycopg import Connection

from app.db import get_conn
from app.deps import get_current_user
from app.images import delete_file
from app.routers.cards.core import lock_card

router = APIRouter()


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

    files = conn.execute("SELECT file_path FROM attachments WHERE card_id = %s",
                         (card_id,)).fetchall()
    # komentarze, zdjęcia, tagi, przypisania i historia usuwają się kaskadowo
    conn.execute("DELETE FROM cards WHERE id = %s", (card_id,))
    conn.execute(
        "UPDATE cards SET position = position - 1"
        " WHERE panel_id = %s AND column_id = %s AND position > %s",
        (card["panel_id"], card["column_id"], card["position"]),
    )
    # kaskada usuwa tylko wiersze, pliki trzeba skasować z dysku osobno
    for file in files:
        delete_file(file["file_path"])
