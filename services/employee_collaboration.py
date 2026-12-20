# ==============================================================================
# services/employee_collaboration.py
# Models for Scientific Research Desk & Internal Employee Task Sharing
# ==============================================================================

from datetime import datetime
import json
from app import db


class Department(db.Model):
    """
    Company/Admin departments (e.g., Accounting, Marketing, Human Resources)
    with task-focused presets and zero job title clutter.
    """
    __tablename__ = 'departments'

    id = db.Column(db.Integer, primary_key=True)
    slug = db.Column(db.String(80), unique=True, nullable=False)
    name_en = db.Column(db.String(120), nullable=False)
    name_ar = db.Column(db.String(120), nullable=False)
    preset_tasks = db.Column(db.Text, nullable=True)  # JSON list of task labels
    sort_order = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def get_presets(self):
        if not self.preset_tasks:
            return []
        try:
            data = json.loads(self.preset_tasks)
            return data if isinstance(data, list) else []
        except Exception:
            return [t.strip() for t in self.preset_tasks.split(',') if t.strip()]

    def to_dict(self):
        return {
            "id": self.id,
            "slug": self.slug,
            "nameEn": self.name_en,
            "nameAr": self.name_ar,
            "presetTasks": self.get_presets(),
            "sortOrder": self.sort_order or 0,
            "createdAt": self.created_at.isoformat() if self.created_at else None,
        }


class ScientificResearch(db.Model):
    """
    Scientific research papers, academic studies, whitepapers, and R&D publications
    authored by employees, researchers, and university academic partners.
    """
    __tablename__ = 'scientific_researches'

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(255), nullable=False)
    abstract = db.Column(db.Text, nullable=False)
    field = db.Column(db.String(100), nullable=False)  # e.g., "الذكاء الاصطناعي", "هندسة السحابة", "التقنية المالية"
    author_name = db.Column(db.String(120), nullable=False)
    author_role = db.Column(db.String(120), nullable=True)
    affiliation = db.Column(db.String(150), nullable=True)  # e.g., "فريق البحث والتطوير - فائدة", "جامعة الملك سعود"
    author_avatar = db.Column(db.String(255), nullable=True)
    publication_date = db.Column(db.DateTime, default=datetime.utcnow)
    doi_or_url = db.Column(db.String(255), nullable=True)
    pdf_url = db.Column(db.String(255), nullable=True)
    status = db.Column(db.String(50), default='published')  # 'published', 'under_review', 'draft'
    citations_count = db.Column(db.Integer, default=0)
    downloads_count = db.Column(db.Integer, default=0)
    keywords = db.Column(db.String(255), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "title": self.title,
            "abstract": self.abstract,
            "field": self.field,
            "authorName": self.author_name,
            "authorRole": self.author_role or "",
            "affiliation": self.affiliation or "",
            "authorAvatar": self.author_avatar or "",
            "publicationDate": self.publication_date.isoformat() if self.publication_date else None,
            "doiOrUrl": self.doi_or_url or "",
            "pdfUrl": self.pdf_url or "",
            "status": self.status,
            "citationsCount": self.citations_count or 0,
            "downloadsCount": self.downloads_count or 0,
            "keywords": [k.strip() for k in self.keywords.split(',')] if self.keywords else [],
            "createdAt": self.created_at.isoformat() if self.created_at else None
        }


class EmployeeTask(db.Model):
    """
    Internal task sharing, assignment, and Kanban tracking across departments
    (e.g., Creative Team, Cloud Engineering, Marketing, R&D).
    """
    __tablename__ = 'employee_tasks'

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(255), nullable=False)
    description = db.Column(db.Text, nullable=True)
    status = db.Column(db.String(50), default='todo')  # 'todo', 'in_progress', 'review', 'completed'
    priority = db.Column(db.String(50), default='normal')  # 'urgent', 'high', 'normal', 'low'
    assigned_to_name = db.Column(db.String(120), nullable=False)  # e.g., "زيد التميمي"
    assigned_to_role = db.Column(db.String(120), nullable=True)  # e.g., "مصمم واجهات المستخدم UI Designer"
    assigned_to_avatar = db.Column(db.String(255), nullable=True)
    department = db.Column(db.String(100), nullable=False)  # e.g., "الفريق الإبداعي", "هندسة المنصة", "أبحاث الذكاء الاصطناعي"
    due_date = db.Column(db.DateTime, nullable=True)
    created_by_name = db.Column(db.String(120), default="الإدارة")
    tags = db.Column(db.String(255), nullable=True)
    completion_percentage = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "title": self.title,
            "description": self.description or "",
            "status": self.status,
            "priority": self.priority,
            "assignedToName": self.assigned_to_name,
            "assignedToRole": "",  # Job titles intentionally omitted; task-focused view only
            "assignedToAvatar": self.assigned_to_avatar or "",
            "department": self.department,
            "dueDate": self.due_date.isoformat() if self.due_date else None,
            "createdByName": self.created_by_name or "الإدارة",
            "tags": [t.strip() for t in self.tags.split(',')] if self.tags else [],
            "completionPercentage": self.completion_percentage or 0,
            "createdAt": self.created_at.isoformat() if self.created_at else None,
            "updatedAt": self.updated_at.isoformat() if self.updated_at else None
        }
