# Deploying QueryMind

Neon (databases) → Render (backend) → Vercel (frontend). All have free plans; check the
limits shown when you sign up. Menu names on these sites may differ slightly.

**Never** put passwords or keys into GitHub or a chat. Enter them only in Neon, Render and Vercel.
Only the sample shop data goes online. Do not upload real data.

## 0. Push the code

```powershell
cd C:\Users\rupes\Desktop\QueryMind
cd backend; .\.venv\Scripts\python.exe -m pytest -q; cd ..
git add .
git commit -m "Phase 10c: deployment settings"
git push
```

## 1. Neon: the databases

1. Sign up at https://neon.com and create a project. Choose the **Singapore** region if offered.
2. Press **Connect**. Turn **Connection pooling OFF** (the app needs the direct address).
   Note the **host**, **user** (often `neondb_owner`), **database** and **password**.
3. In PowerShell, from the `QueryMind` folder. Replace `YOUR_HOST` and `neondb_owner` if yours differ.
   psql asks for the Neon password each time.

```powershell
$psql = "C:\Program Files\PostgreSQL\15\bin\psql.exe"
$neon = "host=YOUR_HOST user=neondb_owner sslmode=require"

& $psql -d "$neon dbname=neondb" -c "CREATE DATABASE shop_demo"
& $psql -d "$neon dbname=neondb" -c "CREATE DATABASE querymind_app"
& $psql -d "$neon dbname=shop_demo" -f sample_data\01_schema.sql
& $psql -d "$neon dbname=shop_demo" -f sample_data\02_seed.sql
& $psql -d "$neon dbname=shop_demo" -f sample_data\hosted_readonly_role.sql
```

The last command asks for a **new** password for `querymind_reader`. Use a long one made of
letters and numbers only (other symbols break the address in step 2). It shows as you type.
This creates one:

```powershell
python -c "import secrets; print(secrets.token_hex(20))"
```

## 2. Render: the backend

1. Make a **new** login for the public site:

```powershell
cd backend
.\.venv\Scripts\python.exe -m app.security.make_password
cd ..
```

   Do not reuse your local password: you will share this one with visitors.

2. At https://render.com: **New → Web Service**, connect your GitHub repo.

| Setting | Value |
|---|---|
| Root Directory | `backend` |
| Language | Python 3 |
| Region | Singapore (same as Neon) |
| Build Command | `pip install -r requirements.txt` |
| Start Command | `uvicorn app.main:app --host 0.0.0.0 --port $PORT` |
| Instance Type | Free |
| Health Check Path | `/api/health` |

3. Add these environment variables:

| Name | Value |
|---|---|
| `PYTHON_VERSION` | `3.13.5` |
| `APP_ENV` | `production` |
| `ALLOW_CUSTOM_CONNECTIONS` | `false` |
| `AUTH_USERNAME` | `admin` |
| `AUTH_PASSWORD_HASH` | from step 2.1 |
| `AUTH_SECRET` | from step 2.1 |
| `ALLOWED_DB_HOSTS` | your Neon host only, e.g. `ep-xxxx.ap-southeast-1.aws.neon.tech` |
| `TARGET_DATABASE_URL` | `postgresql://querymind_reader:READER_PASSWORD@YOUR_HOST/shop_demo` |
| `APP_DATABASE_URL` | `postgresql://neondb_owner:NEON_PASSWORD@YOUR_HOST/querymind_app?sslmode=require` |
| `LLM_API_KEY` | your Gemini key |
| `LLM_MODEL` | `gemini-3.5-flash-lite` |
| `CORS_ORIGINS` | `http://localhost:5173` for now |

4. Deploy, then open `https://YOUR-SERVICE.onrender.com/api/health`. It should show `ok`.

## 3. Vercel: the frontend

1. At https://vercel.com: **Add New → Project**, import the same repo.
2. Set **Root Directory** to `frontend`. The framework should show **Vite**.
3. Add the environment variable `VITE_API_URL` = `https://YOUR-SERVICE.onrender.com/api`
   (it must end in `/api`). Only put public values in `VITE_` variables: visitors can read them.
4. Deploy and copy your site address.

## 4. Join them

In Render, change `CORS_ORIGINS` to your Vercel address, with `https://` and **no** `/` at the end.
Save and let it redeploy.

## 5. Check

- [ ] The site shows the sign-in page, and a wrong password is refused
- [ ] "Show total sales by region" gives a result and chart
- [ ] `DELETE FROM customers` is refused
- [ ] History still has your queries after a Render redeploy
- [ ] Refreshing on `/history` does not give a 404
- [ ] Database Connections refuses a new connection

## If something fails

| What you see | Look at |
|---|---|
| Render deploy fails | Its **Logs** tab. A message naming `AUTH_` means a login variable is missing |
| "Could not reach the backend" | `VITE_API_URL` (redeploy Vercel after changing it) and `CORS_ORIGINS` |
| First visit is slow | Normal: a free server sleeps when unused and takes about a minute to wake |
| "This database host or option is not allowed" | `ALLOWED_DB_HOSTS` must match the host in `TARGET_DATABASE_URL` |
| "Could not connect" | Reader password, host, and that the host has no `-pooler` in it |

## Before sharing the link

Everyone using the demo login shares one history, can delete it, and uses your AI quota
(the app stops at 200 questions a day). Change the password if it spreads too far.
