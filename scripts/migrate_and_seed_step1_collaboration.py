# ==============================================================================
# scripts/migrate_and_seed_step1_collaboration.py
# Migrates database schema and seeds realistic data for:
# - Scientific Research Papers (الأبحاث العلمية)
# - Internal Employee Task Sharing (مشاركة المهام وفرق العمل)
# ==============================================================================

import os
import sys
from datetime import datetime, timedelta

# Ensure repo root is on python path
REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if REPO_ROOT not in sys.path:
    sys.path.insert(0, REPO_ROOT)

from app import create_app, db
from services.employee_collaboration import ScientificResearch, EmployeeTask

def run_migration_and_seed():
    app = create_app()
    with app.app_context():
        print("[*] Creating database tables for scientific_researches and employee_tasks...")
        db.create_all()
        print("[+] Tables created successfully.")

        # Seed Scientific Research Papers if empty
        if ScientificResearch.query.count() == 0:
            print("[*] Seeding scientific research papers...")
            papers = [
                ScientificResearch(
                    title="تطويع النماذج اللغوية الكبيرة (LLMs) في توطين الوظائف التقنية وتحليل المواءمة وفق رؤية 2030",
                    abstract="دراسة تطبيقية متقدمة تفحص دقة مواءمة مهارات الكفاءات السعودية الشابة مع متطلبات الوظائف المستحدثة في قطاع البيانات والذكاء الاصطناعي، باستخدام نماذج تعلم لغوي مخصصة مع مراعاة التصنيف المهني الموحد الصادر عن سدايا.",
                    field="الذكاء الاصطناعي وعلوم البيانات",
                    author_name="د. سارة الغامدي",
                    author_role="كبير باحثي الذكاء الاصطناعي والتوليدي",
                    affiliation="فريق البحث والتطوير - منصة فائدة & جامعة الملك سعود",
                    author_avatar="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&h=150&fit=crop",
                    publication_date=datetime.utcnow() - timedelta(days=15),
                    doi_or_url="https://doi.org/10.1016/j.sauditech.2026.04.012",
                    pdf_url="/uploads/research/saudi_llm_talent_alignment.pdf",
                    status="published",
                    citations_count=38,
                    downloads_count=412,
                    keywords="LLM, AI, Vision 2030, SDAIA, Talent Alignment, NLP"
                ),
                ScientificResearch(
                    title="معمارية الحوسبة السحابية الموزعة المقاومة للانقطاع وتوافقها مع ضوابط الأمن السيبراني الوطنية (ECC)",
                    abstract="ورقة بحثية بيضاء تحدد أفضل الممارسات في تصميم ونشر البنى التحتية السحابية متعددة المناطق داخل المملكة العربية السعودية، لضمان استمرارية الأعمال بنسبة 99.99% والتوافق الصارم مع متطلبات الهيئة الوطنية للأمن السيبراني (NCA).",
                    field="الحوسبة السحابية وهندسة المنصات",
                    author_name="م. أحمد الفارسي",
                    author_role="قائد الفريق وكبير مهندسي السحابة",
                    affiliation="فريق هندسة النظم السحابية - فائدة",
                    author_avatar="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop",
                    publication_date=datetime.utcnow() - timedelta(days=40),
                    doi_or_url="https://doi.org/10.1109/CLOUD.SAUDI.2026.1042",
                    pdf_url="/uploads/research/cloud_security_ecc_framework.pdf",
                    status="published",
                    citations_count=24,
                    downloads_count=650,
                    keywords="DevSecOps, Cloud Native, NCA ECC, Kubernetes, High Availability"
                ),
                ScientificResearch(
                    title="التشغيل البيني للمصرفية المفتوحة (Open Banking) ومحركات الفوترة الممتثلة لـ ZATCA في المنظومات الرقمية",
                    abstract="بحث تحليلي يستعرض تجربة دمج بوابات الدفع الوطنية (مدى وApple Pay) مع محركات حساب ضريبة القيمة المضافة 15%، وقياس زمن استجابة التشفير لعمليات الدفع والتسوية المالية الفورية لرواد الأعمال.",
                    field="التكنولوجيا المالية FinTech والمدفوعات",
                    author_name="د. طارق الشمري",
                    author_role="مستشار التقنية المالية والتحول الرقمي",
                    affiliation="مختبر الابتكار المالي - فائدة",
                    author_avatar="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop",
                    publication_date=datetime.utcnow() - timedelta(days=70),
                    doi_or_url="https://doi.org/10.1007/fintech-middle-east-2026",
                    pdf_url="/uploads/research/open_banking_zatca_invoicing.pdf",
                    status="published",
                    citations_count=19,
                    downloads_count=320,
                    keywords="FinTech, Moyasar, ZATCA, Open Banking, Payments Security"
                ),
                ScientificResearch(
                    title="قياس كفاءة نموذج التدريب التعاوني (Co-op 400 Hours) في تسريع توظيف خريجي كليات علوم الحاسب",
                    abstract="دراسة إحصائية شملت 1,200 خريج على مستوى الجامعات السعودية المعتمدة، تثبت أن برامج التدريب المبنية على المشاريع الملموسة والفرق متعددة التخصصات ترفع معدل التوظيف الفوري بنسبة 46% مقارنة بالمسارات التقليدية.",
                    field="التعليم التعاوني وتنمية رأس المال البشري",
                    author_name="د. نورة الدوسري",
                    author_role="عميدة الشراكات المؤسسية وتطوير الخريجين",
                    affiliation="جامعة الملك فهد للبترول والمعادن & جامعة الملك سعود",
                    author_avatar="https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop",
                    publication_date=datetime.utcnow() - timedelta(days=95),
                    doi_or_url="https://doi.org/10.1080/coop-academic-ksa-2026",
                    pdf_url="/uploads/research/coop_training_impact_study.pdf",
                    status="published",
                    citations_count=52,
                    downloads_count=890,
                    keywords="Co-op Training, Higher Education, Graduate Employability, Saudi Universities"
                )
            ]
            db.session.add_all(papers)
            db.session.commit()
            print(f"[+] Seeded {len(papers)} scientific research papers.")
        else:
            print(f"[i] Scientific research table already has {ScientificResearch.query.count()} entries.")

        # Seed Employee Tasks if empty
        if EmployeeTask.query.count() == 0:
            print("[*] Seeding employee tasks for internal collaboration...")
            tasks = [
                EmployeeTask(
                    title="تصميم وتطوير واجهات الحملات الإعلانية ومكونات العرض البصري",
                    description="تنفيذ تجربة العرض البصري متعدد الوسائط (سلايدر 2 إلى 5 صور/فيديو) مع تكامل شريط القصص (Stories) وإبراز بيانات العضو المساهم في الفريق الإبداعي.",
                    status="in_progress",
                    priority="urgent",
                    assigned_to_name="زيد التميمي",
                    assigned_to_role="مصمم واجهات وتجربة المستخدم UI/UX",
                    assigned_to_avatar="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop",
                    department="الفريق الإبداعي",
                    due_date=datetime.utcnow() + timedelta(days=2),
                    created_by_name="الإدارة التنفيذية",
                    tags="UI/UX, الحملات, العرض التفاعلي, التصميم",
                    completion_percentage=75
                ),
                EmployeeTask(
                    title="ربط حقل الأبحاث العلمية وبوابة مشاركة المهام بلوحة تحكم الإدارة",
                    description="تطوير واجهات ولوحات التحكم المباشرة في بهو العملاء والأبحاث العلمية وتأكيد حماية المسارات المؤسسية RBAC.",
                    status="in_progress",
                    priority="high",
                    assigned_to_name="م. أحمد الفارسي",
                    assigned_to_role="قائد فريق هندسة المنصة السحابية",
                    assigned_to_avatar="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop",
                    department="هندسة المنصة",
                    due_date=datetime.utcnow() + timedelta(days=1),
                    created_by_name="مدير العمليات",
                    tags="Backend, APIs, Governance, RBAC",
                    completion_percentage=85
                ),
                EmployeeTask(
                    title="مراجعة وتدقيق معايير الأمان وتحليلات بهو العملاء (Client Hall Telemetry)",
                    description="التحقق من دقة عدادات الزوار وساعات الذروة ومتوسط بقاء المستخدم في الصفحات واختبار أزمنة الاستجابة السريعة.",
                    status="todo",
                    priority="high",
                    assigned_to_name="د. سارة الغامدي",
                    assigned_to_role="كبيرة باحثي الذكاء الاصطناعي وتحليل البيانات",
                    assigned_to_avatar="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&h=150&fit=crop",
                    department="أبحاث الذكاء الاصطناعي R&D",
                    due_date=datetime.utcnow() + timedelta(days=4),
                    created_by_name="مدير التقنية",
                    tags="Analytics, Telemetry, Dwell Time, Performance",
                    completion_percentage=20
                ),
                EmployeeTask(
                    title="تجهيز قوالب المقابلات الشخصية التفاعلية وأسئلة الاختيار من متعدد",
                    description="صياغة بنك الأسئلة التخصصية وأسئلة المحاكاة متعددة الاختيارات والأسئلة المقالية التطبيقية للباحثين عن عمل.",
                    status="review",
                    priority="normal",
                    assigned_to_name="أروى الشهري",
                    assigned_to_role="أخصائية تقييم واستقطاب الكفاءات",
                    assigned_to_avatar="https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&h=150&fit=crop",
                    department="الموارد البشرية والتقييم",
                    due_date=datetime.utcnow() + timedelta(days=3),
                    created_by_name="فريق التوظيف",
                    tags="Interviews, Assessment, MCQ, Talent Evaluation",
                    completion_percentage=90
                ),
                EmployeeTask(
                    title="اعتماد تسويات الفوترة والامتثال لضريبة القيمة المضافة 15% ZATCA",
                    description="فحص الفواتير الضريبية وتأكيد سلامة التكامل مع بوابة ميسر والتسجيل المباشر لاشتراكات الشركات.",
                    status="completed",
                    priority="urgent",
                    assigned_to_name="خالد العتيبي",
                    assigned_to_role="مدير المحاسبة والامتثال المالي",
                    assigned_to_avatar="https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&h=150&fit=crop",
                    department="المالية والعمليات",
                    due_date=datetime.utcnow() - timedelta(days=1),
                    created_by_name="الإدارة المالية",
                    tags="Finance, VAT, ZATCA, Moyasar",
                    completion_percentage=100
                )
            ]
            db.session.add_all(tasks)
            db.session.commit()
            print(f"[+] Seeded {len(tasks)} employee tasks.")
        else:
            print(f"[i] Employee tasks table already has {EmployeeTask.query.count()} entries.")

        print("==================================================")
        print("MIGRATION & SEEDING STEP 1 COMPLETED SUCCESSFULLY!")
        print("==================================================")

if __name__ == '__main__':
    run_migration_and_seed()
