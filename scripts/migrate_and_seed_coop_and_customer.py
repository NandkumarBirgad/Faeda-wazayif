import sqlite3
import os

db_path = os.path.join(os.path.dirname(__file__), '..', 'Faeda-wazayif', 'instance', 'database.db')
conn = sqlite3.connect(db_path)
c = conn.cursor()

# 1. Update coop_training_supervisions table
existing_coop_cols = [r[1] for r in c.execute('PRAGMA table_info(coop_training_supervisions)').fetchall()]

coop_cols_to_add = [
    ('training_title', 'VARCHAR(150) DEFAULT "متدرب مهني"'),
    ('training_plan', 'TEXT'),
    ('training_tasks', 'TEXT'),
    ('hired_status', 'VARCHAR(50) DEFAULT "in_training"')
]

for col_name, col_def in coop_cols_to_add:
    if col_name not in existing_coop_cols:
        c.execute(f'ALTER TABLE coop_training_supervisions ADD COLUMN {col_name} {col_def}')
        print(f'Added column {col_name} to coop_training_supervisions')

# 2. Update customers table
existing_cust_cols = [r[1] for r in c.execute('PRAGMA table_info(customers)').fetchall()]

cust_cols_to_add = [
    ('current_company', 'VARCHAR(150) DEFAULT "FAEDA"'),
    ('current_position', 'VARCHAR(150) DEFAULT "Software Developer"'),
    ('employment_status', 'VARCHAR(50) DEFAULT "active"'),
    ('employment_start_date', 'VARCHAR(50) DEFAULT "2024-01-15"')
]

for col_name, col_def in cust_cols_to_add:
    if col_name not in existing_cust_cols:
        c.execute(f'ALTER TABLE customers ADD COLUMN {col_name} {col_def}')
        print(f'Added column {col_name} to customers')

# 3. Update existing records in coop_training_supervisions with detailed plans, tasks, and hired statuses
coop_updates = [
    (
        "مهندس برمجيات سحابية وأتمتة متدرب",
        "خطة التدريب المعتمدة (10 أسابيع): الأسابيع 1-3: بنية السحابة ونظم الحاويات Docker | الأسابيع 4-7: بناء أنابيب النشر والتكامل المستمر CI/CD | الأسابيع 8-10: مراقبة النظم والأداء السحابي",
        "أتمتة بنية السحابة عبر Terraform، فحص سجلات التشغيل، وربط منصة شبكات الطاقة الذكية بنسبة جاهزية 99.99%",
        "hired",
        1
    ),
    (
        "باحثة ذكاء اصطناعي وتنقيب بيانات متدربة",
        "خطة التدريب المعتمدة (10 أسابيع): الأسابيع 1-3: استخراج وتنظيف مجموعات البيانات الضخمة | الأسابيع 4-7: تدريب نماذج RAG والبحث الدلالي | الأسابيع 8-10: التقييم المعياري ومطابقة أخلاقيات الذكاء الاصطناعي SDAIA",
        "تطوير أنابيب استرجاع معزز بالتوليد RAG، نمذجة المتجهات، والتحقق من دقة النتائج بمؤشرات الأداء المؤسسية",
        "hired",
        2
    ),
    (
        "محللة أمن سيبراني واختبار اختراق متدربة",
        "خطة التدريب المعتمدة (10 أسابيع): الأسابيع 1-3: فحص الثغرات الأمنية وتحليل حركة الشبكات | الأسابيع 4-7: اختبارات الاختراق الميداني ومحاكاة الهجمات | الأسابيع 8-10: التحري الرقمي والتقرير النهائي",
        "إجراء تدقيق أمني للثغرات، مراجعة تنبيهات مركز العمليات السيبرانية SOC، وتوثيق مسارات الاستجابة للحوادث",
        "hired",
        3
    ),
    (
        "أخصائي أتمتة نظم ERP وسلاسل إمداد متدرب",
        "خطة التدريب المعتمدة (10 أسابيع): الأسابيع 1-4: تحليل دورة العمليات بسلاسل الإمداد المبرد | الأسابيع 5-8: أتمتة سجلات المستودعات ونظم التخزين | الأسابيع 9-10: مراجعة الجاهزية والتقييم النهائي",
        "نمذجة تدفق البيانات اللوجستية، تحديث جداول نظام ERP، والمشاركة في أتمتة جرد المستودعات الصناعية",
        "in_training",
        4
    ),
    (
        "مصممة تجربة وواجهة مستخدم (UI/UX) متدربة",
        "خطة التدريب المعتمدة (10 أسابيع): الأسابيع 1-3: أبحاث سلوك المستخدمين والتدفقات المصرفية | الأسابيع 4-7: تصميم نماذج الدفع الفوري والمحافظ الرقمية | الأسابيع 8-10: اختبارات قابلية الاستخدام وسهولة الوصول",
        "إجراء اختبارات A/B لوظائف التحويل المالي السريع، بناء منظومة التصميم Design System، وتوثيق المعايير القياسية",
        "in_training",
        5
    )
]

for title, plan, tasks, hired, coop_id in coop_updates:
    c.execute('''
        UPDATE coop_training_supervisions
        SET training_title = ?, training_plan = ?, training_tasks = ?, hired_status = ?
        WHERE id = ?
    ''', (title, plan, tasks, hired, coop_id))

# 4. Update customer #1 with current company record
c.execute('''
    UPDATE customers
    SET current_company = 'FAEDA',
        current_position = 'Software Developer',
        employment_status = 'active',
        employment_start_date = '2024-01-15'
    WHERE id = 1
''')

conn.commit()
print("Migration and database updates committed successfully!")

# Verify
c.execute("SELECT id, student_name, company_name, training_title, hired_status FROM coop_training_supervisions")
rows = c.fetchall()
print("Verified coop rows:")
for r in rows:
    print(r)

conn.close()
