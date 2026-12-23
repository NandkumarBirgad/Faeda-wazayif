"""
services/portal_records.py

Lightweight persistent SQLAlchemy store for the expanded 66-screen Faeda portal
workflows (Candidate Experience, University Co-op Coordinator, Evaluations,
Structure & RBAC Matrix, Access Management, Department Head queue, and Plans).
"""
from datetime import datetime
import json
from app import db


class PortalRecord(db.Model):
    __tablename__ = "portal_records"

    id = db.Column(db.Integer, primary_key=True)
    namespace = db.Column(db.String(64), nullable=False, index=True)
    record_key = db.Column(db.String(128), nullable=False, default="default", index=True)
    payload = db.Column(db.Text, nullable=False, default="{}")
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    __table_args__ = (
        db.UniqueConstraint("namespace", "record_key", name="uq_portal_ns_key"),
    )

    def get_data(self):
        try:
            return json.loads(self.payload) if self.payload else {}
        except Exception:
            return {}

    def set_data(self, data):
        self.payload = json.dumps(data, ensure_ascii=False)
        self.updated_at = datetime.utcnow()


def get_portal_data(namespace: str, record_key: str = "default", default=None):
    rec = PortalRecord.query.filter_by(namespace=namespace, record_key=record_key).first()
    if rec:
        return rec.get_data()
    return default if default is not None else {}


def save_portal_data(namespace: str, data, record_key: str = "default"):
    rec = PortalRecord.query.filter_by(namespace=namespace, record_key=record_key).first()
    if not rec:
        rec = PortalRecord(namespace=namespace, record_key=record_key)
        db.session.add(rec)
    rec.set_data(data)
    db.session.commit()
    return rec.get_data()
