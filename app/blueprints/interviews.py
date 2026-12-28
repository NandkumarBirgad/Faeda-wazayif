# ==============================================================================
# app/blueprints/interviews.py
# Standardized Personal Interview System REST APIs for FAEDA Ecosystem
# ==============================================================================
from datetime import datetime, timedelta
import json
import secrets
from flask import Blueprint, request, jsonify, g, session, current_app
from sqlalchemy import desc, or_
from app import db
from services.interview import Interview, MeetingMessage, MeetingSignal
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
    is_admin_caller = bool(session.get('admin_id'))
    user_id = getattr(g, 'user_id', None)
    user_type = getattr(g, 'user_type', None)

    if not user_id and not is_admin_caller:
        if session.get('session_customer') and session.get('user_id'):
            user_type = 'candidate'
            user_id = session.get('user_id')
        elif session.get('session_company') and session.get('company_id'):
            user_type = 'company'
            user_id = session.get('company_id')

    if user_type == 'candidate' and user_id and not candidate_id:
        query = query.filter_by(candidate_id=user_id)
    elif user_type == 'company' and user_id and not company_id:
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
        meeting_link = None
        default_location = 'المقر الرئيسي للشركة - قاعة المقابلات التنفيذية'
    else:
        room_code = f"fae-{secrets.token_hex(3)}"
        meeting_link = f"/meeting/{room_code}"
        default_location = 'غرفة الاجتماعات المباشرة بالموقع - منصة فائدة'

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

    notified = _notify_candidate_of_interview(interview)

    return jsonify({
        'success': True,
        'message': 'Interview scheduled successfully',
        'notified_candidate': notified,
        'interview': interview.to_dict()
    }), 201


def _notify_candidate_of_interview(interview: Interview) -> bool:
    """Create in-app bell Notification, direct Chat message, and optional Email when an interview is scheduled."""
    if not interview.candidate_id:
        return False

    candidate = Customers.query.get(interview.candidate_id)
    if not candidate:
        return False

    date_str = interview.scheduled_at.strftime('%Y-%m-%d %H:%M') if interview.scheduled_at else ''
    room_path = interview.meeting_link or f"/meeting/fae-{interview.id}"
    actor_name = interview.interviewer_name or "إدارة التوظيف - فائدة"

    if interview.meeting_type == 'in_person':
        notif_msg = f"لديك مقابلة حضورية ({interview.title}) بتاريخ {date_str} في: {interview.location or 'مقر الشركة'}"
        chat_msg = f"مرحباً {candidate.fullname}، تم تحديد موعد مقابلة حضورية لك:\n• العنوان: {interview.title}\n• الموعد: {date_str}\n• الموقع: {interview.location or 'مقر الشركة'}"
    else:
        notif_msg = f"لديك مقابلة فيديو مباشرة ({interview.title}) بتاريخ {date_str} — ادخل الغرفة: {room_path}"
        chat_msg = f"مرحباً {candidate.fullname}، تم جدولة مقابلة مباشرة لك عبر منصة فائدة:\n• العنوان: {interview.title}\n• الموعد: {date_str}\n• رابط الدخول المباشر بالموقع: {room_path}"

    # 1. In-app Bell Notification
    try:
        from services.campaign import Notification
        notif = Notification(
            recipient_type='candidate',
            recipient_id=candidate.id,
            actor_type='admin' if not interview.company_id else 'company',
            actor_id=interview.company_id or 1,
            actor_name=actor_name,
            action_type='interview_scheduled',
            title=f"مقابلة جديدة: {interview.title}"[:250],
            message=notif_msg,
        )
        db.session.add(notif)
        db.session.commit()
    except Exception as exc:
        db.session.rollback()
        current_app.logger.warning("Failed to create interview Notification: %s", exc)

    # 2. Direct In-Site Chat Message
    try:
        from services.chat import Conversation, ConversationParticipant, ChatMessage
        sender_type = 'company' if interview.company_id else 'admin'
        sender_id = interview.company_id or (session.get('admin_id') or 1)
        conv = (
            Conversation.query
            .filter_by(type='DIRECT', context_type='interview', context_id=str(candidate.id))
            .first()
        )
        if not conv:
            conv = Conversation(
                type='DIRECT',
                subject=f"دعوة مقابلة: {interview.title}"[:250],
                context_type='interview',
                context_id=str(candidate.id),
                created_by_type=sender_type,
                created_by_id=sender_id,
            )
            db.session.add(conv)
            db.session.flush()
            db.session.add(ConversationParticipant(conversation_id=conv.id, participant_type=sender_type, participant_id=sender_id))
            db.session.add(ConversationParticipant(conversation_id=conv.id, participant_type='candidate', participant_id=candidate.id))

        msg = ChatMessage(
            conversation_id=conv.id,
            sender_type=sender_type,
            sender_id=sender_id,
            body=chat_msg,
            message_type='system',
        )
        db.session.add(msg)
        db.session.commit()
    except Exception as exc:
        db.session.rollback()
        current_app.logger.warning("Failed to create interview ChatMessage: %s", exc)

    # 3. Transactional Email (non-blocking)
    try:
        if getattr(candidate, 'email', None):
            from services.email_service import email_service
            email_service.send_email_async(
                to_email=candidate.email,
                subject=f"Interview Scheduled: {interview.title} — Faeda Jobs",
                html_content=f"<p>{chat_msg.replace(chr(10), '<br>')}</p>",
                text_content=chat_msg,
            )
    except Exception as exc:
        current_app.logger.warning("Failed to send interview email: %s", exc)

    return True


@interviews_bp.route('/api/v1/interviews/candidates-lookup', methods=['GET'])
def api_lookup_candidates_for_interview():
    """Search/list registered candidates so Admin/Company can pick a student when scheduling an interview."""
    q = (request.args.get('q') or '').strip()
    query = Customers.query
    if hasattr(Customers, 'deleted_at'):
        query = query.filter(Customers.deleted_at.is_(None))
    if q:
        query = query.filter(
            or_(
                Customers.fullname.ilike(f"%{q}%"),
                Customers.email.ilike(f"%{q}%"),
                Customers.preferred_field_of_work.ilike(f"%{q}%"),
            )
        )
    rows = query.order_by(Customers.id.asc()).limit(50).all()
    items = [
        {
            "id": c.id,
            "name": getattr(c, 'fullname', None) or getattr(c, 'email', f"Candidate #{c.id}"),
            "email": getattr(c, 'email', ''),
            "specialty": getattr(c, 'preferred_field_of_work', '') or '',
        }
        for c in rows
    ]
    return jsonify({"success": True, "candidates": items}), 200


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
    """Aggregated interview telemetry scoped to caller role when authenticated."""
    query = Interview.query
    is_admin_caller = bool(session.get('admin_id'))
    user_id = getattr(g, 'user_id', None)
    user_type = getattr(g, 'user_type', None)

    if not user_id and not is_admin_caller:
        if session.get('session_customer') and session.get('user_id'):
            user_type = 'candidate'
            user_id = session.get('user_id')
        elif session.get('session_company') and session.get('company_id'):
            user_type = 'company'
            user_id = session.get('company_id')

    if user_type == 'candidate' and user_id:
        query = query.filter_by(candidate_id=user_id)
    elif user_type == 'company' and user_id:
        query = query.filter_by(company_id=user_id)

    now = datetime.utcnow()
    rows = query.all()
    total = len(rows)
    scheduled = sum(1 for i in rows if i.status == 'scheduled' and (not i.scheduled_at or i.scheduled_at >= now))
    past_due = sum(1 for i in rows if i.status == 'scheduled' and i.scheduled_at and i.scheduled_at < now)
    completed = sum(1 for i in rows if i.status == 'completed')
    technical = sum(1 for i in rows if i.interview_type == 'job_technical')
    coop = sum(1 for i in rows if i.interview_type == 'coop_evaluation')
    incubator = sum(1 for i in rows if i.interview_type == 'incubator_pitch')

    return jsonify({
        'success': True,
        'stats': {
            'total': total,
            'scheduled': scheduled,
            'past_due': past_due,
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


@interviews_bp.route('/api/v1/meetings/instant', methods=['POST'])
def api_create_instant_meeting():
    """Create an independent on-site live meeting room hosted directly on the platform."""
    data = request.get_json() or {}
    room_code = f"meet-{secrets.token_hex(3)}"
    title = (data.get('title') or '').strip() or 'اجتماع عمل مباشر عبر المنصة'
    host_name = (data.get('host_name') or '').strip() or 'فريق فائدة'

    welcome = MeetingMessage(
        room_code=room_code,
        sender_name=host_name,
        sender_role='host',
        message_type='note',
        message=f"تم فتح غرفة الاجتماع المباشرة: {title}"
    )
    db.session.add(welcome)
    db.session.commit()

    return jsonify({
        'success': True,
        'room_code': room_code,
        'meeting_link': f"/meeting/{room_code}",
        'title': title,
    }), 201


@interviews_bp.route('/api/v1/meetings/<string:room_code>', methods=['GET'])
def api_get_meeting_room(room_code):
    """Fetch metadata, associated interview (if any), and live messages/notes for an on-site meeting room."""
    clean_code = room_code.strip()
    interview = Interview.query.filter(
        or_(
            Interview.meeting_link == f"/meeting/{clean_code}",
            Interview.meeting_link.ilike(f"%{clean_code}%")
        )
    ).first()

    msgs = (
        MeetingMessage.query
        .filter_by(room_code=clean_code)
        .order_by(MeetingMessage.created_at.asc())
        .all()
    )

    return jsonify({
        'success': True,
        'room_code': clean_code,
        'interview': interview.to_dict() if interview else None,
        'messages': [m.to_dict() for m in msgs if m.message_type == 'chat'],
        'notes': [m.to_dict() for m in msgs if m.message_type == 'note'],
    }), 200


@interviews_bp.route('/api/v1/meetings/<string:room_code>/messages', methods=['POST'])
def api_post_meeting_message(room_code):
    """Post a live chat message or shared meeting note inside the independent on-site meeting room."""
    clean_code = room_code.strip()
    data = request.get_json() or {}
    text_body = (data.get('message') or '').strip()
    if not text_body:
        return jsonify({'success': False, 'message': 'Message cannot be empty'}), 400

    msg_type = data.get('message_type', 'chat')
    if msg_type not in ('chat', 'note'):
        msg_type = 'chat'

    entry = MeetingMessage(
        room_code=clean_code,
        sender_name=(data.get('sender_name') or 'Participant').strip()[:120],
        sender_role=(data.get('sender_role') or 'participant').strip()[:50],
        message_type=msg_type,
        message=text_body,
    )
    db.session.add(entry)
    db.session.commit()

    return jsonify({
        'success': True,
        'entry': entry.to_dict(),
    }), 201


@interviews_bp.route('/api/v1/meetings/<string:room_code>/signal', methods=['POST'])
def api_post_meeting_signal(room_code):
    """Relay WebRTC P2P signaling (join, heartbeat, offer, answer, ice, leave) between peers in the same room."""
    clean_code = room_code.strip()
    data = request.get_json() or {}
    peer_id = (data.get('peer_id') or '').strip()
    signal_type = (data.get('signal_type') or '').strip()
    if not peer_id or signal_type not in ('join', 'heartbeat', 'offer', 'answer', 'ice', 'leave', 'state_sync'):
        return jsonify({'success': False, 'message': 'Invalid peer_id or signal_type'}), 400

    # Update/keep lightweight heartbeat record for presence; avoid flooding DB on pure heartbeat polls
    if signal_type == 'heartbeat':
        existing = (
            MeetingSignal.query
            .filter_by(room_code=clean_code, peer_id=peer_id, signal_type='heartbeat')
            .first()
        )
        if existing:
            existing.sender_name = (data.get('sender_name') or existing.sender_name or 'Participant')[:120]
            existing.sender_role = (data.get('sender_role') or existing.sender_role or 'participant')[:50]
            existing.created_at = datetime.utcnow()
            db.session.commit()
            return jsonify({'success': True, 'id': existing.id}), 200

    sig = MeetingSignal(
        room_code=clean_code,
        peer_id=peer_id[:80],
        target_peer_id=(data.get('target_peer_id') or '').strip()[:80] or None,
        sender_name=(data.get('sender_name') or 'Participant').strip()[:120],
        sender_role=(data.get('sender_role') or 'participant').strip()[:50],
        signal_type=signal_type,
        payload=json.dumps(data.get('payload')) if data.get('payload') is not None else None,
    )
    db.session.add(sig)
    db.session.commit()
    return jsonify({'success': True, 'id': sig.id}), 201


@interviews_bp.route('/api/v1/meetings/<string:room_code>/signal', methods=['GET'])
def api_get_meeting_signals(room_code):
    """Poll active peers currently inside the room and pending WebRTC signals for this peer."""
    clean_code = room_code.strip()
    peer_id = (request.args.get('peer_id') or '').strip()
    after_id = request.args.get('after_id', default=0, type=int)

    # Clean up stale signals older than 30 minutes
    stale_cutoff = datetime.utcnow() - timedelta(minutes=30)
    try:
        MeetingSignal.query.filter(
            MeetingSignal.room_code == clean_code,
            MeetingSignal.created_at < stale_cutoff
        ).delete()
        db.session.commit()
    except Exception:
        db.session.rollback()

    active_cutoff = datetime.utcnow() - timedelta(seconds=18)
    recent_rows = (
        MeetingSignal.query
        .filter(
            MeetingSignal.room_code == clean_code,
            MeetingSignal.created_at >= active_cutoff
        )
        .order_by(MeetingSignal.id.asc())
        .all()
    )

    peers_map = {}
    for r in recent_rows:
        if r.signal_type == 'leave':
            peers_map.pop(r.peer_id, None)
        else:
            peers_map[r.peer_id] = {
                'peer_id': r.peer_id,
                'name': r.sender_name or 'Participant',
                'role': r.sender_role or 'participant',
            }

    sig_query = (
        MeetingSignal.query
        .filter(
            MeetingSignal.room_code == clean_code,
            MeetingSignal.id > after_id,
            MeetingSignal.signal_type != 'heartbeat',
        )
        .order_by(MeetingSignal.id.asc())
    )
    all_new = sig_query.all()
    filtered_signals = []
    latest_id = after_id
    for s in all_new:
        latest_id = max(latest_id, s.id)
        if peer_id and s.peer_id == peer_id:
            continue
        if s.target_peer_id and peer_id and s.target_peer_id != peer_id:
            continue
        d = s.to_dict()
        if d['payload']:
            try:
                d['payload'] = json.loads(d['payload'])
            except Exception:
                pass
        filtered_signals.append(d)

    return jsonify({
        'success': True,
        'active_peers': list(peers_map.values()),
        'signals': filtered_signals,
        'latest_id': latest_id,
    }), 200
