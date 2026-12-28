# ==============================================================================
# services/interview.py
# Standardized Personal Interview System Model for FAEDA Ecosystem
# Unifies Candidate, Company, University Co-op, and Digital Incubator Pitch Sessions
# ==============================================================================
from datetime import datetime
from app import db


class Interview(db.Model):
    """
    Standardized Interview Model.
    Supports:
    - job_technical: Corporate technical assessment interview
    - job_hr: Initial or behavioral HR screening
    - coop_evaluation: University advisor & field supervisor coop assessment
    - incubator_pitch: Faeda Digital Incubator startup venture pitch session
    """
    __tablename__ = 'interviews'

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    interview_type = db.Column(db.String(50), nullable=False, default='job_technical')
    # Types: 'job_technical', 'job_hr', 'coop_evaluation', 'incubator_pitch'

    # Participant Foreign Keys
    candidate_id = db.Column(db.Integer, db.ForeignKey('customers.id'), nullable=True)
    company_id = db.Column(db.Integer, db.ForeignKey('company.id'), nullable=True)
    university_id = db.Column(db.Integer, db.ForeignKey('universities.id'), nullable=True)
    job_id = db.Column(db.Integer, db.ForeignKey('jobs.id'), nullable=True)

    # Schedule & Location
    scheduled_at = db.Column(db.DateTime, nullable=False)
    duration_minutes = db.Column(db.Integer, default=45)
    meeting_link = db.Column(db.String(500), nullable=True)
    meeting_type = db.Column(db.String(50), default='virtual')  # 'virtual', 'in_person'
    location = db.Column(db.String(255), nullable=True)

    # Interviewer Info
    interviewer_name = db.Column(db.String(150), nullable=True)
    interviewer_title = db.Column(db.String(150), nullable=True)

    # Status & Workflow
    status = db.Column(db.String(50), default='scheduled')
    # Statuses: 'scheduled', 'in_progress', 'completed', 'rescheduled', 'cancelled'
    stage = db.Column(db.String(50), default='first_round')
    # Stages: 'first_round', 'technical_assessment', 'final_executive', 'coop_midterm', 'coop_final', 'seed_pitch'

    # Evaluation & Feedback
    rating = db.Column(db.Integer, nullable=True)  # 1 to 5 scale
    feedback_notes = db.Column(db.Text, nullable=True)
    candidate_notes = db.Column(db.Text, nullable=True)

    # Timestamps
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    candidate = db.relationship('Customers', backref=db.backref('interviews', lazy='dynamic'))
    company = db.relationship('Company', backref=db.backref('interviews', lazy='dynamic'))
    university = db.relationship('University', backref=db.backref('interviews', lazy='dynamic'))
    job = db.relationship('Jobs', backref=db.backref('interviews', lazy='dynamic'))

    def to_dict(self):
        type_labels = {
            'job_technical': {'ar': 'مقابلة تقنية تخصصية', 'en': 'Technical Assessment Interview'},
            'job_hr': {'ar': 'مقابلة الموارد البشرية والتقييم الأولي', 'en': 'HR Screening & Cultural Fit'},
            'coop_evaluation': {'ar': 'مقابلة تقييم التدريب التعاوني الجامعي', 'en': 'Cooperative Training Supervision Interview'},
            'incubator_pitch': {'ar': 'جلسة عرض وعرض استثماري لحاضنة الأعمال', 'en': 'Faeda Digital Incubator Pitch Session'},
        }

        status_labels = {
            'scheduled': {'ar': 'مجدولة رسمياً', 'en': 'Scheduled'},
            'in_progress': {'ar': 'جارية الآن', 'en': 'In Progress'},
            'completed': {'ar': 'مكتملة ومقيّمة', 'en': 'Completed'},
            'rescheduled': {'ar': 'مؤجلة لموعد بديل', 'en': 'Rescheduled'},
            'cancelled': {'ar': 'ملغاة', 'en': 'Cancelled'},
        }

        # Resolve party names gracefully
        c_name = getattr(self.candidate, 'fullname', getattr(self.candidate, 'name', "مرشح مسجل")) if self.candidate else "مرشح مسجل"
        c_email = getattr(self.candidate, 'email', '') if self.candidate else ""
        c_phone = getattr(self.candidate, 'mobile', getattr(self.candidate, 'phone', '')) if self.candidate else ""
        
        comp_name = "منشأة معتمدة"
        if self.company:
            comp_name = getattr(self.company, 'company_arabic_name', None) or getattr(self.company, 'company_english_name', None) or getattr(self.company, 'name', "منشأة معتمدة")
            
        job_title = self.job.title if self.job else None
        uni_name = self.university.name_ar if self.university else None

        interviewer_display = self.interviewer_name or comp_name or "لجنة التقييم"

        normalized_meeting_link = self.meeting_link
        if self.meeting_type != 'in_person':
            raw_link = (self.meeting_link or '').strip()
            if not raw_link or 'meet.google.com' in raw_link or 'zoom.us' in raw_link or 'video-interview' in raw_link:
                code_part = f"fae-{self.id}"
                if '/' in raw_link and 'room=' not in raw_link:
                    tail = raw_link.rstrip('/').split('/')[-1]
                    if tail and not tail.startswith('http'):
                        code_part = tail
                elif 'room=' in raw_link:
                    code_part = raw_link.split('room=')[-1].split('&')[0] or code_part
                normalized_meeting_link = f"/meeting/{code_part}"

        is_past_due = bool(
            self.status == 'scheduled'
            and self.scheduled_at
            and self.scheduled_at < datetime.utcnow()
        )
        effective_status = 'past_due' if is_past_due else self.status
        resolved_label = (
            {'ar': 'انتهى موعدها · بانتظار التقييم', 'en': 'Past Due · Pending Review'}
            if is_past_due
            else status_labels.get(self.status, {'ar': 'مجدولة', 'en': 'Scheduled'})
        )

        return {
            'id': self.id,
            'title': self.title,
            'interview_type': self.interview_type,
            'interview_type_label': type_labels.get(self.interview_type, {'ar': 'مقابلة شخصية', 'en': 'Personal Interview'}),
            'candidate_id': self.candidate_id,
            'candidate_name': c_name,
            'candidate_email': c_email,
            'candidate_phone': c_phone,
            'company_id': self.company_id,
            'company_name': comp_name,
            'university_id': self.university_id,
            'university_name': uni_name,
            'job_id': self.job_id,
            'job_title': job_title,
            'scheduled_at': self.scheduled_at.isoformat() if self.scheduled_at else None,
            'scheduled_date_str': self.scheduled_at.strftime('%Y-%m-%d') if self.scheduled_at else '',
            'scheduled_time_str': self.scheduled_at.strftime('%I:%M %p') if self.scheduled_at else '',
            'duration_minutes': self.duration_minutes,
            'meeting_link': normalized_meeting_link,
            'meeting_type': self.meeting_type,
            'location': self.location,
            'interviewer_name': interviewer_display,
            'interviewer_title': self.interviewer_title or "مسؤول التوظيف والتقييم المهني",
            'status': self.status,
            'effective_status': effective_status,
            'is_past_due': is_past_due,
            'status_label': resolved_label,
            'stage': self.stage,
            'rating': self.rating,
            'feedback_notes': self.feedback_notes,
            'candidate_notes': self.candidate_notes,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
        }


class MeetingMessage(db.Model):
    """Live in-room chat & shared meeting notes for independent on-site meetings (/meeting/:roomCode)."""
    __tablename__ = 'meeting_messages'

    id = db.Column(db.Integer, primary_key=True)
    room_code = db.Column(db.String(120), index=True, nullable=False)
    sender_name = db.Column(db.String(120), nullable=False, default='Participant')
    sender_role = db.Column(db.String(50), nullable=False, default='participant')
    message_type = db.Column(db.String(30), nullable=False, default='chat')  # 'chat' | 'note'
    message = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'room_code': self.room_code,
            'sender_name': self.sender_name,
            'sender_role': self.sender_role,
            'message_type': self.message_type,
            'message': self.message,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }


class MeetingSignal(db.Model):
    """WebRTC P2P signaling relay & active peer presence for on-site 2-way video rooms."""
    __tablename__ = 'meeting_signals'

    id = db.Column(db.Integer, primary_key=True)
    room_code = db.Column(db.String(120), index=True, nullable=False)
    peer_id = db.Column(db.String(80), index=True, nullable=False)
    target_peer_id = db.Column(db.String(80), nullable=True)
    sender_name = db.Column(db.String(120), nullable=True)
    sender_role = db.Column(db.String(50), nullable=True)
    signal_type = db.Column(db.String(30), nullable=False)  # join, heartbeat, offer, answer, ice, leave
    payload = db.Column(db.Text, nullable=True)  # JSON SDP / ICE candidate
    created_at = db.Column(db.DateTime, default=datetime.utcnow, index=True)

    def to_dict(self):
        return {
            'id': self.id,
            'room_code': self.room_code,
            'peer_id': self.peer_id,
            'target_peer_id': self.target_peer_id,
            'sender_name': self.sender_name or 'Participant',
            'sender_role': self.sender_role or 'participant',
            'signal_type': self.signal_type,
            'payload': self.payload,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }
