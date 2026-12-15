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

## Pozostałe endpointy

Pełna lista z opisami i schematami jest w Swaggerze. Kod: `backend/app/routers`, karty w `cards/`, panel admina w `admin/` (jeden plik na funkcję).

| Obszar | Endpointy |
|---|---|
| Konto | `POST /auth/login`, `GET /auth/me`, `POST /auth/change-password`, `POST /auth/forgot-password`, `POST /auth/reset-password` |
| Profil | `PATCH /me/profile`, `POST /me/avatar`, `PUT /me/sections`, `GET /users/{id}/profile`, `GET /fields-of-study` |
| Kategorie i panele | `GET/POST /categories`, `GET/POST /categories/{id}/columns`, `GET /categories/{id}/tags`, `GET /categories/{id}/panels`, `POST /panels` |
| Tablica | `GET /categories/{id}/board` (ekran główny z filtrami), `GET /panels/{id}/board`, `GET /archive` |
| Karta | `GET/PATCH/DELETE /cards/{id}`, `POST /cards/{id}/panel`, `DELETE /cards/{id}/assignees/{user_id}`, `POST /cards/{id}/tags`, `DELETE /cards/{id}/tags/{tag_id}`, `GET /cards/{id}/history` |
| Komentarze | `POST /cards/{id}/comments`, `PATCH/DELETE /comments/{id}` |
| Zdjęcia | `GET/POST /cards/{id}/attachments`, `DELETE /attachments/{id}` |
| Admin (`/admin`) | konta (`/users`, reset hasła), tagi, kierunki (`/fields-of-study`), kolumny (nazwa, kolejność, usuwanie), panele (edycja, przywracanie), kategorie (archiwizacja, usuwanie) |

## Pliki

Avatary i zdjęcia z kart serwer zapisuje jako WebP w folderze `uploads/` (poza gitem; inną ścieżkę ustawia `UPLOAD_DIR` w `.env`). Plik jest dostępny pod `/uploads/<nazwa>`, a nazwy są losowe (UUID).

## Walidacje i błędy

- Dane wejściowe sprawdza pydantic (długości, e-mail, priorytet, link do GitHuba): błąd daje 422.
- Reguły biznesowe sprawdzają procedury i ograniczenia w bazie; backend zamienia je na odpowiedzi: komunikat procedury daje 400, duplikat 409, brak uprawnień 403, brak obiektu 404.
