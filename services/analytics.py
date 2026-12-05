# ==============================================================================
# services/analytics.py
# ==============================================================================
# Real-time Authentication & Page Dwell-Time Telemetry Models.
# Tracks actual user logins, active sessions, total site time, and per-page time.
# ==============================================================================
from datetime import datetime
from app import db


class UserLoginEvent(db.Model):
    """Records every real user login across Candidates, Companies, Universities, and Admins."""
    __tablename__ = 'user_login_events'

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_type = db.Column(db.String(32), nullable=False, index=True)  # candidate, company, university, admin
    user_id = db.Column(db.Integer, nullable=True, index=True)
    user_name = db.Column(db.String(160), nullable=False, default="")
    user_email = db.Column(db.String(160), nullable=True, default="")
    ip_address = db.Column(db.String(64), nullable=True)
    user_agent = db.Column(db.String(255), nullable=True)
    logged_in_at = db.Column(db.DateTime, default=datetime.utcnow, index=True)

    def to_dict(self):
        return {
            "id": self.id,
            "user_type": self.user_type,
            "user_id": self.user_id,
            "user_name": self.user_name,
            "user_email": self.user_email,
            "ip_address": self.ip_address,
            "logged_in_at": self.logged_in_at.isoformat() if self.logged_in_at else None,
            "logged_in_str": self.logged_in_at.strftime("%Y-%m-%d %H:%M") if self.logged_in_at else "",
        }


class PageVisitEvent(db.Model):
    """Records visitor/client page navigation & dwell time (seconds spent per page)."""
    __tablename__ = 'page_visit_events'

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    session_id = db.Column(db.String(80), nullable=False, index=True)
    user_type = db.Column(db.String(32), nullable=True, default="guest")
    user_id = db.Column(db.Integer, nullable=True)
    user_name = db.Column(db.String(160), nullable=True)
    page_path = db.Column(db.String(255), nullable=False, index=True)
    page_title = db.Column(db.String(200), nullable=True)
    duration_seconds = db.Column(db.Integer, nullable=False, default=0)
    entered_at = db.Column(db.DateTime, default=datetime.utcnow, index=True)
    last_seen_at = db.Column(db.DateTime, default=datetime.utcnow, index=True)

    def to_dict(self):
        return {
            "id": self.id,
            "session_id": self.session_id,
            "user_type": self.user_type,
            "user_id": self.user_id,
            "user_name": self.user_name,
            "page_path": self.page_path,
            "page_title": self.page_title,
            "duration_seconds": self.duration_seconds,
            "entered_at": self.entered_at.isoformat() if self.entered_at else None,
            "last_seen_at": self.last_seen_at.isoformat() if self.last_seen_at else None,
        }


def record_login_event(user_type: str, user_id: int | None, user_name: str, user_email: str, ip_address: str = "", user_agent: str = ""):
    """Persist a login event safely without blocking the login response."""
    try:
        ev = UserLoginEvent(
            user_type=user_type,
            user_id=user_id,
            user_name=user_name or user_email or "User",
            user_email=user_email or "",
            ip_address=(ip_address or "")[:64],
            user_agent=(user_agent or "")[:255],
        )
        db.session.add(ev)
        db.session.commit()
    except Exception:
        db.session.rollback()
