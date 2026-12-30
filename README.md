# Algo Kanban

Platforma KN Algo (PWr) do śledzenia zadań projektowych i organizacyjnych koła.
Projekt z kursu „Projekt: Bazy Danych”, Krystian Bury i Monika Świgost.

Stos: PostgreSQL 16 (Docker), FastAPI z ręcznie pisanym SQL (psycopg 3), React 18 + Vite + Tailwind CSS.

## Uruchomienie

Wymagania: Docker Desktop, Python 3.12+ (na Windowsie instalator z python.org z zaznaczonym „Add python.exe to PATH”), Node.js 24 LTS lub nowszy.

### macOS / Linux

```bash
cp .env.example .env                 # ustaw JWT_SECRET
docker compose up -d --wait          # baza + skrypty z db/init (tylko przy pustym wolumenie)

cd backend
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/uvicorn app.main:app --reload
```

Reset bazy (schemat i dane testowe od nowa): `docker compose down -v && docker compose up -d --wait`.

### Windows (PowerShell)

```powershell
Copy-Item .env.example .env          # ustaw JWT_SECRET
docker compose up -d --wait          # baza + skrypty z db/init (tylko przy pustym wolumenie)

cd backend
py -m venv .venv
.venv\Scripts\pip install -r requirements.txt
.venv\Scripts\uvicorn app.main:app --reload
```

Reset bazy: `docker compose down -v`, a potem `docker compose up -d --wait` (dwie osobne komendy, bo starszy PowerShell nie obsługuje `&&`).

### Frontend (macOS, Linux i Windows)

W drugim terminalu, przy działającym backendzie:

```bash
cd frontend
npm install
npm run dev
```

Aplikacja: http://localhost:5173. Przed commitem: `npm run lint` i `npm run format`.

### Wspólne uwagi

- `JWT_SECRET` można wygenerować komendą `python3 -c "import secrets; print(secrets.token_hex(32))"` (na Windowsie `py` zamiast `python3`).
- Jeśli port 5432 zajmuje lokalnie zainstalowany PostgreSQL, zmień `POSTGRES_PORT` i port w `DATABASE_URL` w `.env`.
- Jeśli backend działa na innym porcie niż 8000, ustaw `BACKEND_URL` w `.env` i uruchom frontend ponownie.
- Po zmianie `requirements.txt` albo `package.json` (np. po pullu) trzeba ponownie zainstalować paczki.
- Reset bazy rób przy zatrzymanym backendzie: otwarte połączenia z puli po resecie są nieważne.

## Swagger

Dokumentacja API: http://localhost:8000/docs

1. Kliknij **Authorize** i zaloguj się kontem testowym: `username` = e-mail, `password` = `algo1234`.
2. Admin: `anna.kowalska@example.com`, członek: `ewa.wisniewska@example.com` (reszta kont w `db/init/27_seed_test.sql`).
3. Endpointy wymagające logowania mają kłódkę; token ważny 8 godzin.

## Baza danych

`db/init` uruchamia się alfabetycznie: typy i tabele (01–15), widoki (16–20), procedury (21–26), dane testowe (27).

## Architektura

```
backend/app/
  main.py       aplikacja: routery, pliki /uploads, obsługa błędów
  config.py     ustawienia z .env
  db.py         pula połączeń i get_conn
  security.py   hasła (bcrypt) i tokeny JWT
  deps.py       get_current_user, require_admin
  limiter.py    limity prób: logowanie, zmiana hasła, maile z resetem
  errors.py     błędy z bazy -> odpowiedzi HTTP
  images.py     zapis zdjęć jako WebP
  mailer.py     maile (SMTP albo konsola)
  routers/      endpointy; cards/ i admin/ mają jeden plik na funkcję
                (cards/core.py: wspólny odczyt i blokada karty)
db/init/        tabele, widoki, procedury, dane testowe
frontend/
  vite.config.js  serwer deweloperski i proxy do backendu
  src/App.jsx     główny komponent
  src/api/        zapytania do backendu (client.js: token i błędy)
```

Frontend woła backend pod `/api/...` (np. `/api/cards/1`), a proxy Vite usuwa prefiks i przekazuje zapytanie dalej.

Droga jednego zapytania, np. `POST /cards/{id}/move`:

1. Pydantic sprawdza dane wejściowe (model `CardMove`); błąd daje 422 i zapytanie nie dociera do bazy.
2. `get_current_user` odczytuje token JWT i sprawdza, czy konto jest aktywne (inaczej 401); endpointy admina mają dodatkowo `require_admin` (403).
3. `get_conn` bierze połączenie z puli i otwiera transakcję, wspólną dla całego zapytania: koniec bez błędu to COMMIT, wyjątek to ROLLBACK.
4. Endpoint wywołuje procedurę (`CALL move_card(...)`), która sprawdza reguły, blokuje wiersze (`FOR UPDATE`), przesuwa kartę i zapisuje wpis w `card_events`.
5. Jeśli baza zgłosi błąd, `errors.py` zamienia go na odpowiedź (patrz „Walidacje i błędy”).

Kształt danych (długości, formaty, dozwolone wartości) sprawdza pydantic. Reguły biznesowe są głównie w procedurach PL/pgSQL i ograniczeniach tabel (CHECK, UNIQUE, klucze obce), więc baza pilnuje ich niezależnie od backendu.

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
- Limity prób dają 429 z nagłówkiem `Retry-After`. Logowanie: 5 złych haseł na 15 minut na konto z jednego adresu (20 na konto łącznie, 30 z jednego adresu). Mail z resetem: 3 na godzinę na konto. Liczniki są w pamięci, więc backend działa w jednym procesie (bez `--workers`).
