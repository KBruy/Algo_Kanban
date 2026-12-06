from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse
from psycopg import errors


def _error(code: int, detail: str) -> JSONResponse:
    return JSONResponse(status_code=code, content={"detail": detail})


def register_error_handlers(app: FastAPI) -> None:
    """Zamienia błędy z bazy na czytelne odpowiedzi zamiast 500.

    Transakcja jest już wtedy wycofana (robi to get_conn przy wyjątku).
    """

    @app.exception_handler(errors.RaiseException)
    def raise_exception(request: Request, exc: errors.RaiseException):
        # RAISE EXCEPTION z procedur PL/pgSQL: komunikat jest już po polsku
        return _error(status.HTTP_400_BAD_REQUEST, exc.diag.message_primary)

    @app.exception_handler(errors.UniqueViolation)
    def unique_violation(request: Request, exc: errors.UniqueViolation):
        return _error(status.HTTP_409_CONFLICT, "Taki wpis już istnieje")

    @app.exception_handler(errors.ForeignKeyViolation)
    def foreign_key_violation(request: Request, exc: errors.ForeignKeyViolation):
        return _error(status.HTTP_400_BAD_REQUEST,
                      "Powiązany obiekt nie istnieje albo nie pasuje do tej kategorii")

    @app.exception_handler(errors.CheckViolation)
    def check_violation(request: Request, exc: errors.CheckViolation):
        return _error(status.HTTP_400_BAD_REQUEST,
                      f"Niepoprawne dane (reguła {exc.diag.constraint_name})")
