# ==============================================================================
# services/smart_hardware.py
# ==============================================================================
# Database Models & Services for Seerat Faeda NFC Smart Cards, Smart Stands,
# and Hardware Order Logistics (SMSA Express, Aramex, Saudi Post SPL).
# ==============================================================================

from datetime import datetime
from app import db
import json


class SeeratCard(db.Model):
    """
    Physical Seerat Faeda NFC Smart Card entity.
    Maps physical NTAG213/215/216 chip UIDs to verified candidate profiles.
    """
    __tablename__ = 'seerat_cards'

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    card_uid = db.Column(db.String(64), unique=True, nullable=False, index=True)
    candidate_id = db.Column(db.Integer, nullable=True, index=True)
    candidate_name = db.Column(db.String(128), nullable=False, default="")
    candidate_email = db.Column(db.String(128), nullable=True, default="")
    candidate_headline = db.Column(db.String(256), nullable=True, default="")
    card_type = db.Column(db.String(64), nullable=False, default="candidate_standard")  # candidate_standard, recruiter_corporate, vip_gold
    status = db.Column(db.String(32), nullable=False, default="active")  # active, unassigned, suspended
    total_taps = db.Column(db.Integer, default=0)
    last_tapped_at = db.Column(db.DateTime, nullable=True)
    issued_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "card_uid": self.card_uid,
            "candidate_id": self.candidate_id,
            "candidate_name": self.candidate_name,
            "candidate_email": self.candidate_email,
            "candidate_headline": self.candidate_headline,
            "card_type": self.card_type,
            "status": self.status,
            "total_taps": self.total_taps,
            "last_tapped_at": self.last_tapped_at.strftime("%Y-%m-%d %H:%M") if self.last_tapped_at else "-",
            "issued_at": self.issued_at.strftime("%Y-%m-%d") if self.issued_at else ""
        }


class SmartStand(db.Model):
    """
    Faeda Desktop Smart Stand deployed across corporate receptions,
    job fair booths, and partner university incubators.
    """
    __tablename__ = 'smart_stands'

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    stand_id = db.Column(db.String(64), unique=True, nullable=False, index=True)
    company_id = db.Column(db.Integer, nullable=True, index=True)
    company_name = db.Column(db.String(128), nullable=False, default="")
    location = db.Column(db.String(256), nullable=False, default="")
    active_job_title = db.Column(db.String(128), nullable=True, default="")
    status = db.Column(db.String(32), nullable=False, default="online")  # online, standby, offline
    total_walkin_cvs = db.Column(db.Integer, default=0)
    last_sync = db.Column(db.DateTime, default=datetime.utcnow)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "stand_id": self.stand_id,
            "company_id": self.company_id,
            "company_name": self.company_name,
            "location": self.location,
            "active_job_title": self.active_job_title,
            "status": self.status,
            "total_walkin_cvs": self.total_walkin_cvs,
            "last_sync": self.last_sync.strftime("%Y-%m-%d %H:%M") if self.last_sync else "",
            "created_at": self.created_at.strftime("%Y-%m-%d") if self.created_at else ""
        }


class HardwareShipment(db.Model):
    """
    Courier parcel fulfillment tracking for physical smart hardware orders.
    Integrated with SMSA Express, Aramex, and Saudi Post (SPL).
    """
    __tablename__ = 'hardware_shipments'

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    order_id = db.Column(db.String(64), unique=True, nullable=False, index=True)
    tracking_number = db.Column(db.String(64), unique=True, nullable=False, index=True)
    courier = db.Column(db.String(64), nullable=False, default="SMSA Express")
    recipient_name = db.Column(db.String(128), nullable=False)
    recipient_phone = db.Column(db.String(64), nullable=False)
    destination_city = db.Column(db.String(64), nullable=False)
    shipping_district = db.Column(db.String(128), nullable=True, default="")
    items_summary = db.Column(db.String(256), nullable=False)
    amount = db.Column(db.Float, nullable=False, default=0.0)
    currency = db.Column(db.String(16), nullable=False, default="SAR")
    payment_status = db.Column(db.String(32), nullable=False, default="paid")
    status = db.Column(db.String(32), nullable=False, default="in_transit")  # processing, in_transit, out_for_delivery, delivered
    dispatched_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "order_id": self.order_id,
            "tracking_number": self.tracking_number,
            "courier": self.courier,
            "recipient_name": self.recipient_name,
            "recipient_phone": self.recipient_phone,
            "destination_city": self.destination_city,
            "shipping_district": self.shipping_district,
            "items_summary": self.items_summary,
            "amount": self.amount,
            "currency": self.currency,
            "payment_status": self.payment_status,
            "status": self.status,
            "dispatched_at": self.dispatched_at.strftime("%Y-%m-%d") if self.dispatched_at else ""
        }
