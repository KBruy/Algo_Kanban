from fastapi import APIRouter, Depends
from psycopg import Connection

from app.db import get_conn
from app.deps import require_admin

# Cały router tylko dla admina
router = APIRouter(prefix="/admin", tags=["admin"], dependencies=[Depends(require_admin)])


@router.get("/users")
def list_users(conn: Connection = Depends(get_conn)):
    """Lista kont dla panelu admina: dane z listy członków plus e-mail i GitHub."""
    return conn.execute(
        """
        SELECT user_id, email, role, is_active, first_name, last_name, student_number,
               club_function, study_year, department, field_short_name, field_name,
               github_url, sections, completed_count
        FROM v_member_list
        ORDER BY user_id
        """
    ).fetchall()
