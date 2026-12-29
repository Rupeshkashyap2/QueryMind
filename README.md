# QueryMind

Ask questions about a PostgreSQL database in plain English. QueryMind writes the SQL,
shows it to you, runs it read-only and charts the result.

**Live site:** https://query-mind-lake.vercel.app (demo login available on request)
The free server sleeps when unused, so the first visit can take about a minute.

## Screenshots

| Sign in | Dashboard |
|---|---|
| ![Sign-in page](screenshots/login.png) | ![Dashboard](screenshots/dashboard.png) |

| Query and chart | ER diagram |
|---|---|
| ![A query with its chart](screenshots/query.png) | ![ER diagram](screenshots/schema.png) |

![Analytics](screenshots/analytics.png)

## Features

- Natural language to SQL, shown for review and editing before it runs
- Follow-up questions such as "only the South region"
- Bar, line, area and pie charts, with PNG and CSV download
- Interactive ER diagram with primary and foreign keys
- Query history with search, reopen and delete
- Analytics built from your own query history
- Sign-in, request limits, light and dark themes

## Tech stack

| Part | Tools |
|---|---|
| Frontend | React, Vite, Tailwind CSS, Recharts, React Flow, Axios |
| Backend | FastAPI, SQLAlchemy, Pydantic, psycopg, sqlglot |
| Database | PostgreSQL (history can also use SQLite) |
| AI | Google Gemini through an OpenAI-compatible API |
| Hosting | Vercel, Render, Neon |

## How it works

```mermaid
flowchart LR
    U[Browser: React] -->|question| API[FastAPI]
    API -->|question and schema| LLM[Gemini]
    LLM -->|SQL| API
    API -->|SQL for review| U
    U -->|run| V[SQL validator]
    V -->|read-only SELECT| DB[(Target database)]
    V -->|question, SQL, status| H[(History database)]
```

The AI's SQL is treated as untrusted input. It is checked again at the moment it runs,
including any edits made by hand.

## Security

- **Parser-based validation:** one `SELECT` only, with allowlists for tables and functions
- **Read-only database user** as a second line of defence, plus a read-only session
- **Limits:** 5 second query timeout and at most 500 rows
- **Login:** scrypt password hash and expiring signed tokens
- **Rate limits** on sign-in attempts and AI requests
- **No stored results:** history keeps the question, SQL, timing and row count only
- **Public demo:** visitors cannot connect other databases

Your question and the table and column names are sent to the AI provider. A follow-up
also sends the previous question and SQL. Result rows are not sent.

## Accuracy

**25 of 25** on the test set in [`backend/evaluation`](backend/evaluation), run with
`gemini-3.5-flash-lite` in December 2026 (see [`report.md`](backend/evaluation/report.md)).
It has 22 data questions, compared by result with hand-written SQL, and 3 requests that
should be refused.

This is a single run on a small, clean sample database with fairly clear questions. It
does not mean the app is always right: SQL can run correctly and still answer the wrong
question, so read it before trusting the result.

## Run it locally

You need Git, Python 3.13 or newer, Node.js, PostgreSQL 15 or newer and a Gemini API key.
The commands are for Windows PowerShell; adjust the `psql` path to your version.

```powershell
git clone https://github.com/Rupeshkashyap2/QueryMind.git
cd QueryMind

$psql = "C:\Program Files\PostgreSQL\15\bin\psql.exe"
& $psql -U postgres -f sample_data\00_create_databases.sql
& $psql -U postgres -d shop_demo -f sample_data\01_schema.sql
& $psql -U postgres -d shop_demo -f sample_data\02_seed.sql
& $psql -U postgres -d shop_demo -f sample_data\03_readonly_role.sql
& $psql -U postgres -d shop_demo -c "\password querymind_reader"
```

Backend:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
notepad .env    # set LLM_API_KEY, LLM_MODEL and TARGET_DATABASE_URL
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

Frontend, in a second terminal from the `QueryMind` folder:

```powershell
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. A login is optional locally. To switch it on, run
`python -m app.security.make_password` with the virtual environment's Python.

To deploy your own copy, see [DEPLOY.md](DEPLOY.md).

## Tests

```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest -q          # some tests need TARGET_DATABASE_URL
.\.venv\Scripts\python.exe -m evaluation.run     # uses your AI quota
cd ..\frontend
npm test
```

## Known limitations

- One account. Everyone using it shares the history and the database connection.
- PostgreSQL only, and only tables and views in the `public` schema.
- Some valid SQL is rejected on purpose, such as recursive queries and unlisted functions.
- Request limits are held in memory and reset when the server restarts.
- No AI-written insights about results yet.

## Possible next steps

AI insights, explanations for hand-edited SQL, separate user accounts and support for
other databases.
