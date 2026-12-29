"""
Safely rotate passwords for Admin and Candidate accounts directly against PostgreSQL.
- Reads DATABASE_URL from environment (never hardcode or pass passwords on command line).
- Uses getpass so new passwords are never echoed or stored in shell history.
- Refuses to run against SQLite unless --allow-sqlite is explicitly passed.
"""
import argparse
import getpass
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from werkzeug.security import generate_password_hash
from app import create_app, db
from services.admin import Admin
from services.customer import Customers


def prompt_new_password(label: str) -> str:
    pw = getpass.getpass(f"New password for {label} (min 12 chars, input hidden, Enter=skip): ")
    if not pw:
        return ""
    pw2 = getpass.getpass("Confirm password (input hidden): ")
    if len(pw) < 12:
        raise SystemExit(f"Aborted for {label}: password must be at least 12 characters.")
    if pw != pw2:
        raise SystemExit(f"Aborted for {label}: passwords do not match.")
    return pw


def main():
    parser = argparse.ArgumentParser(description="Rotate Admin & Candidate passwords securely")
    parser.add_argument("--allow-sqlite", action="store_true", help="Allow running on SQLite (local testing only)")
    args = parser.parse_args()

    db_url = os.environ.get("DATABASE_URL", "").strip()
    if not db_url:
        db_url = input("Paste External Database URL (then press Enter): ").strip()
    if not db_url:
        raise SystemExit("ERROR: Database URL cannot be empty.")
    if db_url.startswith("postgres://"):
        db_url = db_url.replace("postgres://", "postgresql://", 1)
    os.environ["DATABASE_URL"] = db_url

    app = create_app()
    with app.app_context():
        driver = db.engine.url.drivername
        print(f"CONNECTED_DB_DRIVER={driver}")
        if "sqlite" in driver and not args.allow_sqlite:
            raise SystemExit("ABORTED: Connected to SQLite instead of PostgreSQL. Check $env:DATABASE_URL.")

        updated = 0
        for email in ("ali@faeda.com", "admin@faeda.jobs"):
            adm = Admin.query.filter_by(email=email).first()
            if not adm:
                print(f"SKIP (not found): Admin {email}")
                continue
            pw = prompt_new_password(f"Admin {email}")
            if pw:
                adm.set_password(pw)
                updated += 1
                print(f"READY Admin (hashed): {email}")

        cand = Customers.query.filter_by(email="ahmed.almansour@example.com").first()
        if cand:
            pw = prompt_new_password("Candidate ahmed.almansour@example.com")
            if pw:
                cand.password = generate_password_hash(pw)
                updated += 1
                print("READY Candidate (hashed): ahmed.almansour@example.com")
        else:
            print("SKIP (not found): Candidate ahmed.almansour@example.com")

        if updated:
            db.session.commit()
            print(f"DONE: Updated {updated} account(s) securely.")
        else:
            print("NO_CHANGES: Nothing updated.")


if __name__ == "__main__":
    main()
