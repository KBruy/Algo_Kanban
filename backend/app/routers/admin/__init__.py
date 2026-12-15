"""Endpointy panelu admina. Wszystkie wymagają roli admin
(zależność require_admin na wspólnym routerze)."""

from fastapi import APIRouter, Depends

from app.deps import require_admin
from app.routers.admin import categories, columns, fields_of_study, panels, tags, users

router = APIRouter(prefix="/admin", tags=["admin"], dependencies=[Depends(require_admin)])

for module in (users, tags, fields_of_study, columns, panels, categories):
    router.include_router(module.router)
