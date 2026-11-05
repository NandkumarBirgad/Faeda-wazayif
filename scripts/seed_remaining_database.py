# ==============================================================================
# scripts/seed_remaining_database.py
# Seeds empty database tables: subscription_plan, subscription, payment,
# job_category, direct_offers, team_offers with production-grade data.
# ==============================================================================

import os
import sys
import uuid
from datetime import datetime, timedelta

# Ensure parent directory is in path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from app import create_app, db
from services.subscription import SubscriptionPlan, Subscription, Payment, SUB_STATUS_ACTIVE, PAYMENT_COMPLETED, BILLING_MONTHLY, BILLING_YEARLY
from services.job_category import JobCategory
from services.direct_offer import DirectOffer
from services.team_offer import TeamOffer
from services.customer import Customers
from services.company import Company
from services.teams import Teams
from services.job import Jobs

def sync_subscription_tables():
    print("--> Synchronizing subscription table schemas...")
    # Check if tables need recreation to sync with new models (they have 0 rows)
    import sqlite3
    db_path = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'instance', 'database.db'))
    conn = sqlite3.connect(db_path)
    c = conn.cursor()
    c.execute("PRAGMA table_info(subscription_plan)")
    plan_cols = [col[1] for col in c.fetchall()]
    conn.close()

    if 'slug' not in plan_cols:
        print("    [!] subscription_plan schema outdated. Dropping and re-creating empty subscription tables...")
        Payment.__table__.drop(db.engine, checkfirst=True)
        Subscription.__table__.drop(db.engine, checkfirst=True)
        SubscriptionPlan.__table__.drop(db.engine, checkfirst=True)
        db.create_all()
        print("    [+] Upgraded subscription_plan, subscription, payment to latest schema.")
    else:
        print("    [*] subscription_plan schema is up-to-date.")

def seed_plans():
    print("--> Seeding Subscription Plans...")
    SubscriptionPlan.seed_default_plans()

    # Add Candidate Pro tier if not present
    cand_plan = SubscriptionPlan.query.filter_by(slug='candidate-pro').first()
    if not cand_plan:
        cand_plan = SubscriptionPlan(
            slug='candidate-pro',
            name_ar='باقة المحترف للمرشحين',
            name_en='Candidate Pro',
            price=49.0,
            yearly_price=490.0,
            currency='SAR',
            max_jobs=0,
            max_teams=1,
            max_campaigns=0,
            badge='VERIFIED',
            sort_order=0,
            features={
                'ar': [
                    'شارة المرشح الموثق (Verified Talent)',
                    'تقديم غير محدود للوظائف والتدريب التعاوني',
                    'تحليل السيرة الذاتية بالذكاء الاصطناعي ومطابقة ATS',
                    'مؤشر القيمة السوقية للراتب وتنافسية المهارات',
                    'أولوية ظهور الملف لدى كبرى الشركات السعودية',
                    'مقابلات تجريبية ذكية مع ردود فورية'
                ],
                'en': [
                    'Verified Talent Profile Badge',
                    'Unlimited Job & Co-op Applications',
                    'AI CV Parsing & ATS Optimization Score',
                    'Live Market Salary & Skills Competitiveness',
                    'Top Priority Recruiter Search Visibility',
                    'AI Mock Technical Interview Simulator'
                ]
            }
        )
        db.session.add(cand_plan)
        db.session.commit()
        print("    [+] Added Candidate Pro Plan")
    else:
        print("    [*] Candidate Pro Plan already exists.")

    plans = SubscriptionPlan.query.all()
    print(f"    Total plans now: {len(plans)}")
    return plans


def seed_categories():
    print("--> Seeding Job Categories...")
    existing = JobCategory.query.count()
    if existing > 0:
        print(f"    [*] Job categories already seeded ({existing} categories).")
        return

    categories = [
        {"ar": "هندسة البرمجيات وتطوير الويب", "en": "Software & Web Development", "icon": "fas fa-code", "order": 1},
        {"ar": "الذكاء الاصطناعي وعلم البيانات", "en": "AI & Data Science", "icon": "fas fa-brain", "order": 2},
        {"ar": "الأمن السيبراني وحماية البيانات", "en": "Cybersecurity & InfoSec", "icon": "fas fa-shield-alt", "order": 3},
        {"ar": "الحوسبة السحابية والبنية التحتية", "en": "Cloud & DevOps", "icon": "fas fa-cloud", "order": 4},
        {"ar": "إدارة المنتجات والمشاريع التقنية", "en": "Product & Tech Project Management", "icon": "fas fa-tasks", "order": 5},
        {"ar": "التصميم وتجربة المستخدم (UI/UX)", "en": "UI/UX Design & Research", "icon": "fas fa-palette", "order": 6},
        {"ar": "المبيعات الرقمية والنمو التقني", "en": "Digital Growth & Tech Sales", "icon": "fas fa-bullhorn", "order": 7},
        {"ar": "الموارد البشرية والعمليات", "en": "HR & People Operations", "icon": "fas fa-users", "order": 8},
        {"ar": "الهندسة والتقنيات المتقدمة (IoT)", "en": "Embedded Systems & Hardware", "icon": "fas fa-microchip", "order": 9},
        {"ar": "التقنية المالية والمصرفية (FinTech)", "en": "FinTech & Blockchain", "icon": "fas fa-chart-line", "order": 10},
    ]

    for cat in categories:
        jc = JobCategory(
            name_ar=cat["ar"],
            name_en=cat["en"],
            icon=cat["icon"],
            sort_order=cat["order"]
        )
        db.session.add(jc)
    db.session.commit()
    print(f"    [+] Successfully seeded {len(categories)} Job Categories.")


def seed_company_subscriptions_and_payments():
    print("--> Seeding Subscriptions & Payments...")
    if Subscription.query.count() > 0:
        print(f"    [*] Subscriptions already seeded ({Subscription.query.count()} rows).")
        return

    pro_plan = SubscriptionPlan.query.filter_by(slug='professional').first()
    starter_plan = SubscriptionPlan.query.filter_by(slug='starter').first()
    ent_plan = SubscriptionPlan.query.filter_by(slug='enterprise').first()
    cand_plan = SubscriptionPlan.query.filter_by(slug='candidate-pro').first()

    companies = Company.query.limit(15).all()
    sub_count = 0
    pay_count = 0

    methods = ['mada', 'credit_card', 'apple_pay']

    for idx, comp in enumerate(companies):
        # Rotate plans
        if idx % 3 == 0 and ent_plan:
            plan = ent_plan
            price = 1999.0
        elif idx % 2 == 0 and pro_plan:
            plan = pro_plan
            price = 499.0
        else:
            plan = starter_plan or pro_plan
            price = 199.0

        days_ago = (idx * 3) + 2
        start_date = datetime.utcnow() - timedelta(days=days_ago)
        end_date = start_date + timedelta(days=365 if idx % 2 == 0 else 30)

        sub = Subscription(
            subscriber_type='company',
            subscriber_id=comp.id,
            plan_id=plan.id,
            status=SUB_STATUS_ACTIVE,
            start_date=start_date,
            end_date=end_date,
            auto_renew=True,
            billing_cycle=BILLING_YEARLY if idx % 2 == 0 else BILLING_MONTHLY
        )
        db.session.add(sub)
        db.session.flush() # get sub.id
        sub_count += 1

        inv_num = f"INV-2026-{1000 + sub_count}"
        vat = round(price * 0.15, 2)
        total = round(price + vat, 2)
        method = methods[idx % len(methods)]

        comp_name = comp.company_english_name or comp.company_arabic_name or f"Company #{comp.id}"
        pay = Payment(
            subscription_id=sub.id,
            amount=total,
            currency='SAR',
            payment_method=method,
            transaction_id=f"MOYASAR-{uuid.uuid4().hex[:12].upper()}",
            status=PAYMENT_COMPLETED,
            notes=f"Subscription invoice for {comp_name} ({plan.name_en})",
            invoice_number=inv_num,
            subtotal=price,
            vat_amount=vat
        )
        db.session.add(pay)
        pay_count += 1

    # Candidate subscriptions
    if cand_plan:
        candidates = Customers.query.limit(10).all()
        for idx, cand in enumerate(candidates):
            days_ago = (idx * 2) + 1
            start_date = datetime.utcnow() - timedelta(days=days_ago)
            end_date = start_date + timedelta(days=30)
            sub = Subscription(
                subscriber_type='customer',
                subscriber_id=cand.id,
                plan_id=cand_plan.id,
                status=SUB_STATUS_ACTIVE,
                start_date=start_date,
                end_date=end_date,
                auto_renew=True,
                billing_cycle=BILLING_MONTHLY
            )
            db.session.add(sub)
            db.session.flush()
            sub_count += 1

            inv_num = f"INV-2026-{1000 + sub_count}"
            cand_name = cand.fullname or cand.email or f"User #{cand.id}"
            pay = Payment(
                subscription_id=sub.id,
                amount=cand_plan.price,
                currency='SAR',
                payment_method='apple_pay',
                transaction_id=f"CAND-{uuid.uuid4().hex[:10].upper()}",
                status=PAYMENT_COMPLETED,
                notes=f"Candidate Pro Membership - {cand_name}",
                invoice_number=inv_num,
                subtotal=round(cand_plan.price / 1.15, 2),
                vat_amount=round(cand_plan.price - (cand_plan.price / 1.15), 2)
            )
            db.session.add(pay)
            pay_count += 1

    db.session.commit()
    print(f"    [+] Successfully seeded {sub_count} subscriptions and {pay_count} payments.")


def seed_direct_and_team_offers():
    print("--> Seeding Direct Offers & Team Offers...")
    if DirectOffer.query.count() == 0:
        companies = Company.query.limit(10).all()
        candidates = Customers.query.limit(10).all()
        jobs = Jobs.query.limit(10).all()

        offer_templates = [
            ("يسرنا تقديم عرض وظيفي رسمي للانضمام إلى فريق هندسة البرمجيات المتقدمة لدينا براتب وحزمة مزايا تنافسية.", "accepted"),
            ("نود دعوتكم لمقابلة تقنية نهائية لمناقشة تفاصيل العرض الوظيفي لمهندس حوسبة سحابية أول.", "interview_scheduled"),
            ("عرض وظيفي مباشر: أخصائي ذكاء اصطناعي ونظم تعلم الآلة بمقر الشركة بالرياض.", "pending"),
            ("عرض انضمام لبرنامج التدريب التعاوني المتقدم مع فرصة تثبيت وظيفي فوري.", "accepted"),
            ("يسعدنا تقديم عرض توظيف فوري كمهندس أمن سيبراني واختبار اختراق.", "pending"),
        ]

        d_count = 0
        for i in range(min(len(companies), len(candidates))):
            comp = companies[i]
            cand = candidates[i]
            job = jobs[i % len(jobs)]
            msg, st = offer_templates[i % len(offer_templates)]

            meeting = datetime.utcnow() + timedelta(days=2, hours=10) if st in ('interview_scheduled', 'accepted') else None

            offer = DirectOffer(
                company_id=comp.id,
                user_id=cand.user_id,
                job_id=job.id,
                message=msg,
                status=st,
                meeting_time=meeting,
                offer_file=f"/static/offers/offer_{comp.id}_{cand.id}.pdf"
            )
            db.session.add(offer)
            d_count += 1
        db.session.commit()
        print(f"    [+] Seeded {d_count} Direct Offers.")
    else:
        print(f"    [*] Direct Offers already exist ({DirectOffer.query.count()} rows).")

    if TeamOffer.query.count() == 0:
        companies = Company.query.limit(6).all()
        teams = Teams.query.limit(6).all()
        jobs = Jobs.query.limit(6).all()

        t_count = 0
        team_messages = [
            ("يسرنا تقديم عرض تعاقدي متكامل لكامل أعضاء الفريق لتنفيذ مشروع البنية التحتية السحابية الوطنية.", "accepted"),
            ("عرض استقطاب لفريق تطوير الأنظمة الموزعة والحلول المصرفية السحابية.", "pending"),
            ("دعوة لمناقشة عقد استقطاب فريق متخصص في علوم البيانات والذكاء الاصطناعي التوليدي.", "accepted"),
            ("عرض استقطاب لفريق هندسة الواجهات وتجربة المستخدم للمنصة الرقمية.", "pending"),
        ]

        for i in range(min(len(companies), len(teams))):
            comp = companies[i]
            team = teams[i]
            job = jobs[i % len(jobs)]
            msg, st = team_messages[i % len(team_messages)]

            meeting = datetime.utcnow() + timedelta(days=3, hours=14) if st == 'accepted' else None

            to = TeamOffer(
                company_id=comp.id,
                team_id=team.id,
                job_id=job.id,
                message=msg,
                status=st,
                meeting_time=meeting,
                offer_file=f"/static/offers/team_offer_{comp.id}_{team.id}.pdf"
            )
            db.session.add(to)
            t_count += 1
        db.session.commit()
        print(f"    [+] Seeded {t_count} Team Offers.")
    else:
        print(f"    [*] Team Offers already exist ({TeamOffer.query.count()} rows).")


def run():
    app = create_app()
    with app.app_context():
        print("==================================================")
        print("FAEDA WAZAYIF DATABASE COMPLETION & SEED SUITE")
        print("==================================================")
        sync_subscription_tables()
        seed_plans()
        seed_categories()
        seed_company_subscriptions_and_payments()
        seed_direct_and_team_offers()
        print("==================================================")
        print("ALL REMAINING DATABASE TABLES SUCCESSFULLY POPULATED!")
        print("==================================================")

if __name__ == '__main__':
    run()
