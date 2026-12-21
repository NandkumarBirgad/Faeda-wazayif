# ==============================================================================
# الوظيفة الأساسية للملف: وحدة (Blueprint) للمسارات الأساسية والعامة في الموقع.
# الروابط أو الميزات: مسار الصفحة الرئيسية (/) ومسارات الصفحات العامة الأخرى.
# المتطلبات الخاصة: يعتمد على دوال render_template لعرض قوالب HTML.
# ==============================================================================
import os
import json
from flask import Blueprint, render_template, jsonify, current_app, request, flash, redirect, url_for, session
from app import db
from services.ticket import Ticket

# Create a Blueprint named 'core'
core_bp = Blueprint('core', __name__)

def _get_frontend_dist_dir():
    base_dir = os.path.abspath(os.path.dirname(os.path.dirname(os.path.dirname(__file__))))
    return os.path.join(base_dir, 'frontend', 'dist')


def serve_spa_index():
    """Serve the compiled React SPA entrypoint (frontend/dist/index.html)."""
    frontend_dist = _get_frontend_dist_dir()
    if os.path.exists(os.path.join(frontend_dist, 'index.html')):
        from flask import send_from_directory
        return send_from_directory(frontend_dist, 'index.html')
    return None


@core_bp.route('/')
def home():
    """Clean API gateway / SPA root handler."""
    spa = serve_spa_index()
    if spa is not None:
        return spa
    return jsonify({
        "service": "Faeda Jobs REST API Engine",
        "status": "online",
        "version": "1.0",
        "message": "Faeda Jobs API backend is running. Access the application via your React frontend portal."
    })


@core_bp.route('/assets/<path:path>')
def serve_frontend_assets(path):
    """Serve compiled frontend assets (JS, CSS, images)."""
    assets_dir = os.path.join(_get_frontend_dist_dir(), 'assets')
    from flask import send_from_directory
    return send_from_directory(assets_dir, path)


@core_bp.route('/favicon.svg')
@core_bp.route('/grid.svg')
@core_bp.route('/icons.svg')
@core_bp.route('/manifest.webmanifest')
def serve_frontend_public_file():
    """Serve root public files built into frontend/dist."""
    from flask import send_from_directory
    filename = request.path.lstrip('/')
    return send_from_directory(_get_frontend_dist_dir(), filename)


@core_bp.app_errorhandler(404)
def spa_not_found_fallback(error):
    """Serve the main React SPA for all non-API GET routes so browser navigation and refreshes never 404."""
    if request.method == 'GET' and not request.path.startswith(('/api/', '/static/', '/assets/')):
        spa = serve_spa_index()
        if spa is not None:
            return spa, 200
    if request.path.startswith('/api/'):
        return jsonify({"success": False, "error": "Not Found"}), 404
    return error

@core_bp.route('/api/v1/card/<card_id>', methods=['GET'])
def api_resolve_seerat_faeda_card(card_id):
    """
    Live database resolver for Seerat Faeda NFC Cards.
    Resolves card UID to actual SeeratCard & Customers record and increments scan telemetry.
    """
    from datetime import datetime
    from services.smart_hardware import SeeratCard, seed_default_smart_hardware
    from services.customer import Customers

    seed_default_smart_hardware()
    clean_id = str(card_id).strip()
    card = SeeratCard.query.filter(SeeratCard.card_uid.ilike(clean_id)).first()
    cand = Customers.query.get(card.candidate_id) if (card and card.candidate_id) else Customers.query.order_by(Customers.id.asc()).first()

    if card:
        card.total_taps = (card.total_taps or 0) + 1
        card.last_tapped_at = datetime.utcnow()
        db.session.commit()

    skills_raw = (getattr(cand, 'skills', '') or '') if cand else ''
    skills = [s.strip() for s in skills_raw.split(',') if s.strip()][:8] or ["ATS Verified", "Cloud & Software", "Problem Solving"]
    fullname = (cand.fullname if cand else None) or (card.candidate_name if card else "مرشح سيرة فائدة")
    headline = (getattr(cand, 'preferred_field_of_work', None) or getattr(cand, 'educational_qualification', None)) if cand else None
    headline = headline or (card.candidate_headline if card else "كفاءة مهنية معتمدة عبر بطاقة سيرة فائدة")
    username = (getattr(cand, 'user_id', None) or (f"candidate-{cand.id}" if cand else "ahmed-alghamdi"))

    return jsonify({
        "success": True,
        "card_uid": card.card_uid if card else clean_id,
        "card_type": card.card_type if card else "candidate_standard",
        "total_taps": card.total_taps if card else 1,
        "status": "verified",
        "candidate": {
            "id": cand.id if cand else 1,
            "username": username,
            "name_ar": fullname,
            "name_en": fullname,
            "email": cand.email if cand else "",
            "headline": headline,
            "location": f"{cand.government or 'الرياض'}، {cand.country or 'المملكة العربية السعودية'}" if cand else "المملكة العربية السعودية",
            "education": getattr(cand, 'educational_qualification', None) or "بكالوريوس معتمد",
            "avatar_url": f"/download_image/{cand.img}" if (cand and cand.img) else None,
            "market_value": "16,500 - 22,000 SAR",
            "skills": skills,
            "verified_ncaaa": True,
            "card_url": f"/card/{card.card_uid if card else clean_id}",
            "portfolio_url": f"/portfolio/{username}",
        }
    }), 200


@core_bp.route('/api/v1/stand/<stand_id>', methods=['GET'])
def api_resolve_smart_stand(stand_id):
    """
    Live resolver for Faeda Desktop Smart Stands (Company booths or University career stands).
    Returns host Company/University details, real open Jobs, and recent StandTapEvent count.
    """
    from services.smart_hardware import SmartStand, StandTapEvent, seed_default_smart_hardware
    from services.company import Company
    from services.university import University
    from services.job import Jobs

    seed_default_smart_hardware()
    clean_id = str(stand_id).strip()
    stand = SmartStand.query.filter(SmartStand.stand_id.ilike(clean_id)).first() or SmartStand.query.first()

    comp = Company.query.get(stand.company_id) if (stand and stand.company_id) else Company.query.first()
    univ = University.query.get(stand.university_id) if (stand and stand.university_id) else None

    jobs_q = Jobs.query
    if comp and stand and stand.stand_type != 'university':
        comp_jobs = jobs_q.filter_by(company_id=comp.id).order_by(Jobs.id.desc()).limit(6).all()
        if not comp_jobs:
            comp_jobs = jobs_q.order_by(Jobs.id.desc()).limit(6).all()
    else:
        comp_jobs = jobs_q.order_by(Jobs.id.desc()).limit(6).all()

    vacancies = []
    for j in comp_jobs:
        vacancies.append({
            "id": j.id,
            "title": getattr(j, 'job_title', None) or getattr(j, 'title', 'فرصة وظيفية'),
            "title_en": getattr(j, 'job_title_en', None) or getattr(j, 'job_title', 'Open Role'),
            "department": getattr(j, 'job_field', None) or "تقنية وتطوير",
            "job_type": getattr(j, 'job_type', None) or "دوام كامل",
            "location": getattr(j, 'city', None) or getattr(j, 'country', None) or "المملكة العربية السعودية",
            "experience": getattr(j, 'experience_years', None) or "1-4 سنوات",
            "salary": getattr(j, 'salary', None) or "تنافسي",
        })

    recent_taps = StandTapEvent.query.filter_by(stand_id=stand.stand_id).count() if stand else 0

    return jsonify({
        "success": True,
        "stand_id": stand.stand_id if stand else clean_id,
        "stand_type": stand.stand_type if stand else "company",
        "status": stand.status if stand else "online",
        "total_walkin_cvs": (stand.total_walkin_cvs if stand else 0) + recent_taps,
        "company": {
            "id": comp.id if comp else 1,
            "name_ar": (stand.university_name if (stand and stand.stand_type == 'university' and stand.university_name) else (stand.company_name if stand else None)) or (comp.company_arabic_name if comp else "أرامكو الرقمية"),
            "name_en": (univ.name_en if (univ and stand and stand.stand_type == 'university') else (comp.company_english_name if comp else "Faeda Partner Hub")),
            "location": (stand.location if stand else None) or "المملكة العربية السعودية",
            "stand_url": f"/stand/{stand.stand_id if stand else clean_id}",
            "vacancies_count": len(vacancies),
        },
        "university": {
            "id": univ.id if univ else (stand.university_id if stand else None),
            "name_ar": univ.name_ar if univ else (stand.university_name if stand else ""),
            "name_en": univ.name_en if univ else "",
        } if (univ or (stand and stand.university_id)) else None,
        "vacancies": vacancies,
    }), 200


@core_bp.route('/api/v1/stand/<stand_id>/tap', methods=['POST'])
def api_submit_stand_tap(stand_id):
    """
    Records a real Card-to-Stand NFC tap or quick walk-in submission.
    Automatically feeds the candidate profile into Company Stand Pipeline & University Stand Tracker.
    """
    from datetime import datetime
    from services.smart_hardware import SeeratCard, SmartStand, StandTapEvent, seed_default_smart_hardware
    from services.customer import Customers, customer_jobs
    from services.job import Jobs
    from services.campaign import Notification

    seed_default_smart_hardware()
    clean_id = str(stand_id).strip()
    stand = SmartStand.query.filter(SmartStand.stand_id.ilike(clean_id)).first() or SmartStand.query.first()
    data = request.get_json() or {}

    card_uid = (data.get('card_uid') or '').strip()
    full_name = (data.get('full_name') or '').strip()
    email = (data.get('email') or '').strip()
    mobile = (data.get('mobile') or '').strip()
    job_id = data.get('job_id')
    notes = (data.get('notes') or '').strip()

    card = SeeratCard.query.filter(SeeratCard.card_uid.ilike(card_uid)).first() if card_uid else None
    cand = Customers.query.get(card.candidate_id) if (card and card.candidate_id) else None
    if not cand and email:
        cand = Customers.query.filter_by(email=email).first()
    if not cand and card_uid:
        cand = Customers.query.order_by(Customers.id.asc()).first()

    if not cand and not full_name:
        return jsonify({"success": False, "message": "Card UID or full name is required"}), 400

    job_obj = Jobs.query.get(int(job_id)) if (job_id and str(job_id).isdigit()) else None
    job_title = (getattr(job_obj, 'job_title', None) or data.get('job_title') or (stand.active_job_title if stand else "تقديم مباشر عبر الستاند"))

    event = StandTapEvent(
        stand_id=stand.stand_id if stand else clean_id,
        card_uid=card.card_uid if card else (card_uid or None),
        candidate_id=cand.id if cand else None,
        candidate_name=(cand.fullname if cand else full_name) or "مرشح فائدة",
        candidate_email=(cand.email if cand else email) or "",
        candidate_mobile=(cand.mobile if cand else mobile) or "",
        candidate_headline=(getattr(cand, 'preferred_field_of_work', None) or getattr(cand, 'educational_qualification', None) or "تقديم عبر ستاند فائدة") if cand else "تقديم سريع عبر الستاند الذكي",
        company_id=stand.company_id if stand else 1,
        university_id=stand.university_id if stand else None,
        job_id=job_obj.id if job_obj else None,
        job_title=job_title,
        source="nfc_card" if card_uid else "walkin_form",
        status="new",
        notes=notes,
    )
    db.session.add(event)

    if stand:
        stand.total_walkin_cvs = (stand.total_walkin_cvs or 0) + 1
        stand.last_sync = datetime.utcnow()
    if card:
        card.total_taps = (card.total_taps or 0) + 1
        card.last_tapped_at = datetime.utcnow()

    # Record into customer_jobs application pipeline if candidate + job exist
    if cand and job_obj and cand.user_id:
        existing_app = db.session.query(customer_jobs).filter_by(
            customer_id=cand.user_id, job_id=job_obj.id
        ).first()
        if not existing_app:
            db.session.execute(customer_jobs.insert().values(
                customer_id=cand.user_id,
                job_id=job_obj.id,
                status='مقدم عبر ستاند فائدة',
                date_applied=datetime.utcnow(),
            ))

    if cand:
        db.session.add(Notification(
            recipient_type='candidate',
            recipient_id=cand.id,
            actor_type='company',
            actor_id=stand.company_id if (stand and stand.company_id) else 1,
            action_type='stand_tap',
            title=f"تم إرسال سيرتك عبر ستاند فائدة: {job_title}",
            message=f"تم تسجيل تقديمك بنجاح في {stand.company_name if stand else 'ستاند فائدة'} عبر {card_uid or 'الستاند الذكي'}.",
            is_read=False,
        ))

    db.session.commit()
    return jsonify({"success": True, "event": event.to_dict()}), 201


@core_bp.route('/api/v1/hardware/stand-leads', methods=['GET'])
def api_list_stand_leads():
    """Returns live StandTapEvent records for Company, University, and Admin dashboards."""
    from services.smart_hardware import StandTapEvent, seed_default_smart_hardware
    seed_default_smart_hardware()

    q = StandTapEvent.query
    company_id = request.args.get('company_id')
    university_id = request.args.get('university_id')
    stand_id = request.args.get('stand_id')
    if company_id and str(company_id).isdigit():
        q = q.filter_by(company_id=int(company_id))
    if university_id and str(university_id).isdigit():
        q = q.filter_by(university_id=int(university_id))
    if stand_id:
        q = q.filter(StandTapEvent.stand_id.ilike(stand_id.strip()))

    events = q.order_by(StandTapEvent.id.desc()).limit(100).all()
    return jsonify({"success": True, "count": len(events), "leads": [e.to_dict() for e in events]}), 200


@core_bp.route('/api/v1/hardware/stand-leads/<int:lead_id>', methods=['PUT'])
def api_update_stand_lead_status(lead_id):
    """Update status/notes on a StandTapEvent (new, reviewed, shortlisted, interview_invited)."""
    from services.smart_hardware import StandTapEvent
    ev = StandTapEvent.query.get_or_404(lead_id)
    data = request.get_json() or {}
    if 'status' in data:
        ev.status = str(data['status']).strip()
    if 'notes' in data:
        ev.notes = str(data['notes']).strip()
    db.session.commit()
    return jsonify({"success": True, "lead": ev.to_dict()}), 200


@core_bp.route('/api/v1/hardware/overview', methods=['GET'])
def api_hardware_overview():
    """Returns live SeeratCard, SmartStand, and StandTapEvent summary for Admin Hardware Console."""
    from services.smart_hardware import SeeratCard, SmartStand, StandTapEvent, seed_default_smart_hardware
    seed_default_smart_hardware()
    cards = SeeratCard.query.order_by(SeeratCard.id.desc()).all()
    stands = SmartStand.query.order_by(SmartStand.id.desc()).all()
    leads = StandTapEvent.query.order_by(StandTapEvent.id.desc()).limit(30).all()
    return jsonify({
        "success": True,
        "cards": [c.to_dict() for c in cards],
        "stands": [s.to_dict() for s in stands],
        "recent_taps": [l.to_dict() for l in leads],
    }), 200




@core_bp.route('/news')
def news():
    """
    Render the news feed page containing mock posts, trending topics, 
    and suggested profiles to follow.
    """
    mock_posts = [
        {
            "id": 1,
            "user": {
                "name": "Ahmed Al-Farsi",
                "title": "Senior Product Designer at Google",
                "avatar": "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop",
                "isVerified": True
            },
            "content": "Just published a new guide on how to optimize your resume for ATS systems in Saudi Arabia! 🇸🇦 The landscape is changing rapidly with AI screening. Make sure your keywords are perfectly aligned with the job description.\n\nKey takeaways:\n1. Avoid complex formatting\n2. Use standard job titles\n3. Quantify your achievements\n\nWhat's your biggest struggle with resume writing?",
            "image": "https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=800&h=400&fit=crop",
            "time": "2h ago",
            "likes": 1245,
            "comments": 84,
            "reposts": 32,
            "isLiked": False
        },
        {
            "id": 2,
            "user": {
                "name": "Sarah Chen",
                "title": "Talent Acquisition Lead at Aramco",
                "avatar": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop",
                "isVerified": True
            },
            "content": "We are actively hiring for our new AI Research division in Dhahran! 🚀\n\nLooking for:\n- Senior ML Engineers\n- Data Scientists\n- AI Product Managers\n\nIf you're passionate about pushing the boundaries of technology in the energy sector, let's connect. Drop a comment below or send me your resume directly through the Faeda platform.",
            "time": "5h ago",
            "likes": 3421,
            "comments": 215,
            "reposts": 412,
            "isLiked": True
        }
    ]

    trending_topics = [
        {"id": 1, "title": "#SaudiVision2030", "posts": "45.2K posts"},
        {"id": 2, "title": "AI in Recruitment", "posts": "12.5K posts"},
        {"id": 3, "title": "Remote Work in MENA", "posts": "8.2K posts"}
    ]

    suggested_people = [
        {"id": 1, "name": "Dr. Khalid", "title": "AI Researcher", "avatar": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop"},
        {"id": 2, "name": "Reem Fahad", "title": "HR Director", "avatar": "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop"}
    ]

    return render_template('new_design/news.html', posts=mock_posts, trending_topics=trending_topics, suggested_people=suggested_people)


@core_bp.route('/support')
def support():
    return render_template('new_design/support.html')

@core_bp.route('/support/ticket', methods=['GET', 'POST'])
def support_ticket():
    if request.method == 'POST':
        email = request.form.get('email')
        subject = request.form.get('subject')
        description = request.form.get('description')
        
        if not all([email, subject, description]):
            flash('يرجى ملء جميع الحقول المطلوبة', 'error')
            return redirect(url_for('core.support_ticket'))
            
        new_ticket = Ticket(email=email, subject=subject, description=description)
        db.session.add(new_ticket)
        db.session.commit()
        
        flash('تم إرسال تذكرتك بنجاح، سيقوم الدعم الفني بالتواصل معك قريباً ويمكنك متابعتها باستخدام بريدك الإلكتروني.', 'success')
        # Clear suspension session data if exists
        session.pop('suspended_email', None)
        session.pop('suspension_reason', None)
        return redirect(url_for('core.home'))
        
    return render_template('new_design/ticket_form.html')

@core_bp.route('/support/track', methods=['GET', 'POST'])
def track_ticket():
    tickets = None
    if request.method == 'POST':
        email = request.form.get('email')
        
        if email:
            tickets = Ticket.query.filter_by(email=email).order_by(Ticket.created_at.desc()).all()
            if not tickets:
                flash('لم يتم العثور على أي تذاكر مرتبطة بهذا البريد الإلكتروني.', 'error')
        else:
            flash('يرجى إدخال البريد الإلكتروني.', 'error')
            
    return render_template('new_design/track_ticket.html', tickets=tickets)

@core_bp.route('/report', methods=['POST'])
def submit_report():
    from services.report import Report
    target_type = request.form.get('target_type')
    target_id = request.form.get('target_id')
    reason = request.form.get('reason')
    description = request.form.get('description')
    
    reporter_type = None
    reporter_id = None
    
    if session.get('session_customer'):
        reporter_type = 'customer'
        reporter_id = session.get('user_id')
    elif session.get('session_company'):
        reporter_type = 'company'
        reporter_id = session.get('company_id')
        
    if not reporter_type:
        flash('يجب تسجيل الدخول لتقديم بلاغ.', 'error')
        return redirect(request.referrer or url_for('core.home'))
        
    new_report = Report(
        reporter_type=reporter_type,
        reporter_id=reporter_id,
        target_type=target_type,
        target_id=target_id,
        reason=reason,
        description=description
    )
    db.session.add(new_report)
    db.session.commit()
    
    flash('تم إرسال البلاغ بنجاح وهو بانتظار المراجعة.', 'success')
    return redirect(request.referrer or url_for('core.home'))

@core_bp.route('/suspended')
def suspended_account():
    email = session.get('suspended_email')
    reason = session.get('suspension_reason')
    
    if not email:
        return redirect(url_for('customer.login'))
        
    return render_template('new_design/suspended.html', email=email, reason=reason)


@core_bp.route('/faeda-details')
def faeda_details():
    return render_template('new_design/faeda_details.html')

@core_bp.route('/api/countries')
def api_countries():
    file_path = os.path.join(current_app.root_path, '..', 'data', 'countries.json')
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            countries = json.load(f)
        return jsonify(countries)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@core_bp.route('/api/cities/<country>')
def api_cities(country):
    file_path = os.path.join(current_app.root_path, '..', 'data', 'cities.json')
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            cities_data = json.load(f)
        cities = cities_data.get(country, [])
        return jsonify(cities)
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ==============================================================================
# JSON REST API ENDPOINTS FOR FRONTEND PUBLIC TEAMS MARKETPLACE
# ==============================================================================

def extract_team_capabilities(t):
    caps = []
    if t.special_program:
        parts = [p.strip() for p in t.special_program.replace('،', ',').split(',') if p.strip()]
        caps.extend(parts)
    if t.semi_special_program and t.semi_special_program not in caps:
        caps.append(t.semi_special_program)
    if t.general_program and t.general_program not in caps:
        caps.append(t.general_program)
    return caps[:8]


def serialize_team_summary(t):
    from services.teams import Teams, sanitize_team_copy, DEFAULT_TEAM_ABOUT_AR, DEFAULT_TEAM_ACHIEVEMENTS_AR
    capabilities = extract_team_capabilities(t)
    member_count = len(t.members) if t.members else 0

    return {
        "id": str(t.id),
        "name": t.team_name,
        "about": sanitize_team_copy(t.about, DEFAULT_TEAM_ABOUT_AR),
        "achievements": sanitize_team_copy(t.achievements, DEFAULT_TEAM_ACHIEVEMENTS_AR),
        "generalProgram": t.general_program,
        "semiSpecialProgram": t.semi_special_program,
        "specialProgram": t.special_program,
        "logoUrl": t.img if t.img else None,
        "memberCount": member_count,
        "capabilities": capabilities,
        "location": "الرياض" if not t.members else (t.members[0].government or "السعودية"),
        "isRemote": True,
        "creationDate": t.creation_date.isoformat() if t.creation_date else None,
    }


def serialize_team_detail(t):
    from app.blueprints.jobs import serialize_job_summary
    from services.teams import ensure_team_org_nodes, sanitize_team_copy
    base = serialize_team_summary(t)

    public_members = []
    if t.members:
        for m in t.members:
            public_members.append({
                "id": str(m.id),
                "name": m.fullname,
                "role": sanitize_team_copy(m.preferred_field_of_work or m.about, "عضو فريق"),
                "avatarUrl": f"/download_image/{m.img}" if m.img else None,
                "skills": [m.preferred_field_of_work] if m.preferred_field_of_work else [],
                "education": getattr(m, "academic_certificates", None) or m.preferred_field_of_work or "",
                "experience": getattr(m, "years_of_skills", None) or "",
            })

    associated_jobs = []
    if t.jobs:
        associated_jobs = [serialize_job_summary(j) for j in t.jobs if j.status == 'approved']

    org_nodes = []
    try:
        org_nodes = [n.to_dict() for n in ensure_team_org_nodes(t)]
    except Exception:
        org_nodes = []

    team_posts = []
    try:
        from services.campaign import Campaign
        recent_p = Campaign.query.filter_by(team_id=t.id).order_by(Campaign.created_at.desc()).limit(6).all()
        team_posts = [p.to_dict() for p in recent_p]
    except Exception:
        team_posts = []

    return {
        **base,
        "members": public_members,
        "orgNodes": org_nodes,
        "posts": team_posts,
        "jobs": associated_jobs,
    }


@core_bp.route('/api/v1/teams/suggestions')
def api_get_team_suggestions():
    from services.teams import Teams
    q = request.args.get('q', '').strip()

    if not q or len(q) < 2:
        return jsonify({"suggestions": []})

    teams = Teams.query.filter(
        db.or_(
            Teams.team_name.ilike(f"%{q}%"),
            Teams.about.ilike(f"%{q}%"),
            Teams.general_program.ilike(f"%{q}%"),
            Teams.special_program.ilike(f"%{q}%")
        )
    ).limit(8).all()

    suggestions = []
    for t in teams:
        caps = extract_team_capabilities(t)
        sub = caps[0] if caps else "فريق تخصصي"
        suggestions.append({
            "id": str(t.id),
            "label": t.team_name,
            "subLabel": sub,
            "category": "فريق",
            "value": t.team_name,
            "location": "السعودية",
        })

    return jsonify({"suggestions": suggestions})


@core_bp.route('/api/v1/teams')
def api_get_teams():
    from services.teams import Teams
    q = request.args.get('q', '').strip()
    location = request.args.get('location', '').strip()
    page = int(request.args.get('page', 1))
    page_size = int(request.args.get('page_size', 10))

    query = Teams.query

    if q:
        query = query.filter(
            db.or_(
                Teams.team_name.ilike(f"%{q}%"),
                Teams.about.ilike(f"%{q}%"),
                Teams.general_program.ilike(f"%{q}%"),
                Teams.semi_special_program.ilike(f"%{q}%"),
                Teams.special_program.ilike(f"%{q}%"),
                Teams.achievements.ilike(f"%{q}%")
            )
        )

    paginated = query.order_by(Teams.id.desc()).paginate(page=page, per_page=page_size, error_out=False)

    return jsonify({
        "teams": [serialize_team_summary(t) for t in paginated.items],
        "total": paginated.total,
        "page": paginated.page,
        "pageSize": paginated.per_page,
        "totalPages": paginated.pages,
    })


@core_bp.route('/api/v1/teams/<int:team_id>')
def api_get_team_detail(team_id):
    from services.teams import Teams
    t = Teams.query.get(team_id)
    if not t:
        return jsonify({"message": "الفريق غير موجود"}), 404

    return jsonify(serialize_team_detail(t))


@core_bp.route('/api/v1/contact', methods=['POST'])
def api_submit_contact():
    data = request.get_json() or request.form
    name = (data.get('name') or '').strip()
    email = (data.get('email') or '').strip()
    reason = (data.get('reason') or '').strip()
    message = (data.get('message') or data.get('description') or '').strip()

    if not email or not message:
        return jsonify({"success": False, "message": "يرجى ملء جميع الحقول المطلوبة (البريد والرسالة)"}), 400

    subject_text = f"[{reason}] {name}" if (reason and name) else (reason or name or "استفسار جديد عبر الموقع")

    try:
        new_ticket = Ticket(email=email, subject=subject_text, description=message)
        db.session.add(new_ticket)
        db.session.commit()
        return jsonify({"success": True, "message": "تم استلام رسالتك بنجاح. شكرًا لتواصلك معنا."})
    except Exception as e:
        db.session.rollback()
        return jsonify({"success": False, "message": "تعذر إرسال الرسالة حالياً. حاول مرة أخرى."}), 500



@core_bp.route('/api/v1/analytics/track', methods=['POST'])
def api_track_page_visit():
    """
    Lightweight telemetry beacon recording page views & dwell time (seconds spent per page).
    """
    from datetime import datetime
    from services.analytics import PageVisitEvent

    data = request.get_json(silent=True)
    if data is None:
        try:
            data = json.loads(request.get_data(as_text=True) or "{}")
        except Exception:
            data = {}

    session_id = (data.get("session_id") or "").strip()[:80]
    page_path = (data.get("page_path") or "/").strip()[:255]
    page_title = (data.get("page_title") or page_path).strip()[:200]
    duration_delta = max(0, min(int(data.get("duration_seconds") or 0), 3600))
    user_type = (data.get("user_type") or "guest")[:32]
    user_name = (data.get("user_name") or "")[:160]
    user_id = data.get("user_id")
    try:
        user_id = int(user_id) if user_id is not None and str(user_id).isdigit() else None
    except Exception:
        user_id = None

    if not session_id:
        return jsonify({"success": False}), 400

    try:
        existing = PageVisitEvent.query.filter_by(
            session_id=session_id,
            page_path=page_path
        ).order_by(PageVisitEvent.last_seen_at.desc()).first()

        now = datetime.utcnow()
        if existing and existing.last_seen_at and (now - existing.last_seen_at).total_seconds() < 1800:
            if duration_delta > 0:
                existing.duration_seconds = (existing.duration_seconds or 0) + duration_delta
            existing.last_seen_at = now
            if user_name and not existing.user_name:
                existing.user_name = user_name
                existing.user_type = user_type
                existing.user_id = user_id
        else:
            ev = PageVisitEvent(
                session_id=session_id,
                user_type=user_type,
                user_id=user_id,
                user_name=user_name,
                page_path=page_path,
                page_title=page_title,
                duration_seconds=duration_delta,
                entered_at=now,
                last_seen_at=now,
            )
            db.session.add(ev)
        db.session.commit()
        return jsonify({"success": True}), 200
    except Exception:
        db.session.rollback()
        return jsonify({"success": False}), 200
