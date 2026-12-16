"""Admin: słownik kierunków studiów."""

from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from psycopg import Connection, errors
from pydantic import BaseModel, StringConstraints

from app.db import get_conn

router = APIRouter()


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
