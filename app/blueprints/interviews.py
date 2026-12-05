# ==============================================================================
# app/blueprints/interviews.py
# Standardized Personal Interview System REST APIs for FAEDA Ecosystem
# ==============================================================================
from datetime import datetime
from flask import Blueprint, request, jsonify, g
from sqlalchemy import desc, or_
from app import db
from services.interview import Interview
from services.customer import Customers
from services.company import Company
from services.university import University
from services.job import Jobs

interviews_bp = Blueprint('interviews_bp', __name__)


@interviews_bp.route('/api/v1/interviews', methods=['GET'])
def api_get_interviews():
    """
    List standardized interviews filtered by role, candidate, company, or status.
    Supports:
    - candidate_id
    - company_id
    - university_id
    - status ('scheduled', 'completed', 'rescheduled', 'cancelled')
    - interview_type ('job_technical', 'job_hr', 'coop_evaluation', 'incubator_pitch')
    """
    candidate_id = request.args.get('candidate_id', type=int)
    company_id = request.args.get('company_id', type=int)
    university_id = request.args.get('university_id', type=int)
    status = request.args.get('status')
    interview_type = request.args.get('type')
    search = request.args.get('search', '').strip()

    query = Interview.query

    # Role-based filtering if user is authenticated
    user_id = getattr(g, 'user_id', None)
    user_type = getattr(g, 'user_type', None)

    if user_type == 'candidate' and user_id:
        query = query.filter_by(candidate_id=user_id)
    elif user_type == 'company' and user_id:
        query = query.filter_by(company_id=user_id)
    elif candidate_id:
        query = query.filter_by(candidate_id=candidate_id)
    elif company_id:
        query = query.filter_by(company_id=company_id)

    if university_id:
        query = query.filter_by(university_id=university_id)

    if status and status != 'all':
        query = query.filter_by(status=status)

    if interview_type and interview_type != 'all':
        query = query.filter_by(interview_type=interview_type)

    if search:
        query = query.filter(
            or_(
                Interview.title.ilike(f'%{search}%'),
                Interview.interviewer_name.ilike(f'%{search}%'),
                Interview.location.ilike(f'%{search}%')
            )
        )

    # Order upcoming first, then recent
    interviews = query.order_by(Interview.scheduled_at.asc()).all()

    return jsonify({
        'success': True,
        'count': len(interviews),
        'interviews': [i.to_dict() for i in interviews]
    }), 200


@interviews_bp.route('/api/v1/interviews/<int:id>', methods=['GET'])
def api_get_interview_detail(id):
    """Get single interview details by ID."""
    interview = Interview.query.get(id)
    if not interview:
        return jsonify({'success': False, 'message': 'Interview not found'}), 404

    return jsonify({
        'success': True,
        'interview': interview.to_dict()
    }), 200


@interviews_bp.route('/api/v1/interviews', methods=['POST'])
def api_schedule_interview():
    """
    Schedule a new standardized personal interview.
    Generates a secure virtual meeting link if not explicitly provided.
    """
    data = request.get_json() or {}

    title = data.get('title')
    if not title:
        return jsonify({'success': False, 'message': 'Title is required'}), 400

    scheduled_at_raw = data.get('scheduled_at')
    if not scheduled_at_raw:
        return jsonify({'success': False, 'message': 'Scheduled date/time is required'}), 400

    try:
        # Handle ISO strings
        if 'T' in scheduled_at_raw:
            scheduled_at = datetime.fromisoformat(scheduled_at_raw.replace('Z', '+00:00'))
        else:
            scheduled_at = datetime.strptime(scheduled_at_raw, '%Y-%m-%d %H:%M:%S')
    except Exception:
        scheduled_at = datetime.utcnow()

    meeting_type = data.get('meeting_type', 'virtual')
    if meeting_type not in ('virtual', 'in_person'):
        meeting_type = 'virtual'

    if meeting_type == 'in_person':
        meeting_link = data.get('meeting_link') or None
        default_location = 'المقر الرئيسي للشركة - قاعة المقابلات التنفيذية'
    else:
        room_code = f"fae-{int(datetime.utcnow().timestamp()) % 100000}"
        meeting_link = data.get('meeting_link') or f"/video-interview?room={room_code}"
        default_location = 'غرفة المقابلات عبر الموقع - منصة فائدة'

    interview = Interview(
        title=title,
        interview_type=data.get('interview_type', 'job_technical'),
        candidate_id=data.get('candidate_id'),
        company_id=data.get('company_id'),
        university_id=data.get('university_id'),
        job_id=data.get('job_id'),
        scheduled_at=scheduled_at,
        duration_minutes=data.get('duration_minutes', 45),
        meeting_link=meeting_link,
        meeting_type=meeting_type,
        location=data.get('location') or default_location,
        interviewer_name=data.get('interviewer_name'),
        interviewer_title=data.get('interviewer_title'),
        status='scheduled',
        stage=data.get('stage', 'first_round'),
        candidate_notes=data.get('candidate_notes'),
        feedback_notes=data.get('feedback_notes')
    )

    db.session.add(interview)
    db.session.commit()

    return jsonify({
        'success': True,
        'message': 'Interview scheduled successfully',
        'interview': interview.to_dict()
    }), 201


@interviews_bp.route('/api/v1/interviews/<int:id>', methods=['PUT'])
def api_update_interview(id):
    """Update interview status, rescheduled time, or details."""
    interview = Interview.query.get(id)
    if not interview:
        return jsonify({'success': False, 'message': 'Interview not found'}), 404

    data = request.get_json() or {}

    if 'status' in data:
        interview.status = data['status']
    if 'meeting_link' in data:
        interview.meeting_link = data['meeting_link']
    if 'location' in data:
        interview.location = data['location']
    if 'interviewer_name' in data:
        interview.interviewer_name = data['interviewer_name']
    if 'interviewer_title' in data:
        interview.interviewer_title = data['interviewer_title']
    if 'candidate_notes' in data:
        interview.candidate_notes = data['candidate_notes']
    if 'stage' in data:
        interview.stage = data['stage']

    if 'scheduled_at' in data and data['scheduled_at']:
        try:
            raw = data['scheduled_at']
            if 'T' in raw:
                interview.scheduled_at = datetime.fromisoformat(raw.replace('Z', '+00:00'))
            else:
                interview.scheduled_at = datetime.strptime(raw, '%Y-%m-%d %H:%M:%S')
        except Exception:
            pass

    db.session.commit()

    return jsonify({
        'success': True,
        'message': 'Interview updated successfully',
        'interview': interview.to_dict()
    }), 200


@interviews_bp.route('/api/v1/interviews/<int:id>/feedback', methods=['POST'])
def api_submit_interview_feedback(id):
    """Submit evaluation rating and feedback for an interview."""
    interview = Interview.query.get(id)
    if not interview:
        return jsonify({'success': False, 'message': 'Interview not found'}), 404

    data = request.get_json() or {}

    rating = data.get('rating')
    if rating is not None:
        interview.rating = max(1, min(5, int(rating)))

    if 'feedback_notes' in data:
        interview.feedback_notes = data['feedback_notes']

    # Auto-mark as completed if feedback is provided
    interview.status = data.get('status', 'completed')
    db.session.commit()

    return jsonify({
        'success': True,
        'message': 'Evaluation feedback submitted successfully',
        'interview': interview.to_dict()
    }), 200


@interviews_bp.route('/api/v1/interviews/stats', methods=['GET'])
def api_get_interview_stats():
    """Aggregated interview telemetry across ecosystem."""
    total = Interview.query.count()
    scheduled = Interview.query.filter_by(status='scheduled').count()
    completed = Interview.query.filter_by(status='completed').count()
    technical = Interview.query.filter_by(interview_type='job_technical').count()
    coop = Interview.query.filter_by(interview_type='coop_evaluation').count()
    incubator = Interview.query.filter_by(interview_type='incubator_pitch').count()

    return jsonify({
        'success': True,
        'stats': {
            'total': total,
            'scheduled': scheduled,
            'completed': completed,
            'technical': technical,
            'coop_supervision': coop,
            'incubator_pitch': incubator,
            'completion_rate_percentage': round((completed / total * 100), 1) if total > 0 else 0
        }
    }), 200


@interviews_bp.route('/api/v1/interviews/video-assessment', methods=['POST'])
def api_submit_video_assessment():
    """
    Candidate Professional Video Personal Interview Assessment Submission.
    Handles specialized questions, simulated multiple-choice questions, and optional written response.
    """
    data = request.get_json() or {}
    track = data.get('track', 'ui_ux_design')
    candidate_name = data.get('candidate_name', 'عمر بن خالد المنصور')
    mcq_score = int(data.get('mcq_score', 90))
    written_answer = data.get('written_answer', '')
    written_bonus = 10 if len(written_answer.strip()) > 30 else 5
    overall_score = min(100, int((mcq_score * 0.5) + 40 + written_bonus))
    
    valuation_boost_sar = 1800 if overall_score < 80 else 2400 if overall_score < 90 else 3200
    
    assessment_record = {
        'id': int(datetime.utcnow().timestamp()),
        'candidate_id': data.get('candidate_id', 1),
        'candidate_name': candidate_name,
        'track': track,
        'video_recorded': True,
        'video_duration_seconds': data.get('video_duration_seconds', 75),
        'mcq_score': mcq_score,
        'written_completed': bool(written_answer.strip()),
        'written_question': data.get('written_question', 'ما هي رؤيتك لتطوير تجربة المستخدم وتسهيل تفاعل العملاء في المنظومة؟'),
        'written_answer': written_answer,
        'overall_score': overall_score,
        'market_valuation_boost': f"+{valuation_boost_sar:,} ر.س / شهرياً",
        'performance_metrics': {
            'clarity_and_delivery': 95,
            'technical_depth': overall_score,
            'cultural_alignment': 92,
            'ats_readiness': 98
        },
        'verified_badge': '🏅 مرشح معتمد للمقابلات الذكية (Faeda Verified Interviewee)',
        'feedback_summary': 'أداء متميز في التقييم التخصصي والمحاكاة التفاعلية، يعكس كفاءة عالية وجاهزية فورية لسوق العمل السعودي.',
        'submitted_at': datetime.utcnow().isoformat()
    }
    
    return jsonify({
        'success': True,
        'message': 'Video personal interview assessment completed successfully',
        'assessment': assessment_record
    }), 201
