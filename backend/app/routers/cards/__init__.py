"""Endpointy kart. Każdy plik w tym pakiecie obsługuje jedną funkcję karty,
a wspólny odczyt i blokada wiersza są w core.py."""

from fastapi import APIRouter

from app.routers.cards import (
    archive,
    assignees,
    board,
    create,
    delete,
    details,
    edit,
    history,
    move,
    restore,
    tags,
)

router = APIRouter(tags=["cards"])

for module in (create, details, edit, delete, move, restore,
               assignees, tags, history, board, archive):
    router.include_router(module.router)
