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
    stand_type = db.Column(db.String(32), nullable=False, default="company")  # company, university
    company_id = db.Column(db.Integer, nullable=True, index=True)
    company_name = db.Column(db.String(128), nullable=False, default="")
    university_id = db.Column(db.Integer, nullable=True, index=True)
    university_name = db.Column(db.String(128), nullable=True, default="")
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
            "stand_type": self.stand_type,
            "company_id": self.company_id,
            "company_name": self.company_name,
            "university_id": self.university_id,
            "university_name": self.university_name or "",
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


class StandTapEvent(db.Model):
    """
    Captures live Card-to-Stand NFC taps and Walk-in Stand submissions.
    Feeds directly into Company dedicated candidate pipelines and University student career-fair feeds.
    """
    __tablename__ = 'stand_tap_events'

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    stand_id = db.Column(db.String(64), nullable=False, index=True)
    card_uid = db.Column(db.String(64), nullable=True, index=True)
    candidate_id = db.Column(db.Integer, nullable=True, index=True)
    candidate_name = db.Column(db.String(150), nullable=False, default="")
    candidate_email = db.Column(db.String(150), nullable=True, default="")
    candidate_mobile = db.Column(db.String(64), nullable=True, default="")
    candidate_headline = db.Column(db.String(256), nullable=True, default="")
    company_id = db.Column(db.Integer, nullable=True, index=True)
    university_id = db.Column(db.Integer, nullable=True, index=True)
    job_id = db.Column(db.Integer, nullable=True, index=True)
    job_title = db.Column(db.String(255), nullable=True, default="")
    source = db.Column(db.String(32), nullable=False, default="nfc_card")  # nfc_card, walkin_form
    status = db.Column(db.String(32), nullable=False, default="new")  # new, reviewed, shortlisted, interview_invited
    notes = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "stand_id": self.stand_id,
            "card_uid": self.card_uid or "",
            "candidate_id": self.candidate_id,
            "candidate_name": self.candidate_name,
            "candidate_email": self.candidate_email or "",
            "candidate_mobile": self.candidate_mobile or "",
            "candidate_headline": self.candidate_headline or "",
            "company_id": self.company_id,
            "university_id": self.university_id,
            "job_id": self.job_id,
            "job_title": self.job_title or "",
            "source": self.source,
            "status": self.status,
            "notes": self.notes or "",
            "created_at": self.created_at.strftime("%Y-%m-%d %H:%M") if self.created_at else "",
        }


def seed_default_smart_hardware():
    """Ensure sample Seerat Faeda Cards, Smart Stands (Company & University), and Tap Events exist cleanly."""
    try:
        from services.customer import Customers
        from services.company import Company
        from services.university import University

        if SeeratCard.query.count() == 0:
            cands = Customers.query.order_by(Customers.id.asc()).limit(3).all()
            uids = ["SF-NFC-9821", "SF-CARD-8832", "SF-NFC-1003"]
            for idx, uid in enumerate(uids):
                cand = cands[idx] if idx < len(cands) else (cands[0] if cands else None)
                db.session.add(SeeratCard(
                    card_uid=uid,
                    candidate_id=cand.id if cand else None,
                    candidate_name=cand.fullname if cand else f"مرشح سيرة فائدة #{idx + 1}",
                    candidate_email=cand.email if cand else "",
                    candidate_headline=(cand.preferred_field_of_work or cand.educational_qualification or "كفاءة مهنية معتمدة") if cand else "كفاءة مهنية معتمدة",
                    card_type="vip_gold" if idx == 0 else "candidate_standard",
                    status="active",
                    total_taps=4 + idx * 2,
                    last_tapped_at=datetime.utcnow(),
                ))

        if SmartStand.query.count() == 0:
            comp = Company.query.order_by(Company.id.asc()).first()
            univ = University.query.order_by(University.id.asc()).first()
            comp_name = (comp.company_arabic_name or comp.company_english_name or "أرامكو الرقمية") if comp else "أرامكو الرقمية والابتكار التقني"
            univ_name = (univ.name_ar or univ.name_en or "جامعة الملك فهد للبترول والمعادن") if univ else "جامعة الملك فهد للبترول والمعادن"

            db.session.add(SmartStand(
                stand_id="SF-ALAHSA-01",
                stand_type="company",
                company_id=comp.id if comp else 1,
                company_name=comp_name,
                location="الأحساء - واحة الابتكار التقني / جناح التوظيف",
                active_job_title="مهندس برمجيات وأمن سحابي",
                status="online",
                total_walkin_cvs=12,
            ))
            db.session.add(SmartStand(
                stand_id="demo-stand",
                stand_type="company",
                company_id=comp.id if comp else 1,
                company_name=comp_name,
                location="المقر الرئيسي - بوابة استقبال المواهب",
                active_job_title="فرص التوظيف والتدريب التعاوني",
                status="online",
                total_walkin_cvs=8,
            ))
            db.session.add(SmartStand(
                stand_id="SF-UNIV-01",
                stand_type="university",
                university_id=univ.id if univ else 1,
                university_name=univ_name,
                company_name=univ_name,
                location="معرض التوظيف الجامعي - قاعة الخريجين",
                active_job_title="مسار التدريب التعاوني والخريجين",
                status="online",
                total_walkin_cvs=19,
            ))

        db.session.commit()

        if StandTapEvent.query.count() == 0:
            cands = Customers.query.order_by(Customers.id.asc()).limit(2).all()
            comp = Company.query.order_by(Company.id.asc()).first()
            univ = University.query.order_by(University.id.asc()).first()
            if cands:
                db.session.add(StandTapEvent(
                    stand_id="SF-ALAHSA-01",
                    card_uid="SF-NFC-9821",
                    candidate_id=cands[0].id,
                    candidate_name=cands[0].fullname or cands[0].email,
                    candidate_email=cands[0].email,
                    candidate_headline=cands[0].preferred_field_of_work or "هندسة البرمجيات",
                    company_id=comp.id if comp else 1,
                    university_id=univ.id if univ else 1,
                    job_title="مهندس نظم أمنية وسحابية",
                    source="nfc_card",
                    status="shortlisted",
                ))
            if len(cands) > 1:
                db.session.add(StandTapEvent(
                    stand_id="SF-UNIV-01",
                    card_uid="SF-CARD-8832",
                    candidate_id=cands[1].id,
                    candidate_name=cands[1].fullname or cands[1].email,
                    candidate_email=cands[1].email,
                    candidate_headline=cands[1].preferred_field_of_work or "تحليل البيانات",
                    company_id=comp.id if comp else 1,
                    university_id=univ.id if univ else 1,
                    job_title="مسار التدريب التعاوني والخريجين",
                    source="nfc_card",
                    status="new",
                ))
            db.session.commit()
    except Exception:
        db.session.rollback()
