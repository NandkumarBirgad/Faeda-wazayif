# ==============================================================================
# الوظيفة الأساسية للملف: نموذج قاعدة البيانات (Model) للفرق والمجموعات.
# الروابط أو الميزات: إدارة إنشاء الفرق وأعضائها.
# المتطلبات الخاصة: يعتمد على SQLAlchemy وارتباطات الأعضاء (relationship).
# ==============================================================================
####### data for teams.py#####
from sqlalchemy import and_

from services.customer import customer_jobs
from app import db
from datetime import datetime
from sqlalchemy.orm import relationship

# services/customer.py


# Define the association table for the many-to-many relationship
team_members_association = db.Table('team_members',
    db.Column('team_id', db.Integer, db.ForeignKey('teams.id'), primary_key=True),
    db.Column('member_id', db.String(120), db.ForeignKey('customers.user_id'), primary_key=True),
    db.Column('status', db.String(50), nullable=False, default='مدعو'),  # Status column added
    db.Column('general_program', db.String(50), nullable=True),  
    db.Column('semi_special_program', db.String(50), nullable=True),  
    db.Column('special_program', db.String(50), nullable=True),  
    db.Column('date_of_addition',db.DateTime, default=datetime.utcnow)
)

team_members = team_members_association

# Define the Teams class

class Teams(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    admin_id =  db.Column(db.String(120), nullable=False)
    team_name = db.Column(db.String(255), nullable=False)
    about = db.Column(db.Text, nullable=True)
    achievements = db.Column(db.Text, nullable=True)
    general_program = db.Column(db.String(255), nullable=True)
    special_program = db.Column(db.String(255), nullable=True)
    semi_special_program = db.Column(db.String(255), nullable=True)
    img = db.Column(db.String(255), nullable=True)
    creation_date = db.Column(db.DateTime, default=datetime.utcnow)
    members = relationship("Customers", secondary=team_members_association, backref="teams")
    jobs = db.relationship("Jobs", secondary="customer_jobs", back_populates="teams", overlaps="customers,jobs")
    
    @property
    def name(self):
        return self.team_name

    @name.setter
    def name(self, val):
        self.team_name = val

    @property
    def team_img(self):
        return self.img

    @property
    def specialization(self):
        return self.special_program or self.general_program

    def __init__(self, **kwargs):
        if 'name' in kwargs and 'team_name' not in kwargs:
            kwargs['team_name'] = kwargs.pop('name')
        if 'specialization' in kwargs and 'special_program' not in kwargs:
            kwargs['special_program'] = kwargs.pop('specialization')
        if 'leader_id' in kwargs and 'admin_id' not in kwargs:
            kwargs['admin_id'] = str(kwargs.pop('leader_id'))
        super(Teams, self).__init__(**kwargs)
    
    
    @classmethod
    def get_teams_for_admin(cls, admin_id):
        query = cls.query.filter_by(admin_id=admin_id).all()
        return query

    @classmethod
    def get_admin_id_by_id(cls, id):
        query = cls.query.filter_by(id=id).first()
        admin_id = query.admin_id
        return admin_id


    @classmethod
    def get_job_status_by_team_id(cls, id, job_id):
        query = db.session.query(customer_jobs.c.status).filter(
            and_(customer_jobs.c.team_id == id, customer_jobs.c.job_id == job_id)
        ).first()
        if query:
            return query[0]
        return None
    
    @classmethod
    def get_job_note_by_team_id(cls, id, job_id):
        query = db.session.query(customer_jobs.c.note).filter(
            and_(customer_jobs.c.team_id == id, customer_jobs.c.job_id == job_id)
        ).first()
        if query:
            return query[0]
        return None
    
    
    @classmethod
    def get_job_application_time_by_team_id(cls, id, job_id):
        query = db.session.query(customer_jobs.c.timestamp).filter(
            and_(customer_jobs.c.team_id == id, customer_jobs.c.job_id == job_id)
        ).first()
        if query:
            return query[0]
        return None
    
    @classmethod
    def get_member_ids_by_team_id(cls, team_id):
        query = db.session.query(team_members_association.c.member_id).filter_by(team_id=team_id, status = 'منضم').all()
        member_ids = [result[0] for result in query]
        return member_ids


class TeamInvitation(db.Model):
    __tablename__ = 'team_invitations'
    id = db.Column(db.Integer, primary_key=True)
    team_id = db.Column(db.Integer, db.ForeignKey('teams.id', ondelete='CASCADE'), nullable=False)
    candidate_id = db.Column(db.Integer, db.ForeignKey('customers.id', ondelete='CASCADE'), nullable=False)
    invited_by_id = db.Column(db.Integer, db.ForeignKey('customers.id', ondelete='CASCADE'), nullable=False)
    status = db.Column(db.String(20), default='pending')  # 'pending', 'accepted', 'rejected', 'cancelled'
    message = db.Column(db.String(255), nullable=True)
    role = db.Column(db.String(100), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    responded_at = db.Column(db.DateTime, nullable=True)

    team = db.relationship('Teams', backref=db.backref('invitations', lazy=True, cascade='all, delete-orphan'))
    candidate = db.relationship('Customers', foreign_keys=[candidate_id], backref=db.backref('received_team_invitations', lazy=True))
    invited_by = db.relationship('Customers', foreign_keys=[invited_by_id], backref=db.backref('sent_team_invitations', lazy=True))


class TeamOrgNode(db.Model):
    """Hierarchical organizational tree node for Teams (CEO/Lead -> Branch -> Sub-roles with tasks & credentials)."""
    __tablename__ = 'team_org_nodes'

    id = db.Column(db.Integer, primary_key=True)
    team_id = db.Column(db.Integer, db.ForeignKey('teams.id', ondelete='CASCADE'), nullable=False, index=True)
    parent_id = db.Column(db.Integer, db.ForeignKey('team_org_nodes.id', ondelete='SET NULL'), nullable=True, index=True)
    member_user_id = db.Column(db.String(120), nullable=True)
    member_name = db.Column(db.String(160), nullable=True)
    avatar_url = db.Column(db.String(500), nullable=True)
    position_title = db.Column(db.String(180), nullable=False)
    department_branch = db.Column(db.String(120), nullable=True)
    tasks_json = db.Column(db.Text, nullable=True)  # JSON array of task bullet items
    education = db.Column(db.Text, nullable=True)
    experience = db.Column(db.Text, nullable=True)
    sort_order = db.Column(db.Integer, default=0)
    is_root = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    team = db.relationship('Teams', backref=db.backref('org_nodes', lazy=True, cascade='all, delete-orphan'))

    def get_tasks(self):
        import json
        if not self.tasks_json:
            return []
        try:
            parsed = json.loads(self.tasks_json)
            return [str(x).strip() for x in parsed if str(x).strip()] if isinstance(parsed, list) else []
        except Exception:
            return [line.strip() for line in str(self.tasks_json).splitlines() if line.strip()]

    def to_dict(self):
        return {
            "id": self.id,
            "teamId": self.team_id,
            "parentId": self.parent_id,
            "memberUserId": self.member_user_id,
            "memberName": self.member_name,
            "avatarUrl": self.avatar_url,
            "positionTitle": self.position_title,
            "departmentBranch": self.department_branch or "",
            "tasks": self.get_tasks(),
            "education": self.education or "",
            "experience": self.experience or "",
            "sortOrder": self.sort_order or 0,
            "isRoot": bool(self.is_root),
            "isOpenSeat": not bool(self.member_user_id or (self.member_name and self.member_name.strip())),
        }


def _extract_customer_credentials(cust):
    """Extract formatted education and practical experience strings from a Customers record."""
    if not cust:
        return "", ""
    edu_parts = []
    if getattr(cust, 'academic_certificates', None):
        edu_parts.append(str(cust.academic_certificates).strip())
    if getattr(cust, 'preferred_field_of_work', None):
        edu_parts.append(str(cust.preferred_field_of_work).strip())
    edu = " • ".join([p for p in edu_parts if p]) or "بكالوريوس تخصصي / مؤهل مهني معتمد"

    exp_parts = []
    if getattr(cust, 'years_of_skills', None):
        exp_parts.append(str(cust.years_of_skills).strip())
    if getattr(cust, 'about', None):
        about_s = str(cust.about).strip()
        exp_parts.append(about_s[:110] + ("..." if len(about_s) > 110 else ""))
    exp = " — ".join([p for p in exp_parts if p]) or "خبرة عملية في تطوير المشاريع التقنية"
    return edu, exp


def ensure_team_org_nodes(team):
    """Ensure a team has at least a root Founder node and synced member nodes in team_org_nodes."""
    import json
    from services.customer import Customers

    existing = TeamOrgNode.query.filter_by(team_id=team.id).order_by(
        TeamOrgNode.is_root.desc(), TeamOrgNode.sort_order.asc(), TeamOrgNode.id.asc()
    ).all()
    if existing:
        # Refresh live member avatar/name if linked
        user_ids = [n.member_user_id for n in existing if n.member_user_id]
        if user_ids:
            custs = Customers.query.filter(
                db.or_(Customers.user_id.in_(user_ids), Customers.id.in_([int(u) for u in user_ids if str(u).isdigit()]))
            ).all()
            cmap = {}
            for c in custs:
                cmap[str(c.user_id)] = c
                cmap[str(c.id)] = c
            changed = False
            for node in existing:
                c = cmap.get(str(node.member_user_id))
                if c:
                    if c.fullname and node.member_name != c.fullname:
                        node.member_name = c.fullname
                        changed = True
                    img_url = f"/download_image/{c.img}" if c.img else None
                    if img_url and node.avatar_url != img_url:
                        node.avatar_url = img_url
                        changed = True
            if changed:
                db.session.commit()
        return existing

    # Bootstrap initial tree from Founder + joined members
    founder = None
    if team.admin_id:
        founder = Customers.query.filter(
            db.or_(
                Customers.user_id == str(team.admin_id),
                Customers.id == (int(team.admin_id) if str(team.admin_id).isdigit() else -1),
            )
        ).first()

    f_edu, f_exp = _extract_customer_credentials(founder)
    root_node = TeamOrgNode(
        team_id=team.id,
        parent_id=None,
        member_user_id=str(founder.user_id) if founder else str(team.admin_id or ""),
        member_name=founder.fullname if founder else "قائد ومؤسس الفريق",
        avatar_url=f"/download_image/{founder.img}" if (founder and founder.img) else None,
        position_title="Founder & Executive Lead • مؤسس وقائد الفريق",
        department_branch="Executive Leadership • القيادة العليا",
        tasks_json=json.dumps([
            "التخطيط الاستراتيجي وإدارة رؤية الفريق",
            "توزيع المهام والإشراف على جودة التنفيذ",
            "التواصل مع الشركات والمؤسسات والشركاء",
        ], ensure_ascii=False),
        education=f_edu,
        experience=f_exp,
        sort_order=0,
        is_root=True,
    )
    db.session.add(root_node)
    db.session.commit()

    # Add existing joined members directly under root if any
    member_rows = db.session.query(team_members_association).filter(
        team_members_association.c.team_id == team.id,
        team_members_association.c.status.in_(['منضم', 'عضو', 'قائد'])
    ).all()
    m_ids = [r.member_id for r in member_rows if str(r.member_id) not in [str(team.admin_id), str(founder.id if founder else '')]]
    if m_ids:
        custs = Customers.query.filter(Customers.user_id.in_(m_ids)).all()
        for idx, c in enumerate(custs, start=1):
            c_edu, c_exp = _extract_customer_credentials(c)
            child = TeamOrgNode(
                team_id=team.id,
                parent_id=root_node.id,
                member_user_id=str(c.user_id),
                member_name=c.fullname or "عضو متخصص",
                avatar_url=f"/download_image/{c.img}" if c.img else None,
                position_title=c.preferred_field_of_work or "أخصائي تطوير وتنفيذ",
                department_branch=c.preferred_field_of_work or "الفريق التنفيذي",
                tasks_json=json.dumps([
                    f"تنفيذ مهام {c.preferred_field_of_work or 'التخصص التقني'}",
                    "المساهمة في مشاريع الفريق والتوثيق",
                ], ensure_ascii=False),
                education=c_edu,
                experience=c_exp,
                sort_order=idx,
                is_root=False,
            )
            db.session.add(child)
        db.session.commit()

    return TeamOrgNode.query.filter_by(team_id=team.id).order_by(
        TeamOrgNode.is_root.desc(), TeamOrgNode.sort_order.asc(), TeamOrgNode.id.asc()
    ).all()


import re as _re

_LOREM_FAKER_RE = _re.compile(
    r"\b(?:lorem|ipsum|dolor|amet|consectetur|adipiscing|nobis|laudantium|aperiam|"
    r"quae|ipsa|rerum|modi|totam|porro|voluptat\w*|exercitation\w*|molesti\w*|"
    r"praesentium|dolorem\w*|aliquid|architecto|deserunt|provident|commodi|"
    r"accusamus|magnam|placeat|assumenda|distinctio|asperiores|facilis|reiciendis|"
    r"ratione|nesciunt|ullam|numquam|officiis|temporibus|explicabo|inventore|"
    r"veritatis|blanditiis|sapiente|repudiandae|dignissimos|consequuntur|corporis|"
    r"laboriosam|quibusdam)\b",
    _re.IGNORECASE,
)

DEFAULT_TEAM_ABOUT_AR = "فريق مهني متخصص في بناء المشاريع التقنية والحلول السحابية بالتعاون المباشر مع الشركات."
DEFAULT_TEAM_ACHIEVEMENTS_AR = "تسليم مشاريع تقنية متكاملة بجودة عالية والتزام كامل بمعايير الأداء."


def sanitize_team_copy(text, fallback=DEFAULT_TEAM_ABOUT_AR):
    """Replace seeded Latin Lorem/Faker boilerplate with clean Arabic copy."""
    if not text or not isinstance(text, str):
        return fallback
    cleaned = text.strip()
    if not cleaned:
        return fallback
    # Replace when 2+ pseudo-Latin Lorem tokens appear, or single unambiguous lorem token
    matches = _LOREM_FAKER_RE.findall(cleaned)
    if len(matches) >= 2 or (len(matches) == 1 and len(cleaned.split()) <= 18):
        return fallback
    return cleaned


