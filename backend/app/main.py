from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI
from fastapi.staticfiles import StaticFiles
from psycopg import Connection

from app.config import settings
from app.db import get_conn, pool
from app.errors import register_error_handlers
from app.routers import (admin, attachments, auth, cards, categories, comments, panels, profile,
                         stats, users)


@asynccontextmanager
async def lifespan(app: FastAPI):
    pool.open()
    yield
    pool.close()


app = FastAPI(title="Algo Kanban API", lifespan=lifespan)
# pliki z dysku (avatary, zdjęcia w kartach) pod /uploads/<nazwa>; nazwy są losowe
settings.upload_dir.mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=settings.upload_dir), name="uploads")
app.include_router(auth.router)
app.include_router(users.router)
app.include_router(categories.router)
app.include_router(panels.router)
app.include_router(cards.router)
app.include_router(comments.router)
app.include_router(stats.router)
app.include_router(profile.router)
app.include_router(admin.router)
app.include_router(attachments.router)
register_error_handlers(app)


@app.get("/health")
def health(conn: Connection = Depends(get_conn)):
    db_ok = conn.execute("SELECT 1 AS ok").fetchone()["ok"] == 1
    return {"status": "ok", "db": db_ok}
