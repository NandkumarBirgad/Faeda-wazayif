# ==============================================================================
# services/marketing_asset.py
# Models for Marketing Operations, Content Updates, and Design Creative Assets
# Unifies Content Publishing across FAEDA WAZAIF and FAEDA DIGITAL INCUBATOR
# ==============================================================================
from datetime import datetime
from app import db


class MarketingContent(db.Model):
    """
    Marketing Articles, Editorial Announcements, and Site Banners.
    Editable dynamically from the Control Panel.
    """
    __tablename__ = 'marketing_contents'

    id = db.Column(db.Integer, primary_key=True)
    title_ar = db.Column(db.String(255), nullable=False)
    title_en = db.Column(db.String(255), nullable=True)
    content_ar = db.Column(db.Text, nullable=True)
    content_en = db.Column(db.Text, nullable=True)
    category = db.Column(db.String(100), default='general')  # 'announcement', 'employer_guide', 'student_guide', 'incubator_story', 'news'
    author = db.Column(db.String(150), default='فريق التحرير المهني - فائدة')
    status = db.Column(db.String(50), default='published')  # 'published', 'draft', 'archived'
    views = db.Column(db.Integer, default=0)
    read_time = db.Column(db.String(50), default='4 دقائق')
    target_site = db.Column(db.String(100), default='both')  # 'wazayif', 'incubator', 'both'
    featured_image = db.Column(db.String(500), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'title_ar': self.title_ar,
            'title_en': self.title_en or self.title_ar,
            'content_ar': self.content_ar or '',
            'content_en': self.content_en or '',
            'category': self.category,
            'author': self.author,
            'status': self.status,
            'views': self.views,
            'read_time': self.read_time,
            'target_site': self.target_site,
            'featured_image': self.featured_image,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.strftime('%Y-%m-%d') if self.updated_at else '',
        }


class MarketingDesign(db.Model):
    """
    Design Assets, Banners, Social Media Kits, and Vector Visuals.
    Uploaded from Control Panel to update site visuals.
    """
    __tablename__ = 'marketing_designs'

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(255), nullable=False)
    designer = db.Column(db.String(150), default='فريق التصميم والتسويق')
    dimensions = db.Column(db.String(80), default='1920x1080 px')
    format = db.Column(db.String(50), default='PNG / WebP')
    file_url = db.Column(db.String(500), nullable=False)
    usage_tag = db.Column(db.String(100), default='واجهات الموقع والحملات')
    target_site = db.Column(db.String(100), default='both')  # 'wazayif', 'incubator', 'both'
    downloads_count = db.Column(db.Integer, default=0)
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'designer': self.designer,
            'dimensions': self.dimensions,
            'format': self.format,
            'file_url': self.file_url,
            'usage_tag': self.usage_tag,
            'target_site': self.target_site,
            'downloads_count': self.downloads_count,
            'is_active': self.is_active,
            'created_at': self.created_at.strftime('%Y-%m-%d') if self.created_at else '',
        }


class SitePageBlock(db.Model):
    """
    Client-Editable Site Pages & Target Audience Strategic Icon Blocks (Self-Service CMS).
    Allows site owners/clients to customize copy, add sections, toggle visibility, and configure
    target-group icons across Home, Universities, Companies, Jobs, and About without developer intervention.
    """
    __tablename__ = 'site_page_blocks'

    id = db.Column(db.Integer, primary_key=True)
    page_key = db.Column(db.String(60), nullable=False, index=True, default='home')  # home, universities, companies, jobs, about
    section_key = db.Column(db.String(80), nullable=False, default='audience_feature')
    target_group = db.Column(db.String(60), nullable=False, default='all')  # all, universities, job_seekers, companies
    icon_name = db.Column(db.String(60), nullable=False, default='Sparkles')
    badge_ar = db.Column(db.String(120), nullable=True)
    badge_en = db.Column(db.String(120), nullable=True)
    title_ar = db.Column(db.String(255), nullable=False)
    title_en = db.Column(db.String(255), nullable=True)
    body_ar = db.Column(db.Text, nullable=True)
    body_en = db.Column(db.Text, nullable=True)
    cta_text_ar = db.Column(db.String(120), nullable=True)
    cta_text_en = db.Column(db.String(120), nullable=True)
    cta_link = db.Column(db.String(255), nullable=True)
    display_order = db.Column(db.Integer, default=1)
    is_active = db.Column(db.Boolean, default=True)
    updated_by = db.Column(db.String(120), nullable=True)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'page_key': self.page_key,
            'section_key': self.section_key,
            'target_group': self.target_group,
            'icon_name': self.icon_name,
            'badge_ar': self.badge_ar or '',
            'badge_en': self.badge_en or '',
            'title_ar': self.title_ar,
            'title_en': self.title_en or self.title_ar,
            'body_ar': self.body_ar or '',
            'body_en': self.body_en or '',
            'cta_text_ar': self.cta_text_ar or '',
            'cta_text_en': self.cta_text_en or '',
            'cta_link': self.cta_link or '',
            'display_order': self.display_order or 1,
            'is_active': bool(self.is_active),
            'updated_by': self.updated_by or 'System Admin',
            'updated_at': self.updated_at.strftime('%Y-%m-%d %H:%M') if self.updated_at else '',
        }


DEFAULT_SITE_BLOCKS = [
    # Universities dedicated attraction icons
    {
        'page_key': 'universities', 'section_key': 'coop_bridge', 'target_group': 'universities',
        'icon_name': 'GraduationCap', 'badge_ar': 'التدريب التعاوني (Co-op)', 'badge_en': 'Co-op Supervision',
        'title_ar': 'ربط طلاب الجامعات بالتدريب التعاوني وسوق العمل',
        'title_en': 'Accredited Co-op Training & Industry Placement',
        'body_ar': 'بوابة أكاديمية متكاملة لمتابعة ساعات التدريب التعاوني وربط الخريجين مباشرة بأفضل الشركات السعودية المعتمدة.',
        'body_en': 'Track co-op training hours cleanly and connect graduating cohorts directly with verified Saudi employers.',
        'cta_text_ar': 'استكشف الفرص التدريبية', 'cta_text_en': 'Explore Co-op Roles', 'cta_link': '/jobs', 'display_order': 1,
    },
    {
        'page_key': 'universities', 'section_key': 'qs_verification', 'target_group': 'universities',
        'icon_name': 'Award', 'badge_ar': 'الاعتماد الأكاديمي و QS', 'badge_en': 'QS & Academic Badge',
        'title_ar': 'توثيق الشهادات ومؤشر القيمة السوقية للخريجين',
        'title_en': 'Academic Credential Verification & QS Alignment',
        'body_ar': 'نعرض تصنيفات الجامعات وتخصصاتها بشفافية لتعزيز ثقة جهات التوظيف وجذب الطلبة الطموحين.',
        'body_en': 'Showcase accredited departments and QS university benchmarks that increase recruiter confidence in your graduates.',
        'cta_text_ar': 'ملف الجامعة التفاعلي', 'cta_text_en': 'View University Profiles', 'cta_link': '/universities/1', 'display_order': 2,
    },
    {
        'page_key': 'universities', 'section_key': 'incubator_bridge', 'target_group': 'universities',
        'icon_name': 'Rocket', 'badge_ar': 'حاضنة المشاريع والأبحاث', 'badge_en': 'Research & Startups',
        'title_ar': 'تحويل مشاريع التخرج والأبحاث إلى شركات ناشئة',
        'title_en': 'Turn Capstone Projects into Venture-Ready Startups',
        'body_ar': 'نصل الباحثين والطلبة المبتكرين بحاضنة فائدة الرقمية وبرامج الاحتضان وفرق العمل التخصصية.',
        'body_en': 'Bridge campus research teams and innovation clubs into real entrepreneurship and collaborative hiring squads.',
        'cta_text_ar': 'تصفح الفرق التخصصية', 'cta_text_en': 'Browse Teams', 'cta_link': '/teams', 'display_order': 3,
    },
    # Companies dedicated attraction icons
    {
        'page_key': 'companies', 'section_key': 'ai_screening', 'target_group': 'companies',
        'icon_name': 'Sparkles', 'badge_ar': 'فرز ذكي بالـ ATS', 'badge_en': 'AI Talent Screening',
        'title_ar': 'استقطاب الكفاءات وفق توافق ATS الدقيق',
        'title_en': 'Precision Candidate Matching & ATS Scoring',
        'body_ar': 'وفر ساعات الفرز اليدوي عبر مطابقة آلية للمهارات والخبرة والمؤهلات الجامعية المعتمدة في السوق السعودي.',
        'body_en': 'Eliminate manual screening bottlenecks with transparent skill, experience, and academic compatibility scoring.',
        'cta_text_ar': 'ابدأ التوظيف كشركة', 'cta_text_en': 'Hire Top Talent', 'cta_link': '/auth/register?role=company', 'display_order': 1,
    },
    {
        'page_key': 'companies', 'section_key': 'onsite_interviews', 'target_group': 'companies',
        'icon_name': 'Video', 'badge_ar': 'مقابلات مباشرة بالموقع', 'badge_en': 'On-Site Interviews',
        'title_ar': 'غرف مقابلات فيديو وتقييم فوري داخل المنصة',
        'title_en': 'Built-In Video Interviews & Live Evaluation Scorecards',
        'body_ar': 'أجرِ المقابلات الصوتية والمرئية ودوّن التقييمات مباشرة عبر موقعنا دون الحاجة لأي روابط خارجية.',
        'body_en': 'Conduct 2-way WebRTC interviews, chat, and structured candidate scoring independently inside our platform.',
        'cta_text_ar': 'بوابة الشركات', 'cta_text_en': 'Employer Portal', 'cta_link': '/company/dashboard', 'display_order': 2,
    },
    {
        'page_key': 'companies', 'section_key': 'team_hiring', 'target_group': 'companies',
        'icon_name': 'Users', 'badge_ar': 'توظيف الفرق المتكاملة', 'badge_en': 'Squad Hiring',
        'title_ar': 'بناء فرق عمل متناغمة ومراسلة المرشحين مباشرة',
        'title_en': 'Direct Candidate Messaging & Team Hiring',
        'body_ar': 'تواصل مع الباحثين عن عمل عبر محادثات مهنية منظمة مرتبطة بكل وظيفة أو وظف فرقاً تقنية متكاملة.',
        'body_en': 'Engage candidates directly via structured career chat or onboard pre-aligned multidisciplinary squads.',
        'cta_text_ar': 'استعرض الفرق الجاهزة', 'cta_text_en': 'Explore Squads', 'cta_link': '/teams', 'display_order': 3,
    },
    # Job Seekers dedicated attraction icons
    {
        'page_key': 'jobs', 'section_key': 'market_value', 'target_group': 'job_seekers',
        'icon_name': 'TrendingUp', 'badge_ar': 'القيمة السوقية العادلة', 'badge_en': 'Market Valuation',
        'title_ar': 'اعرف راتبك المستحق في السوق السعودي بدقة',
        'title_en': 'Benchmark Your Fair Saudi Market Salary Range',
        'body_ar': 'نحسب قيمتك السوقية بناءً على المؤهل، الخبرة، تصنيف الجامعة، وبيانات الرواتب المفتوحة المحدثة.',
        'body_en': 'Calculate your competitive salary tier using verified skills, academic rank, and live market benchmarks.',
        'cta_text_ar': 'احسب قيمتك السوقية', 'cta_text_en': 'Check Market Value', 'cta_link': '/candidate/market-value', 'display_order': 1,
    },
    {
        'page_key': 'jobs', 'section_key': 'ats_cv', 'target_group': 'job_seekers',
        'icon_name': 'ShieldCheck', 'badge_ar': 'جاهزية السيرة والبطاقة', 'badge_en': 'ATS & Smart CV',
        'title_ar': 'تطوير السيرة الذاتية وتوافقها مع أنظمة التوظيف',
        'title_en': 'Instant ATS CV Readiness & Verified Digital Profile',
        'body_ar': 'احصل على تحليل شامل لسيرتك الذاتية وأبرز نقاط قوتك أمام الشركات الرائدة بنقرة واحدة.',
        'body_en': 'Optimize your resume compatibility and stand out to verified employers with an executive digital profile.',
        'cta_text_ar': 'تحديث ملفي المهني', 'cta_text_en': 'Optimize My CV', 'cta_link': '/candidate/profile', 'display_order': 2,
    },
    {
        'page_key': 'jobs', 'section_key': 'direct_connect', 'target_group': 'job_seekers',
        'icon_name': 'Briefcase', 'badge_ar': 'شفافية وتواصل مباشر', 'badge_en': 'Transparent Pipeline',
        'title_ar': 'متابعة لحظية للطلبات ومقابلات فيديو مباشرة',
        'title_en': 'Live Application Status & In-Platform Interviews',
        'body_ar': 'تابع مرحلة طلبك أولاً بأول وتواصل مع مسؤولي التوظيف مباشرة مع إشعارات فورية لكل مقابلة.',
        'body_en': 'Track every stage transparently, message recruiters directly, and join scheduled video rooms smoothly.',
        'cta_text_ar': 'بوابة الباحث عن عمل', 'cta_text_en': 'Candidate Hub', 'cta_link': '/candidate/dashboard', 'display_order': 3,
    },
    # Home strategic triad icons (Universities, Job Seekers, Companies)
    {
        'page_key': 'home', 'section_key': 'triad_universities', 'target_group': 'universities',
        'icon_name': 'GraduationCap', 'badge_ar': 'المؤسسات التعليمية', 'badge_en': 'Educational Institutions',
        'title_ar': 'الجامعات والكليات وبرامج التدريب التعاوني',
        'title_en': 'Universities, Co-op & Academic Excellence',
        'body_ar': 'أيقونات ومسارات مخصصة لجذب الطلاب والخريجين وربط الأقسام الأكاديمية باحتياجات سوق العمل الفعلية.',
        'body_en': 'Dedicated academic pathways connecting graduates, co-op cohorts, and research initiatives to top employers.',
        'cta_text_ar': 'بوابة الجامعات', 'cta_text_en': 'Explore Universities', 'cta_link': '/universities', 'display_order': 1,
    },
    {
        'page_key': 'home', 'section_key': 'triad_job_seekers', 'target_group': 'job_seekers',
        'icon_name': 'Briefcase', 'badge_ar': 'الباحثون عن عمل', 'badge_en': 'Job Seekers',
        'title_ar': 'صناعة المسار المهني واقتناص الفرص الذكية',
        'title_en': 'Career Intelligence, ATS & High-Fit Jobs',
        'body_ar': 'سيرة ذاتية ذكية، تقييم القيمة السوقية، ومقابلات ومحادثات فورية تدعم طموحك المهني بثقة.',
        'body_en': 'Smart ATS analysis, transparent salary valuation, and direct interviews built to accelerate your career.',
        'cta_text_ar': 'تصفح الوظائف', 'cta_text_en': 'Browse Jobs', 'cta_link': '/jobs', 'display_order': 2,
    },
    {
        'page_key': 'home', 'section_key': 'triad_companies', 'target_group': 'companies',
        'icon_name': 'Building2', 'badge_ar': 'الشركات وقطاعات الأعمال', 'badge_en': 'Companies & Employers',
        'title_ar': 'استقطاب الكفاءات الموثوقة بأعلى كفاءة',
        'title_en': 'Verified Hiring, Teams & Executive ATS',
        'body_ar': 'منصة متكاملة لإدارة الوظائف، المقابلات الموحدة، وتوظيف الكفاءات والفرق التخصصية بسرعة وموثوقية.',
        'body_en': 'End-to-end talent acquisition with AI screening, on-site interviews, and verified employer branding.',
        'cta_text_ar': 'تصفح الشركات', 'cta_text_en': 'Explore Companies', 'cta_link': '/companies', 'display_order': 3,
    },
]


def seed_default_site_blocks():
    """Populate default target-group & CMS page blocks if site_page_blocks is empty."""
    try:
        if SitePageBlock.query.count() == 0:
            for item in DEFAULT_SITE_BLOCKS:
                db.session.add(SitePageBlock(**item, updated_by='system_seed'))
            db.session.commit()
    except Exception:
        db.session.rollback()


class SiteContentProposal(db.Model):
    """
    Stores Maker-Checker content edit proposals (Before/After diff) submitted
    from Live Site Preview / Marketing Content Editor before or upon publishing.
    """
    __tablename__ = 'site_content_proposals'

    id = db.Column(db.Integer, primary_key=True)
    page_key = db.Column(db.String(60), nullable=False, index=True)
    section_key = db.Column(db.String(80), nullable=False)
    target_group = db.Column(db.String(60), nullable=False, default='all')
    block_id = db.Column(db.Integer, nullable=True)
    proposal_type = db.Column(db.String(40), nullable=False, default='edit_copy')
    title = db.Column(db.String(255), nullable=False)
    old_text_ar = db.Column(db.Text, nullable=True)
    new_text_ar = db.Column(db.Text, nullable=False)
    old_text_en = db.Column(db.Text, nullable=True)
    new_text_en = db.Column(db.Text, nullable=True)
    cta_text_ar = db.Column(db.String(120), nullable=True)
    cta_link = db.Column(db.String(255), nullable=True)
    reason = db.Column(db.Text, nullable=True)
    proposed_by = db.Column(db.String(120), nullable=True)
    department = db.Column(db.String(120), nullable=True)
    status = db.Column(db.String(30), nullable=False, default='pending')  # pending, approved, rejected
    reviewed_by = db.Column(db.String(120), nullable=True)
    review_note = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'code': f"CMS-{self.created_at.strftime('%Y') if self.created_at else '2026'}-{self.id:04d}",
            'page_key': self.page_key,
            'section_key': self.section_key,
            'target_group': self.target_group,
            'block_id': self.block_id,
            'proposal_type': self.proposal_type,
            'title': self.title,
            'old_text_ar': self.old_text_ar or '',
            'new_text_ar': self.new_text_ar or '',
            'old_text_en': self.old_text_en or '',
            'new_text_en': self.new_text_en or '',
            'cta_text_ar': self.cta_text_ar or '',
            'cta_link': self.cta_link or '',
            'reason': self.reason or '',
            'proposed_by': self.proposed_by or 'Marketing Team',
            'department': self.department or 'التسويق والمحتوى',
            'status': self.status,
            'reviewed_by': self.reviewed_by or '',
            'review_note': self.review_note or '',
            'created_at': self.created_at.strftime('%Y-%m-%d %H:%M') if self.created_at else '',
        }


def ensure_cms_proposal_table():
    """Ensure site_content_proposals table exists safely in existing SQLite DBs."""
    try:
        SiteContentProposal.__table__.create(db.engine, checkfirst=True)
    except Exception:
        pass
