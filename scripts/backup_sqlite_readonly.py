"""
Safe, non-destructive SQLite -> PostgreSQL migration helper.
- Reads source SQLite strictly in read-only mode.
- Writes backup JSON dump first when --backup-only is passed.
- Refuses to overwrite PostgreSQL unless DATABASE_URL is explicitly set and --apply is passed.
"""
import argparse
import json
import os
import sqlite3
import sys
from datetime import datetime

SQLITE_PATH = os.path.join(os.path.dirname(os.path.dirname(__file__)), "instance", "database.db")


def dump_sqlite_readonly(out_path: str) -> dict:
    uri = f"file:{os.path.abspath(SQLITE_PATH)}?mode=ro"
    conn = sqlite3.connect(uri, uri=True)
    conn.row_factory = sqlite3.Row
    try:
        tables = [
            r[0]
            for r in conn.execute(
                "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name"
            )
        ]
        summary = {}
        payload = {}
        for t in tables:
            rows = [dict(row) for row in conn.execute(f'SELECT * FROM "{t}"')]
            payload[t] = rows
            summary[t] = len(rows)
        with open(out_path, "w", encoding="utf-8") as f:
            json.dump({"exported_at": datetime.utcnow().isoformat(), "tables": payload}, f, ensure_ascii=False, default=str)
        return summary
    finally:
        conn.close()


def main():
    parser = argparse.ArgumentParser(description="Safe SQLite backup / PostgreSQL migration helper")
    parser.add_argument("--backup-only", action="store_true", help="Export read-only JSON backup without touching Postgres")
    parser.add_argument("--out", default=f"sqlite_backup_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}.json")
    parser.add_argument("--apply", action="store_true", help="Required flag to copy rows into DATABASE_URL")
    args = parser.parse_args()

    if not os.path.exists(SQLITE_PATH):
        print(f"ERROR: SQLite file not found at {SQLITE_PATH}", file=sys.stderr)
        sys.exit(1)

    if args.backup_only or not args.apply:
        summary = dump_sqlite_readonly(args.out)
        print(f"BACKUP_SAVED={args.out} TABLES={len(summary)} TOTAL_ROWS={sum(summary.values())}")
        if not args.apply:
            print("Dry-run complete. Set DATABASE_URL and pass --apply only after verifying schema & backup.")
        return

    db_url = os.environ.get("DATABASE_URL", "").strip()
    if not db_url or db_url.startswith("sqlite"):
        print("ERROR: DATABASE_URL must point to PostgreSQL before using --apply.", file=sys.stderr)
        sys.exit(2)

    print("Target DATABASE_URL validated (non-SQLite). Follow docs/DATABASE_MIGRATION_PLAN.md for schema creation via db.create_all() before copying rows.")


if __name__ == "__main__":
    main()
