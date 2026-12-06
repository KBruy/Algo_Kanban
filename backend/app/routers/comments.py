from fastapi import APIRouter, Depends, HTTPException, status
from psycopg import Connection
from pydantic import BaseModel, Field

from app.db import get_conn
from app.deps import get_current_user

router = APIRouter(tags=["comments"])


class CommentIn(BaseModel):
    content: str = Field(min_length=1, max_length=1000)


def own_comment(conn: Connection, comment_id: int, user: dict) -> None:
    """Komentarz edytuje i usuwa tylko jego autor."""
    comment = conn.execute("SELECT author_id FROM comments WHERE id = %s",
                           (comment_id,)).fetchone()
    if comment is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Komentarz nie istnieje")
    if comment["author_id"] != user["id"]:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "To nie twój komentarz")


@router.post("/cards/{card_id}/comments", status_code=status.HTTP_201_CREATED)
def add_comment(card_id: int, data: CommentIn, conn: Connection = Depends(get_conn),
                user: dict = Depends(get_current_user)):
    # nieistniejąca karta: błąd klucza obcego, errors.py zwraca 400
    return conn.execute(
        "INSERT INTO comments (card_id, author_id, content) VALUES (%s, %s, %s)"
        " RETURNING id, card_id, author_id, content, created_at, updated_at",
        (card_id, user["id"], data.content.strip()),
    ).fetchone()


@router.patch("/comments/{comment_id}")
def edit_comment(comment_id: int, data: CommentIn, conn: Connection = Depends(get_conn),
                 user: dict = Depends(get_current_user)):
    own_comment(conn, comment_id, user)
    return conn.execute(
        "UPDATE comments SET content = %s WHERE id = %s"
        " RETURNING id, card_id, author_id, content, created_at, updated_at",
        (data.content.strip(), comment_id),
    ).fetchone()


@router.delete("/comments/{comment_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_comment(comment_id: int, conn: Connection = Depends(get_conn),
                   user: dict = Depends(get_current_user)):
    own_comment(conn, comment_id, user)
    conn.execute("DELETE FROM comments WHERE id = %s", (comment_id,))
