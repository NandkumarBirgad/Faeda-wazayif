"""
scripts/seed_smart_hardware.py

Initializes and seeds database tables for Seerat Faeda NFC Cards,
Desktop Smart Stands, and Courier Hardware Shipments.
"""
import sys
import os

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from app import create_app, db
from services.smart_hardware import SeeratCard, SmartStand, HardwareShipment
from datetime import datetime

app = create_app()

with app.app_context():
    # 1. Create tables if not exist
    db.create_all()
    print("Database tables for Smart Hardware verified/created.")

    # 2. Seed Default Seerat Cards
    if not SeeratCard.query.filter_by(card_uid="SF-NFC-9821").first():
        sample_cards = [
            SeeratCard(
                card_uid="SF-NFC-9821",
                candidate_id=101,
                candidate_name="م. أحمد بن محمد الغامدي",
                candidate_email="ahmed.ghamdi@faeda.demo",
                candidate_headline="مهندس نظم سحابية وحلول أمنية معتمدة | خريج جامعة الملك فيصل",
                card_type="candidate_standard",
                status="active",
                total_taps=48,
                last_tapped_at=datetime.utcnow()
            ),
            SeeratCard(
                card_uid="SF-NFC-8832",
                candidate_id=102,
                candidate_name="نورة بنت عبد الرحمن العبد القادر",
                candidate_email="noura.kfu@faeda.demo",
                candidate_headline="أخصائية تجارة رقمية وسلاسل إمداد زراعي",
                card_type="candidate_standard",
                status="active",
                total_taps=32,
                last_tapped_at=datetime.utcnow()
            ),
            SeeratCard(
                card_uid="SF-REC-0012",
                candidate_id=103,
                candidate_name="فهد بن عبد الله العتيبي (مسؤول استقطاب)",
                candidate_email="hr@aramco-digital.sa",
                candidate_headline="مدير استقطاب الكفاءات | شركة أرامكو الرقمية",
                card_type="recruiter_corporate",
                status="active",
                total_taps=142,
                last_tapped_at=datetime.utcnow()
            ),
            SeeratCard(
                card_uid="SF-NFC-1044",
                candidate_id=0,
                candidate_name="غير مربوط (مخزون جاهز)",
                candidate_email="",
                candidate_headline="بطاقة فيزيائية مطبوعة جاهزة للربط بمترشح",
                card_type="candidate_standard",
                status="unassigned",
                total_taps=0
            )
        ]
        db.session.add_all(sample_cards)
        print("Seeded default Seerat Cards.")

    # 3. Seed Default Smart Stands
    if not SmartStand.query.filter_by(stand_id="SF-ALAHSA-01").first():
        sample_stands = [
            SmartStand(
                stand_id="SF-ALAHSA-01",
                company_id=1,
                company_name="شركة أرامكو الرقمية والابتكار التقني (Aramco Digital)",
                location="الأحساء - واحة الابتكار التقني / الجناح الرئيسي",
                active_job_title="Cloud Security Solutions Engineer",
                status="online",
                total_walkin_cvs=29,
                last_sync=datetime.utcnow()
            ),
            SmartStand(
                stand_id="SF-KFU-INCUBATOR",
                company_id=2,
                company_name="حاضنة منشآت - جامعة الملك فيصل",
                location="الهفوف - بهو مركز ريادة الأعمال",
                active_job_title="فرص التدريب التعاوني والمشاريع الريادية",
                status="online",
                total_walkin_cvs=54,
                last_sync=datetime.utcnow()
            ),
            SmartStand(
                stand_id="SF-HECTARE-01",
                company_id=3,
                company_name="شركة هكتار للتقنية الزراعية (Hectare)",
                location="المبرز - مجمع واحة التقنية",
                active_job_title="Fullstack IoT Platform Developer",
                status="standby",
                total_walkin_cvs=14,
                last_sync=datetime.utcnow()
            )
        ]
        db.session.add_all(sample_stands)
        print("Seeded default Smart Stands.")

    # 4. Seed Default Courier Shipments
    if not HardwareShipment.query.filter_by(tracking_number="SMSA-928472910-KSA").first():
        sample_shipments = [
            HardwareShipment(
                order_id="ORD-HW-9912",
                tracking_number="SMSA-928472910-KSA",
                courier="SMSA Express",
                recipient_name="شركة أرامكو الرقمية - قسم الموارد البشرية",
                recipient_phone="+966 50 123 4567",
                destination_city="الأحساء (Al-Ahsa)",
                shipping_district="حي واحة التقنية",
                items_summary="ستاند سيرة فائدة المكتبي الذكي + 5 بطاقات NFC مخصصة",
                amount=799.0,
                status="delivered"
            ),
            HardwareShipment(
                order_id="ORD-HW-9913",
                tracking_number="ARMX-77291048-SA",
                courier="Aramex",
                recipient_name="م. أحمد بن محمد الغامدي",
                recipient_phone="+966 55 987 6543",
                destination_city="الرياض (Riyadh)",
                shipping_district="حي النرجس",
                items_summary="بطاقة سيرة فائدة الذكية (NFC Seerat Card)",
                amount=129.0,
                status="out_for_delivery"
            ),
            HardwareShipment(
                order_id="ORD-HW-9914",
                tracking_number="SPL-55829104-EXP",
                courier="SPL (Saudi Post)",
                recipient_name="حاضنة منشآت - جامعة الملك فيصل",
                recipient_phone="+966 54 321 0987",
                destination_city="الهفوف (Al-Hofuf)",
                shipping_district="جامعة الملك فيصل",
                items_summary="ستاند سيرة فائدة المكتبي الذكي (Acrylic Desk Stand)",
                amount=299.0,
                status="in_transit"
            )
        ]
        db.session.add_all(sample_shipments)
        print("Seeded default Hardware Shipments.")

    db.session.commit()
    print("SUCCESS: Database seeding for Phase 1 & 2 Smart Hardware completed!")
