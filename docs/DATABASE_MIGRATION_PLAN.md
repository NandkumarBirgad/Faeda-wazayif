# Database Migration Plan (`instance/database.db` → PostgreSQL)

> **Status:** Prepared safely. No live data or git history has been altered yet — execute only after explicit team approval.

## 1. Read-Only Backup (Safe First Step)
```bash
python scripts/migrate_sqlite_to_postgres.py --backup-only --out backup_faeda.json
```
Store `backup_faeda.json` outside git (e.g., encrypted cloud drive). Never commit it.

## 2. Provision Persistent PostgreSQL on Render
1. Create a managed **PostgreSQL** database in Render (same region as the web service).
2. Set `DATABASE_URL` environment variable on the Render web service.
3. Also set required external environment variables in Render Dashboard (never in git):
   - `SECRET_KEY` (strong random secret)
   - `ALLOW_DEMO_TOKENS=0` (keep unset or `0` in production)
   - `MOYASAR_API_KEY` (for live `#24` card payments)
   - `NAFATH_CLIENT_ID` / `NAFATH_CLIENT_SECRET` (for live `#01` Nafath SSO)
   - `SMTP_HOST` / `SMTP_USER` / `SMTP_PASSWORD` (for live `#78` outbound email)

## 3. Migrate Schema & Verify Row Counts
1. Boot the app once against PostgreSQL so SQLAlchemy runs `db.create_all()`.
2. Copy data from `backup_faeda.json` / SQLite via `pgloader` or a dedicated import pass, then verify row counts match across all 79 tables.

## 4. Untrack `instance/database.db` From Git (Only After PostgreSQL Is Verified Live)
```bash
git rm --cached instance/database.db
git commit -m "chore: stop tracking local sqlite database"
```
To purge historical blobs from git history (coordinate with all collaborators before force-pushing):
```bash
# Using git-filter-repo (requires fresh clone + approval)
git filter-repo --invert-paths --path instance/database.db
```

## 5. Security Follow-Up
Rotate live passwords on Render immediately for `ali@faeda.com`, `admin@faeda.jobs`, and `ahmed.almansour@example.com`, and migrate plaintext password checks in `app/blueprints/customers.py` to `werkzeug.security.generate_password_hash` / `check_password_hash`.
