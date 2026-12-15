from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from psycopg import Connection

from app.db import get_conn
from app.deps import get_current_user
from app.images import delete_file, save_image
from app.routers.cards.core import lock_card

router = APIRouter(tags=["attachments"])

MAX_PER_CARD = 10


@router.post("/cards/{card_id}/attachments", status_code=status.HTTP_201_CREATED)
def upload_attachment(card_id: int, file: UploadFile = File(...),
                      conn: Connection = Depends(get_conn),
                      user: dict = Depends(get_current_user)):
    """Zdjęcie w karcie: JPG/PNG/WebP do 4 MB, max 10 na kartę, zapis jako WebP do 1920 px."""
    lock_card(conn, card_id)  # blokada: dwa równoległe uploady nie przekroczą limitu
    count = conn.execute("SELECT count(*) AS n FROM attachments WHERE card_id = %s",
                         (card_id,)).fetchone()["n"]
    if count >= MAX_PER_CARD:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Karta ma już 10 zdjęć")
    name, size = save_image(file, max_side=1920)
    try:
        return conn.execute(
            "INSERT INTO attachments"
            " (card_id, file_path, original_name, size_bytes, uploaded_by_id)"
            " VALUES (%s, %s, %s, %s, %s)"
            " RETURNING id, card_id, file_path, original_name, size_bytes, uploaded_by_id,"
            "           created_at",
            (card_id, name, (file.filename or "obrazek")[:255], size, user["id"]),
        ).fetchone()
    except Exception:
        delete_file(name)  # zapis w bazie się nie udał, więc plik nie może zostać na dysku
        raise


@router.get("/cards/{card_id}/attachments", dependencies=[Depends(get_current_user)])
def list_attachments(card_id: int, conn: Connection = Depends(get_conn)):
    """Zdjęcia karty od najstarszego; plik jest pod /uploads/<file_path>."""
    if conn.execute("SELECT 1 FROM cards WHERE id = %s", (card_id,)).fetchone() is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Karta nie istnieje")
    return conn.execute(
        "SELECT id, file_path, original_name, size_bytes, uploaded_by_id, created_at"
        " FROM attachments WHERE card_id = %s ORDER BY created_at, id",
        (card_id,),
    ).fetchall()


@router.delete("/attachments/{attachment_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_attachment(attachment_id: int, conn: Connection = Depends(get_conn),
                      user: dict = Depends(get_current_user)):
    """Usuwa zdjęcie z karty i z dysku; może ten, kto je dodał, albo admin."""
    attachment = conn.execute(
        "SELECT file_path, uploaded_by_id FROM attachments WHERE id = %s FOR UPDATE",
        (attachment_id,),
    ).fetchone()
    if attachment is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Takie zdjęcie nie istnieje")
    if user["role"] != "admin" and user["id"] != attachment["uploaded_by_id"]:
        raise HTTPException(status.HTTP_403_FORBIDDEN,
                            "Zdjęcie usuwa osoba, która je dodała, albo admin")
    conn.execute("DELETE FROM attachments WHERE id = %s", (attachment_id,))
    delete_file(attachment["file_path"])
