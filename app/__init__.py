# ==============================================================================
# الوظيفة الأساسية للملف: إعداد تطبيق فلاسك (App Factory) وتهيئة قاعدة البيانات (SQLAlchemy).
# الروابط أو الميزات: دالة create_app() التي تقوم بتسجيل جميع الـ Blueprints لربط مسارات التطبيق.
# المتطلبات الخاصة: يعتمد على Flask, Flask-SQLAlchemy, استيراد النماذج (Models) والـ Blueprints.
# ==============================================================================
from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
import os

db = SQLAlchemy()

def create_app():
    
    base_dir = os.path.abspath(os.path.dirname(os.path.dirname(__file__)))
    template_dir = os.path.join(base_dir, 'templates')
    
    app = Flask(__name__,template_folder=os.path.join(base_dir, 'templates'),static_folder=os.path.join(base_dir, 'static'))
    env = os.environ.get('FLASK_ENV', 'development')
    if env == 'production':
        app.config.from_object('config.ProductionConfig')
        secret_key = os.environ.get('SECRET_KEY')
        insecure_keys = {'default-secret-key-for-dev', 'faeda-jobs-secret-key-2026', 'your_secret_key_here', ''}
        if not secret_key or secret_key in insecure_keys:
            raise RuntimeError(
                "CRITICAL SECURITY CONFIGURATION ERROR: Production deployment requires an explicit, "
                "cryptographically secure SECRET_KEY set in the environment variables."
            )
        app.config['SECRET_KEY'] = secret_key
    else:
        app.config.from_object('config.DevelopmentConfig')
    
    db.init_app(app)

    from services.csrf_protect import init_csrf
    csrf = init_csrf(app)

    from services.rate_limiter import init_rate_limiter
    rate_limiter = init_rate_limiter(app)

    allowed_origins = []
    for raw_env in (
        os.environ.get('FRONTEND_ORIGIN', ''),
        os.environ.get('ALLOWED_ORIGINS', ''),
        os.environ.get('RENDER_EXTERNAL_URL', ''),
    ):
        for origin in raw_env.split(','):
            cleaned = origin.strip().rstrip('/')
            if cleaned and cleaned not in allowed_origins:
                allowed_origins.append(cleaned)

    if env == 'production':
        cors_origins = allowed_origins
    else:
        cors_origins = allowed_origins + [
            r"^https?://localhost(:\d+)?$",
            r"^https?://127\.0\.0\.1(:\d+)?$",
        ]

    CORS(
        app,
        resources={r"/*": {"origins": cors_origins}},
        supports_credentials=True,
        methods=["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
        allow_headers=["Content-Type", "Authorization", "Accept", "X-Requested-With", "Origin", "X-CSRFToken", "X-CSRF-Token", "X-CSRF-TOKEN", "X-XSRF-TOKEN"]
    )

    with app.app_context():
        # استيراد النماذج (Models) ليتعرف عليها SQLAlchemy
        from services.customer import Customers
        from services.message import Message
        from services.admin import Admin
        from services.company import Company
        from services.job import Jobs
        from services.teams import Teams
        from services.report import Report
        from services.audit_log import AuditLog
        from services.subscription import SubscriptionPlan, Subscription, Payment
        from services.system_settings import SystemSetting
        from services.job_category import JobCategory
        from services.university import (
            University, UniversityDepartment, AcademicVerification,
            UniversityThesisCampaign, UniversityIncubatorVenture,
            CoopTrainingSupervision, ProfessorSupervisionSchedule
        )
        from services.chat import Conversation, ConversationParticipant, ChatMessage
        from services.campaign import (
            Campaign, CampaignCandidate, CampaignJob,
            CampaignLike, CampaignComment, CampaignShare,
            CampaignSave, CampaignView, Notification,
            CampaignContent
        )
        from services.market_insights import MarketInsight, CandidateMarketInsight
        from services.interview import Interview, MeetingMessage, MeetingSignal
        from services.marketing_asset import MarketingContent, MarketingDesign, SitePageBlock, seed_default_site_blocks
        from services.employee_collaboration import ScientificResearch, EmployeeTask, Department
        from services.analytics import UserLoginEvent, PageVisitEvent
        from services.smart_hardware import SeeratCard, SmartStand, HardwareShipment, StandTapEvent, seed_default_smart_hardware
        from services.mail_box import OfficialMail, seed_default_official_mails
        from services.portal_records import PortalRecord
        
        # استيراد وتسجيل المسارات (Blueprints)
        from app.blueprints.core import core_bp
        from app.blueprints.customers import customer 
        from app.blueprints.companies import company
        from app.blueprints.jobs import job
        from app.blueprints.messages import messages_routes 
        from app.blueprints.admin import admin_bp
        from app.blueprints.admin_v1 import admin_v1_bp
        from app.blueprints.chat import chat_bp
        from app.blueprints.chat_v1 import chat_v1_bp
        from app.blueprints.company_panel import company_panel_bp
        from app.blueprints.universities import university_bp
        from app.blueprints.campaigns_v1 import campaigns_v1_bp
        from app.blueprints.market_insights import market_insights_bp
        from app.blueprints.billing_v1 import billing_v1_bp
        from app.blueprints.interviews import interviews_bp
        from app.blueprints.marketing_v1 import marketing_v1_bp
        from app.blueprints.mail_v1 import mail_v1_bp
        from app.blueprints.portal_v1 import portal_v1_bp
        
        app.register_blueprint(core_bp)
        app.register_blueprint(customer)
        app.register_blueprint(company)
        app.register_blueprint(job)
        app.register_blueprint(messages_routes)
        app.register_blueprint(admin_bp)
        app.register_blueprint(admin_v1_bp)
        app.register_blueprint(chat_bp)
        app.register_blueprint(chat_v1_bp)
        app.register_blueprint(company_panel_bp)
        app.register_blueprint(university_bp)
        app.register_blueprint(campaigns_v1_bp)
        app.register_blueprint(market_insights_bp)
        app.register_blueprint(billing_v1_bp)
        app.register_blueprint(interviews_bp)
        app.register_blueprint(marketing_v1_bp)
        app.register_blueprint(mail_v1_bp)
        app.register_blueprint(portal_v1_bp)
        csrf.exempt(portal_v1_bp)
        
        from services.team_offer import TeamOffer
        from services.teams import TeamOrgNode
        from services.auth_token import process_request_auth
        db.create_all()
        seed_default_site_blocks()
        seed_default_smart_hardware()
        seed_default_official_mails()

        # Safe additive schema migration for existing SQLite/Postgres databases
        try:
            from sqlalchemy import text, inspect as sa_inspect
            insp = sa_inspect(db.engine)
            if 'admin' in insp.get_table_names():
                cols = {c['name'] for c in insp.get_columns('admin')}
                if 'custom_permissions' not in cols:
                    db.session.execute(text("ALTER TABLE admin ADD COLUMN custom_permissions TEXT"))
                    db.session.commit()
            if 'smart_stands' in insp.get_table_names():
                scols = {c['name'] for c in insp.get_columns('smart_stands')}
                if 'stand_type' not in scols:
                    db.session.execute(text("ALTER TABLE smart_stands ADD COLUMN stand_type VARCHAR(32) NOT NULL DEFAULT 'company'"))
                if 'university_id' not in scols:
                    db.session.execute(text("ALTER TABLE smart_stands ADD COLUMN university_id INTEGER"))
                if 'university_name' not in scols:
                    db.session.execute(text("ALTER TABLE smart_stands ADD COLUMN university_name VARCHAR(128) DEFAULT ''"))
                db.session.commit()
            if 'campaigns' in insp.get_table_names():
                ccols = {c['name'] for c in insp.get_columns('campaigns')}
                if 'team_id' not in ccols:
                    db.session.execute(text("ALTER TABLE campaigns ADD COLUMN team_id INTEGER"))
                if 'team_name' not in ccols:
                    db.session.execute(text("ALTER TABLE campaigns ADD COLUMN team_name VARCHAR(255)"))
                if 'team_logo' not in ccols:
                    db.session.execute(text("ALTER TABLE campaigns ADD COLUMN team_logo VARCHAR(500)"))
                if 'team_member_role' not in ccols:
                    db.session.execute(text("ALTER TABLE campaigns ADD COLUMN team_member_role VARCHAR(180)"))
                db.session.commit()
        except Exception:
            db.session.rollback()

        @app.before_request
        def authenticate_token():
            process_request_auth()

        @app.before_request
        def serve_main_react_spa_for_ui_routes():
            """Route browser GET page requests on React portals (/admin, /login, /register, /company, etc.) to the main React UI instead of legacy Jinja templates."""
            from flask import request
            if request.method != 'GET':
                return None

            path = request.path
            # Never intercept API endpoints, static assets, auth helper endpoints, or CV file downloads
            if path.startswith(('/api/', '/static/', '/assets/', '/company/download_cv/', '/company/view_cv/')):
                return None
            if path in ('/logout', '/redirects'):
                return None

            exact_spa_paths = {'/login', '/register', '/forgot-password', '/reset-password'}
            prefix_spa_paths = ('/admin', '/auth', '/candidate', '/company', '/university', '/meeting', '/card', '/c/', '/stand', '/s/')
            matches_exact = path in exact_spa_paths
            matches_prefix = any(path == p.rstrip('/') or path.startswith(p.rstrip('/') + '/') for p in prefix_spa_paths)
            if matches_exact or matches_prefix:
                from app.blueprints.core import serve_spa_index
                spa = serve_spa_index()
                if spa is not None:
                    return spa
            return None

        @app.after_request
        def enforce_security_and_cors_headers(response):
            from flask import request
            from urllib.parse import urlparse
            origin = request.headers.get('Origin')
            if origin:
                norm_origin = origin.strip().rstrip('/')
                parsed = urlparse(norm_origin)
                is_local_dev = (
                    env != 'production'
                    and parsed.scheme in ('http', 'https')
                    and parsed.hostname in ('localhost', '127.0.0.1')
                )
                is_allowed = (
                    app.config.get('TESTING')
                    or norm_origin in allowed_origins
                    or is_local_dev
                )
                if is_allowed:
                    response.headers['Access-Control-Allow-Origin'] = norm_origin
                    response.headers['Access-Control-Allow-Credentials'] = 'true'
                    response.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization, Accept, X-Requested-With, Origin, X-CSRFToken, X-CSRF-Token, X-CSRF-TOKEN, X-XSRF-TOKEN'
                    response.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, OPTIONS, PATCH'
                    response.headers['Access-Control-Max-Age'] = '86400'
                    vary = response.headers.get('Vary', '')
                    if 'Origin' not in vary:
                        response.headers['Vary'] = f"{vary}, Origin".strip(', ')
                else:
                    response.headers.pop('Access-Control-Allow-Origin', None)
                    response.headers.pop('Access-Control-Allow-Credentials', None)

            # OWASP Hardened Security Headers
            response.headers['X-Content-Type-Options'] = 'nosniff'
            response.headers['X-Frame-Options'] = 'SAMEORIGIN'
            response.headers['X-XSS-Protection'] = '1; mode=block'
            response.headers['Referrer-Policy'] = 'strict-origin-when-cross-origin'

            # Set XSRF-TOKEN cookie for client-side JavaScript / Single Page Applications
            if app.config.get('WTF_CSRF_ENABLED', True):
                from flask_wtf.csrf import generate_csrf
                if 'XSRF-TOKEN' not in request.cookies:
                    try:
                        token = generate_csrf()
                        response.set_cookie(
                            'XSRF-TOKEN',
                            token,
                            samesite=app.config.get('SESSION_COOKIE_SAMESITE', 'Lax'),
                            secure=app.config.get('SESSION_COOKIE_SECURE', False),
                            httponly=False
                        )
                    except Exception:
                        pass

            return response


        @app.before_request
        def check_maintenance():
            from flask import request, render_template
            # Allow static files
            if request.endpoint == 'static':
                return
            # Allow admin panel routes to function normally
            if request.endpoint and request.endpoint.startswith('admin.'):
                return
            # Allow support routes so users can contact support during maintenance
            if request.endpoint in ['core.support', 'core.support_ticket', 'core.track_ticket']:
                return
            
            try:
                # If maintenance mode is active, render the dedicated page
                if SystemSetting.is_maintenance_mode():
                    return render_template('new_design/maintenance.html'), 503
            except Exception:
                pass

        @app.context_processor
        def inject_system_settings():
            try:
                settings = SystemSetting.get_all_settings()
                return dict(system_settings=settings)
            except Exception:
                return dict(system_settings={})

        @app.errorhandler(500)
        @app.errorhandler(Exception)
        def handle_internal_error(error):
            from werkzeug.exceptions import HTTPException
            if isinstance(error, HTTPException) and error.code != 500:
                return error

            from flask import jsonify
            origin = os.environ.get('FRONTEND_ORIGIN', 'http://localhost:5173')
            response = jsonify({
                "error": "Internal Server Error",
                "message": str(error) if app.debug else "An unexpected error occurred."
            })
            response.status_code = 500
            response.headers["Access-Control-Allow-Origin"] = origin
            return response
        # Initialize Market Data Background Scheduler (30-day recurring updates)
        try:
            from services.market_data_scheduler import init_market_data_scheduler
            init_market_data_scheduler(app)
        except Exception as e:
            app.logger.warning("Could not initialize Market Data Scheduler: %s", e)

    return app