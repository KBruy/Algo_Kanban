# Algo Kanban

Platforma KN Algo (PWr) do śledzenia zadań projektowych i organizacyjnych koła.
Projekt z kursu „Projekt: Bazy Danych”, Krystian Bury i Monika Świgost.

Stos: PostgreSQL 16 (Docker), FastAPI z ręcznie pisanym SQL (psycopg 3), później React.

## Uruchomienie

Wymagania: Docker, Python 3.12+.

```bash
cp .env.example .env                 # ustaw JWT_SECRET
docker compose up -d --wait          # baza + skrypty z db/init (tylko przy pustym wolumenie)

cd backend
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/uvicorn app.main:app --reload
```

Reset bazy (schemat i dane testowe od nowa): `docker compose down -v && docker compose up -d --wait`.

## Swagger

Dokumentacja API: http://localhost:8000/docs

1. Kliknij **Authorize** i zaloguj się kontem testowym: `username` = e-mail, `password` = `algo1234`.
2. Admin: `anna.kowalska@example.com`, członek: `ewa.wisniewska@example.com` (reszta kont w `db/init/27_seed_test.sql`).
3. Endpointy wymagające logowania mają kłódkę; token ważny 8 godzin.

## Baza danych

`db/init` uruchamia się alfabetycznie: typy i tabele (01–15), widoki (16–20), procedury (21–26), dane testowe (27).

## Transakcje i zapytania

| | Opis | Endpoint |
|---|---|---|
| T1 | Dodanie zadania | `POST /panels/{id}/cards` |
| T2 | Przesunięcie karty | `POST /cards/{id}/move` |
| T3 | Przypisanie osoby | `POST /cards/{id}/assignees` |
| T4 | Przywrócenie karty z archiwum | `POST /cards/{id}/restore` |
| T5 | Utworzenie konta (admin) | `POST /users` |
| T6 | Zamknięcie panelu (admin lub PM) | `POST /panels/{id}/close` |
| T7 | Dezaktywacja konta (admin) | `POST /users/{id}/deactivate` |
| Z1 | Statystyki paneli w okresie | `GET /stats/panels` |
| Z2 | Ranking członków w okresie | `GET /stats/ranking` |
| Z3 | Członkowie z wybranymi sekcjami | `GET /members?sections=...` |

Pozostałe: `POST /auth/login`, `GET /auth/me`, kategorie i kolumny (`/categories`), tablica panelu (`GET /panels/{id}/board`), karta (`GET /cards/{id}`).

## Walidacje i błędy

- Dane wejściowe sprawdza pydantic (długości, e-mail, priorytet, link do GitHuba): błąd daje 422.
- Reguły biznesowe sprawdzają procedury i ograniczenia w bazie; backend zamienia je na odpowiedzi: komunikat procedury daje 400, duplikat 409, brak uprawnień 403, brak obiektu 404.
