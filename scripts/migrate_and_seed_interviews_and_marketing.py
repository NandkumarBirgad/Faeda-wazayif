# ==============================================================================
# scripts/migrate_and_seed_interviews_and_marketing.py
# Migrates database schema to add 'interviews', 'marketing_contents',
# and 'marketing_designs' tables, then seeds rich verified data.
# ==============================================================================
import sqlite3
import os
from datetime import datetime, timedelta

DB_PATH = os.path.join(os.path.dirname(__file__), '..', 'instance', 'database.db')

def migrate_and_seed():
    print(f"[*] Connecting to database at {DB_PATH}...")
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()

    # 1. Create interviews table if not exists
    print("[*] Creating 'interviews' table...")
    cur.execute('''
        CREATE TABLE IF NOT EXISTS interviews (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title VARCHAR(200) NOT NULL,
            interview_type VARCHAR(50) NOT NULL DEFAULT 'job_technical',
            candidate_id INTEGER REFERENCES customers(id),
            company_id INTEGER REFERENCES company(id),
            university_id INTEGER REFERENCES universities(id),
            job_id INTEGER REFERENCES jobs(id),
            scheduled_at DATETIME NOT NULL,
            duration_minutes INTEGER DEFAULT 45,
            meeting_link VARCHAR(500),
            meeting_type VARCHAR(50) DEFAULT 'virtual',
            location VARCHAR(255),
            interviewer_name VARCHAR(150),
            interviewer_title VARCHAR(150),
            status VARCHAR(50) DEFAULT 'scheduled',
            stage VARCHAR(50) DEFAULT 'first_round',
            rating INTEGER,
            feedback_notes TEXT,
            candidate_notes TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ''')

    # 2. Create marketing_contents table if not exists
    print("[*] Creating 'marketing_contents' table...")
    cur.execute('''
        CREATE TABLE IF NOT EXISTS marketing_contents (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title_ar VARCHAR(255) NOT NULL,
            title_en VARCHAR(255),
            content_ar TEXT,
            content_en TEXT,
            category VARCHAR(100) DEFAULT 'general',
            author VARCHAR(150) DEFAULT 'فريق التحرير المهني - فائدة',
            status VARCHAR(50) DEFAULT 'published',
            views INTEGER DEFAULT 0,
            read_time VARCHAR(50) DEFAULT '4 دقائق',
            target_site VARCHAR(100) DEFAULT 'both',
            featured_image VARCHAR(500),
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ''')

    # 3. Create marketing_designs table if not exists
    print("[*] Creating 'marketing_designs' table...")
    cur.execute('''
        CREATE TABLE IF NOT EXISTS marketing_designs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title VARCHAR(255) NOT NULL,
            designer VARCHAR(150) DEFAULT 'فريق التصميم والتسويق',
            dimensions VARCHAR(80) DEFAULT '1920x1080 px',
            format VARCHAR(50) DEFAULT 'PNG / WebP',
            file_url VARCHAR(500) NOT NULL,
            usage_tag VARCHAR(100) DEFAULT 'واجهات الموقع والحملات',
            target_site VARCHAR(100) DEFAULT 'both',
            downloads_count INTEGER DEFAULT 0,
            is_active BOOLEAN DEFAULT 1,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    conn.commit()

    # 4. Seed Interviews
    cur.execute('SELECT COUNT(*) FROM interviews')
    count_interviews = cur.fetchone()[0]
    if count_interviews == 0:
        print("[+] Seeding standardized personal interviews...")
        now = datetime.utcnow()
        # Seed 5 comprehensive interviews
        interviews_data = [
            (
                "مقابلة فنية متقدمة - معمارية الأنظمة السحابية والواجهات",
                "job_technical",
                1, # Candidate: Nandkumar Birgad
                1, # Company: FAEDA Tech Division
                None,
                1, # Job
                (now + timedelta(days=2, hours=3)).strftime('%Y-%m-%d %H:%M:%S'),
                60,
                "https://meet.google.com/fae-tech-intv",
                "virtual",
                "غرفة الفيديو الافتراضية المعتمدة - فائدة",
                "م. طارق العلي",
                "كبير مهندسي البرمجيات والحلول الرقمية",
                "scheduled",
                "technical_assessment",
                None,
                "تمت مراجعة المشاريع السابقة والأداء على معايير الأمان والتوسع السحابي.",
                "تم تجهيز العرض العملي لمنظومة الحوسبة السحابية."
            ),
            (
                "مقابلة تقييم منتصف التدريب التعاوني (الأمن السيبراني)",
                "coop_evaluation",
                2, # Candidate: Reem Al-Hulaibi
                3, # Solutions by stc
                1, # King Faisal University
                None,
                (now + timedelta(days=3, hours=5)).strftime('%Y-%m-%d %H:%M:%S'),
                45,
                "https://meet.google.com/kfu-coop-soc",
                "virtual",
                "مركز التدريب التعاوني - جامعة الملك فيصل",
                "د. خالد بن إبراهيم السليمان وم. تركي العتيبي",
                "المشرف الأكاديمي ورئيس مركز العمليات السيبرانية (SOC)",
                "scheduled",
                "coop_midterm",
                5,
                "أداء الطالبة استثنائي في كشف الثغرات وسرعة الاستجابة للحوادث السيبرانية.",
                "أكملت الطالبة 210 ساعات بنجاح وفق الخطة المعتمدة."
            ),
            (
                "مقابلة الموارد البشرية والملاءمة الثقافية والتنظيمية",
                "job_hr",
                1,
                2, # Elm Company
                None,
                2,
                (now + timedelta(days=5, hours=1)).strftime('%Y-%m-%d %H:%M:%S'),
                30,
                "https://meet.google.com/elm-hr-session",
                "virtual",
                "منصة المقابلات الموحدة - شركة عِلم",
                "أ. هدى التميمي",
                "أخصائية أولى استقطاب المواهب التنفيذية",
                "scheduled",
                "first_round",
                None,
                "المرشح يتمتع بمهارات تواصل قيادية ووعي متميز بمستهدفات رؤية 2030.",
                None
            ),
            (
                "جلسة العرض الاستثماري والاختيار لحاضنة فائدة الرقمية",
                "incubator_pitch",
                3, # Candidate / Founder
                None,
                1, # King Faisal University / Monsha'at
                None,
                (now + timedelta(days=4, hours=2)).strftime('%Y-%m-%d %H:%M:%S'),
                50,
                "https://faedadigitalincubator2.vercel.app/pitch/room-01",
                "virtual",
                "حاضنة فائدة الرقمية - قاعة الابتكار والاستثمار",
                "لجنة تحكيم حاضنة فائدة وممثلو منشآت",
                "لجنة فحص وتقييم المشاريع الريادية المتخرجة",
                "scheduled",
                "seed_pitch",
                None,
                "مشروع ريادي يستهدف أتمتة الروبوتات الزراعية وفحص التمور بتقنيات الذكاء الاصطناعي.",
                "تم إعداد نموذج العمل التجاري (Business Model Canvas) وجاهزية النموذج الأولي."
            ),
            (
                "مقابلة نهائية مع الإدارة التنفيذية لقطاع سلاسل الإمداد",
                "job_technical",
                4,
                4, # Almarai
                None,
                3,
                (now - timedelta(days=1)).strftime('%Y-%m-%d %H:%M:%S'),
                45,
                "https://meet.google.com/almarai-supply-eval",
                "virtual",
                "المقر الرئيسي - شركة المراعي، الرياض",
                "م. عبد العزيز بن سعد التميمي",
                "نائب الرئيس لتقنية سلاسل الإمداد والتحول الرقمي",
                "completed",
                "final_executive",
                5,
                "اجتاز المرشح المقابلة بتقدير ممتاز وأظهر إتقاناً شاملاً لبنى البيانات الموزعة.",
                "موصى به للمباشرة الفورية."
            ),
        ]

        cur.executemany('''
            INSERT INTO interviews (
                title, interview_type, candidate_id, company_id, university_id, job_id,
                scheduled_at, duration_minutes, meeting_link, meeting_type, location,
                interviewer_name, interviewer_title, status, stage, rating, feedback_notes, candidate_notes
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', interviews_data)
        conn.commit()
        print(f"[OK] Seeded {len(interviews_data)} standardized personal interviews!")

    # 5. Seed Marketing Contents
    cur.execute('SELECT COUNT(*) FROM marketing_contents')
    count_contents = cur.fetchone()[0]
    if count_contents == 0:
        print("[+] Seeding marketing editorial contents & guides...")
        contents_data = [
            (
                "دليل التوظيف في واحة الأحساء: كيف تجذب الكفاءات التقنية الصاعدة وتستبقيها؟",
                "Employer Guide: Attracting Tech Talent in Al-Ahsa Innovation Oasis",
                "يوفر هذا الدليل المعتمد لأصحاب الأعمال والشركات التقنية استراتيجيات عملية لبناء فرق عمل مستدامة وتوظيف الكفاءات الوطنية المؤهلة في المنطقة الشرقية وواحة الأحساء.",
                "A comprehensive operational guide for employers and technology leaders to attract and retain high-impact Saudi engineering and computing talent in Al-Ahsa Innovation Hub.",
                "employer_guide",
                "أحمد بن عبد الله (مستشار التوظيف)",
                "published",
                1580,
                "5 دقائق",
                "both",
                "https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=800&auto=format&fit=crop&q=80"
            ),
            (
                "أهم المهارات المطلوبة في خريجي التدريب التعاوني لعام 2026 وفق معايير NCAAA",
                "Top In-Demand Skills for Co-op Graduates in 2026",
                "استعراض شامل لأهم المهارات التقنية، والأمن السيبراني، والحوسبة السحابية، ومهارات التواصل المهني الأكثر طلباً لدى أرباب العمل في المملكة.",
                "In-depth analysis of high-demand skills for cooperative training university students aligned with national academic accreditation NCAAA and Vision 2030 standards.",
                "student_guide",
                "سارة المنصور (أخصائية الإرشاد المهني)",
                "published",
                940,
                "4 دقائق",
                "both",
                "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&auto=format&fit=crop&q=80"
            ),
            (
                "قصة نجاح حاضنة فائدة الرقمية: من مشروع تخرج جامعي إلى جولة تمويلية 2.6 مليون ريال",
                "Success Story: From Graduation Project to SAR 2.6M Seed Round",
                "كيف تحول مشروع تخرج طلابي من جامعة الملك فيصل إلى شركة ناشئة محتضنة في حاضنة فائدة الرقمية مع منصة منشآت وجذب استثماراً مبكراً لتطوير روبوتات النخيل الذكية.",
                "Explore how student founders leveraged Faeda Digital Incubator and Monsha'at partnership to scale their IoT agri-robotics graduation project into an accredited venture.",
                "incubator_story",
                "د. طارق العيسى (مشرف ريادة الأعمال)",
                "published",
                2140,
                "6 دقائق",
                "incubator",
                "https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=800&auto=format&fit=crop&q=80"
            ),
            (
                "توحيد معايير المقابلات الشخصية في منصة فائدة: تجربة مهنية متكاملة للجميع",
                "Standardizing Personal Interviews: The Unified Career Assessment Experience",
                "تطلق منصة فائدة اليوم نظام المقابلات الشخصية الموحد الذي يربط الباحثين عن عمل، ومسؤولي التوظيف، ومشرفي التدريب التعاوني الجامعي، ورواد أعمال الحاضنة الرقمية في واجهة موحدة واحدة.",
                "Faeda Wazayif introduces the Standardized Personal Interview System, delivering a uniform, professional interview scheduling, evaluation, and feedback engine across all ecosystem roles.",
                "announcement",
                "إدارة المنصة والتطوير التقني",
                "published",
                3250,
                "3 دقائق",
                "both",
                "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800&auto=format&fit=crop&q=80"
            )
        ]

        cur.executemany('''
            INSERT INTO marketing_contents (
                title_ar, title_en, content_ar, content_en, category, author,
                status, views, read_time, target_site, featured_image
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', contents_data)
        conn.commit()
        print(f"[OK] Seeded {len(contents_data)} marketing editorial contents!")

    # 6. Seed Marketing Designs
    cur.execute('SELECT COUNT(*) FROM marketing_designs')
    count_designs = cur.fetchone()[0]
    if count_designs == 0:
        print("[+] Seeding marketing design assets & banners...")
        designs_data = [
            (
                "بانر إطلاق حاضنة فائدة الرقمية والشركات المتخرجة والشركات الشريكة",
                "منى الشمري (مصممة واجهات)",
                "1920x1080 px",
                "PNG / WebP",
                "https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=800&auto=format&fit=crop&q=80",
                "حملات لينكد إن وجوجل",
                "both",
                78,
                1
            ),
            (
                "مجموعة أيقونات ورموز القطاعات التنموية المعتمدة (Vision 2030 Icons)",
                "فهد العتيبي (مصمم هويات)",
                "Vector SVG",
                "SVG / AI",
                "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80",
                "واجهات الموقع والتقارير",
                "both",
                164,
                1
            ),
            (
                "دليل الهوية البصرية للشركات المحتضنة (Brand Guidelines & Social Kit)",
                "نورة القحطاني (مصممة جرافيك)",
                "PDF / Figma",
                "Figma / PDF",
                "https://images.unsplash.com/photo-1542744094-3a3172720a63?w=800&auto=format&fit=crop&q=80",
                "قوالب السوشيال ميديا والحاضنة",
                "incubator",
                112,
                1
            ),
            (
                "تصميم بطاقة المقابلة الشخصية الموحدة وغرف الفيديو الافتراضية",
                "سعود الدوسري (مصمم منتجات رقمية)",
                "1200x630 px",
                "PNG / WebP",
                "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800&auto=format&fit=crop&q=80",
                "واجهات المقابلات وبطاقات المشاركة",
                "both",
                92,
                1
            )
        ]

        cur.executemany('''
            INSERT INTO marketing_designs (
                title, designer, dimensions, format, file_url,
                usage_tag, target_site, downloads_count, is_active
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', designs_data)
        conn.commit()
        print(f"[OK] Seeded {len(designs_data)} marketing design assets!")

    print("[SUCCESS] Database migration and seeding completed successfully!")
    conn.close()

if __name__ == '__main__':
    migrate_and_seed()
