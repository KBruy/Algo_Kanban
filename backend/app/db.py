from psycopg.rows import dict_row
from psycopg_pool import ConnectionPool

from app.config import settings

# Pula połączeń: otwierana przy starcie aplikacji, zamykana przy wyłączeniu (main.py)
pool = ConnectionPool(settings.database_url, open=False, kwargs={"row_factory": dict_row})


def get_conn():
    """Dependency FastAPI: jedno połączenie = jedna transakcja na request.

    Wyjście bez błędu -> COMMIT, wyjątek -> ROLLBACK (robi to pool.connection()).
    """
    with pool.connection() as conn:
        yield conn
