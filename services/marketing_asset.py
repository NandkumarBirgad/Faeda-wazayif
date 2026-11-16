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
