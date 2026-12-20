"""
services/mail_box.py — Persistent Official & Internal Mail Store for Faeda Admin / Portals.
Supports Gmail-like folders (inbox, sent, drafts, archived, trash),
threaded conversations (thread_id), stars, labels, CC/BCC, and attachments.
"""
from datetime import datetime, timedelta
from app import db


class OfficialMail(db.Model):
    __tablename__ = "official_mails"

    id = db.Column(db.Integer, primary_key=True)
    thread_id = db.Column(db.String(80), nullable=False, index=True)
    owner_scope = db.Column(db.String(40), nullable=False, default="admin")

    folder = db.Column(db.String(20), nullable=False, default="inbox", index=True)
    category = db.Column(db.String(30), nullable=False, default="internal", index=True)

    sender_name = db.Column(db.String(160), nullable=False)
    sender_email = db.Column(db.String(160), nullable=False)
    recipient_name = db.Column(db.String(160), nullable=False)
    recipient_email = db.Column(db.String(255), nullable=False)
    cc_emails = db.Column(db.Text, nullable=True, default="")
    bcc_emails = db.Column(db.Text, nullable=True, default="")

    subject = db.Column(db.String(255), nullable=False)
    body = db.Column(db.Text, nullable=False)

    attachment_name = db.Column(db.String(255), nullable=True)
    attachment_size = db.Column(db.String(50), nullable=True)
    attachment_data = db.Column(db.Text, nullable=True)

    labels = db.Column(db.String(255), nullable=True, default="")
    is_read = db.Column(db.Boolean, nullable=False, default=False)
    is_starred = db.Column(db.Boolean, nullable=False, default=False)
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "thread_id": self.thread_id,
            "owner_scope": self.owner_scope,
            "folder": self.folder,
            "category": self.category,
            "sender_name": self.sender_name,
            "sender_email": self.sender_email,
            "recipient_name": self.recipient_name,
            "recipient_email": self.recipient_email,
            "cc_emails": self.cc_emails or "",
            "bcc_emails": self.bcc_emails or "",
            "subject": self.subject,
            "body": self.body,
            "attachment_name": self.attachment_name,
            "attachment_size": self.attachment_size,
            "attachment_data": self.attachment_data,
            "labels": [x.strip() for x in (self.labels or "").split(",") if x.strip()],
            "is_read": bool(self.is_read),
            "is_starred": bool(self.is_starred),
            "created_at": self.created_at.isoformat() if self.created_at else datetime.utcnow().isoformat(),
        }


def seed_default_official_mails():
    """Populate realistic starter emails if official_mails table is empty."""
    try:
        if OfficialMail.query.count() > 0:
            return
    except Exception:
        return

    now = datetime.utcnow()
    starter_rows = [
        OfficialMail(
            thread_id="thr-permissions-01",
            owner_scope="admin",
            folder="inbox",
            category="internal",
            sender_name="قسم التسويق",
            sender_email="marketing@faeda.jobs",
            recipient_name="إدارة المنصة",
            recipient_email="admin@faeda.jobs",
            cc_emails="it@faeda.jobs",
            subject="طلب صلاحية لإدارة صفحات الموقع",
            body=(
                "السلام عليكم،\n\n"
                "نرجو منح فريق التسويق صلاحية تعديل صفحات الموقع الإلكتروني حتى يتمكن من تحديث المحتوى والتصميم، "
                "مع إبقاء صفحات الأقسام الأخرى للقراءة فقط.\n\n"
                "مع التحية،\nفريق التسويق والتصميم"
            ),
            attachment_name="قائمة_الصفحات_المطلوبة.pdf",
            attachment_size="420 KB",
            labels="داخلي,صلاحيات",
            is_read=False,
            is_starred=True,
            created_at=now - timedelta(minutes=18),
        ),
        OfficialMail(
            thread_id="thr-permissions-01",
            owner_scope="admin",
            folder="sent",
            category="internal",
            sender_name="إدارة المنصة",
            sender_email="ali@faeda.com",
            recipient_name="قسم التسويق",
            recipient_email="marketing@faeda.jobs",
            cc_emails="it@faeda.jobs",
            subject="رد: طلب صلاحية لإدارة صفحات الموقع",
            body="تمت مراجعة الطلب وجاري اعتماد صلاحية تعديل الصفحات التسويقية عبر لوحة تقنية المعلومات اليوم.",
            labels="داخلي",
            is_read=True,
            is_starred=False,
            created_at=now - timedelta(minutes=8),
        ),
        OfficialMail(
            thread_id="thr-kfu-02",
            owner_scope="admin",
            folder="inbox",
            category="universities",
            sender_name="جامعة الملك فيصل — مركز الخريجين",
            sender_email="careers@kfu.edu.sa",
            recipient_name="إدارة المنصة",
            recipient_email="admin@faeda.jobs",
            subject="استفسار عن خدمات الحاضنة والتدريب التعاوني",
            body=(
                "مرحباً بفريق وظائف فائدة،\n\n"
                "نرغب في جدولة عرض تعريفي لربط 120 طالباً متدرباً ببرنامج التدريب التعاوني "
                "ومتابعة تقارير المشرفين الأكاديميين للفصل القادم عبر المنصة."
            ),
            attachment_name="خطة_التعاون_الأكاديمي_2026.pdf",
            attachment_size="1.2 MB",
            labels="الجامعات,شراكة",
            is_read=False,
            is_starred=True,
            created_at=now - timedelta(hours=2),
        ),
        OfficialMail(
            thread_id="thr-finance-03",
            owner_scope="admin",
            folder="inbox",
            category="internal",
            sender_name="المالية والمحاسبة",
            sender_email="finance@faeda.jobs",
            recipient_name="إدارة المنصة",
            recipient_email="admin@faeda.jobs",
            subject="اعتماد قيد رواتب الموظفين لشهر ديسمبر",
            body="يرجى مراجعة مسير الرواتب المرفق والموافقة على الترحيل البنكي لقيد رقم ق-1003 قبل نهاية الأسبوع.",
            attachment_name="مسير_الرواتب_ديسمبر.pdf",
            attachment_size="680 KB",
            labels="داخلي,المالية",
            is_read=False,
            is_starred=False,
            created_at=now - timedelta(days=1),
        ),
        OfficialMail(
            thread_id="thr-aramco-04",
            owner_scope="admin",
            folder="inbox",
            category="companies",
            sender_name="أرامكو الرقمية — إدارة التوظيف",
            sender_email="hr@aramco-digital.sa",
            recipient_name="قسم الشراكات والشركات",
            recipient_email="admin@faeda.jobs",
            subject="طلب عرض تعاون لاستقطاب فريق تطوير متكامل",
            body="نبحث عن فريق متكامل لبناء بوابة داخلية خلال 3 أشهر ونرغب في عرض باقات الفرق المعتمدة مع مقابلات اللجنة المباشرة.",
            labels="الشركات,عملاء",
            is_read=True,
            is_starred=False,
            created_at=now - timedelta(days=1, hours=4),
        ),
        OfficialMail(
            thread_id="thr-draft-05",
            owner_scope="admin",
            folder="drafts",
            category="internal",
            sender_name="إدارة المنصة",
            sender_email="ali@faeda.com",
            recipient_name="قسم الموارد البشرية",
            recipient_email="hr@faeda.jobs",
            subject="فتح وظيفة مصمم تجربة مستخدم",
            body="مسودة إعلان التوظيف والميزانية المقترحة للمقابلات الأسبوعية عبر غرفة المقابلات الداخلية في فائدة.",
            labels="داخلي,الموارد البشرية",
            is_read=True,
            is_starred=False,
            created_at=now - timedelta(days=2),
        ),
    ]
    db.session.add_all(starter_rows)
    db.session.commit()

