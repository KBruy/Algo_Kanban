from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI
from psycopg import Connection

from app.db import get_conn, pool
from app.routers import auth, users


@asynccontextmanager
async def lifespan(app: FastAPI):
    pool.open()
    yield
    pool.close()


app = FastAPI(title="Algo Kanban API", lifespan=lifespan)
app.include_router(auth.router)
app.include_router(users.router)


@app.get("/health")
def health(conn: Connection = Depends(get_conn)):
    db_ok = conn.execute("SELECT 1 AS ok").fetchone()["ok"] == 1
    return {"status": "ok", "db": db_ok}
