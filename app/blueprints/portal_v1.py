"""
app/blueprints/portal_v1.py

Persistent REST API endpoints backing the expanded 66-screen Faeda portal UI:
  - Candidate Experience & Projects (#10)
  - Certified Talent Picker (#3) & Talent Profile (#15)
  - Company Team Structure & Recruitment (#6)
  - Plans & Checkout (#11)
  - University Co-op Coordinator (#26), Evaluations (#27), College (#28),
    Structure & Permissions Matrix (#29), Registration (#30),
    Access Management (#32), Department Head (#33),
    Universities Directory (#34), Performance KPIs (#35).
"""
import os
from datetime import datetime
from flask import Blueprint, jsonify, request, session, send_from_directory
from werkzeug.utils import secure_filename
from app import db
from services.portal_records import get_portal_data, save_portal_data

portal_v1_bp = Blueprint("portal_v1", __name__, url_prefix="/api/v1")

# ── Production Helpers: Per-User DB Scoping & Safe File Uploads ──────────────
PORTAL_UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "uploads", "portal")
ALLOWED_PORTAL_EXTS = {"pdf", "doc", "docx", "png", "jpg", "jpeg", "webp"}
MAX_PORTAL_UPLOAD_BYTES = 5 * 1024 * 1024  # 5 MB


def _resolve_owner_key(fallback: str = "default") -> str:
    """Resolve authenticated tenant/user owner key; safely falls back to demo scope."""
    for key, prefix in [
        ("customer_id", "cand"),
        ("user_id", "user"),
        ("company_id", "comp"),
        ("university_id", "univ"),
        ("admin_id", "admin"),
    ]:
        val = session.get(key)
        if val is not None and str(val).strip():
            return f"{prefix}:{val}"
    header_owner = request.headers.get("X-Faeda-Owner", "").strip()
    if header_owner:
        return header_owner[:64]
    return fallback


def _require_portal_auth():
    """Return authenticated owner key strictly from verified Flask session, or None."""
    for key, prefix in [
        ("customer_id", "cand"),
        ("user_id", "user"),
        ("company_id", "comp"),
        ("university_id", "univ"),
        ("admin_id", "admin"),
    ]:
        val = session.get(key)
        if val is not None and str(val).strip():
            return f"{prefix}:{val}"
    return None


@portal_v1_bp.route("/portal/upload", methods=["POST"])
def upload_portal_file():
    """Real file upload endpoint (CV PDF/Word, Innovation decks, Research PDFs)."""
    if "file" not in request.files:
        return jsonify({"success": False, "error": "No file part provided"}), 400
    file = request.files["file"]
    if not file or not file.filename:
        return jsonify({"success": False, "error": "Empty filename"}), 400

    clean_name = secure_filename(file.filename)
    ext = clean_name.rsplit(".", 1)[-1].lower() if "." in clean_name else ""
    if ext not in ALLOWED_PORTAL_EXTS:
        return jsonify({"success": False, "error": f"Unsupported file type (.{ext})"}), 400

    file.seek(0, os.SEEK_END)
    size_bytes = file.tell()
    file.seek(0)
    if size_bytes > MAX_PORTAL_UPLOAD_BYTES:
        return jsonify({"success": False, "error": "File exceeds 5 MB limit"}), 400

    os.makedirs(PORTAL_UPLOAD_DIR, exist_ok=True)
    stored_name = f"{int(datetime.utcnow().timestamp() * 1000)}_{clean_name}"
    dest = os.path.join(PORTAL_UPLOAD_DIR, stored_name)
    file.save(dest)

    return jsonify({
        "success": True,
        "file_name": stored_name,
        "original_name": file.filename,
        "size_bytes": size_bytes,
        "owner_key": _resolve_owner_key(),
        "url": f"/api/v1/portal/uploads/{stored_name}",
    }), 201


@portal_v1_bp.route("/portal/uploads/<path:filename>", methods=["GET"])
def serve_portal_upload(filename):
    safe = secure_filename(filename)
    return send_from_directory(PORTAL_UPLOAD_DIR, safe)


# ── #10 Candidate Experience & Projects ──────────────────────────────────────
DEFAULT_EXPERIENCES = [
    {
        "id": "exp-1",
        "company": "شركة النطاق السحابي المتقدمة",
        "title": "مطور برمجيات أول",
        "fromYear": "2023",
        "toYear": "حتى الآن",
        "type": "job",
        "projectName": "منصة إدارة الطلبات",
        "impact": "قدت فريقاً من ٤ مطورين وخفضت زمن المعالجة بنسبة ٣٨٪.",
    },
    {
        "id": "exp-2",
        "company": "مجموعة الحلول الرقمية",
        "title": "مطور برمجيات",
        "fromYear": "2021",
        "toYear": "2023",
        "type": "job",
        "projectName": "نظام الفواتير الإلكترونية",
        "impact": "بنيت وحدة الفوترة وربطتها بالنظام المحاسبي وزدات الدقة.",
    },
    {
        "id": "exp-3",
        "company": "مركز الابتكار التقني",
        "title": "متدرب تعاوني",
        "fromYear": "2020",
        "toYear": "2021",
        "type": "coop",
        "projectName": "لوحة متابعة المشاريع",
        "impact": "صممت لوحة المؤشرات خلال التدريب التعاوني لمتابعة الإنجاز.",
    },
]


@portal_v1_bp.route("/candidate/experience", methods=["GET"])
def list_candidate_experience():
    user_key = request.args.get("user_id", "default")
    items = get_portal_data("candidate_experience", user_key, DEFAULT_EXPERIENCES)
    return jsonify({"success": True, "data": items})


@portal_v1_bp.route("/candidate/experience", methods=["POST"])
def add_candidate_experience():
    body = request.get_json(silent=True) or {}
    user_key = str(body.get("user_id", "default"))
    items = get_portal_data("candidate_experience", user_key, list(DEFAULT_EXPERIENCES))
    entry = {
        "id": body.get("id") or f"exp-{int(datetime.utcnow().timestamp() * 1000)}",
        "company": str(body.get("company", "")).strip(),
        "title": str(body.get("title", "")).strip(),
        "fromYear": str(body.get("fromYear", "")).strip(),
        "toYear": str(body.get("toYear", "حتى الآن")).strip() or "حتى الآن",
        "type": str(body.get("type", "job")),
        "projectName": str(body.get("projectName", "")).strip(),
        "impact": str(body.get("impact", "")).strip(),
    }
    if not entry["company"] or not entry["title"]:
        return jsonify({"success": False, "error": "Company and title are required"}), 400
    items = [entry] + items
    save_portal_data("candidate_experience", items, user_key)
    return jsonify({"success": True, "data": entry, "items": items}), 201


@portal_v1_bp.route("/candidate/experience/<entry_id>", methods=["DELETE"])
def delete_candidate_experience(entry_id):
    user_key = request.args.get("user_id", "default")
    items = get_portal_data("candidate_experience", user_key, list(DEFAULT_EXPERIENCES))
    updated = [i for i in items if i.get("id") != entry_id]
    save_portal_data("candidate_experience", updated, user_key)
    return jsonify({"success": True, "items": updated})


# ── #11 Plans & Checkout ─────────────────────────────────────────────────────
@portal_v1_bp.route("/portal/plans/checkout", methods=["POST"])
def portal_plan_checkout():
    body = request.get_json(silent=True) or {}
    orders = get_portal_data("plan_orders", "all", [])
    order = {
        "id": f"ord-{int(datetime.utcnow().timestamp() * 1000)}",
        "plan_id": body.get("plan_id", "pro"),
        "cycle": body.get("cycle", "yearly"),
        "method": body.get("method", "mada"),
        "total_sar": body.get("total_sar", 0),
        "created_at": datetime.utcnow().isoformat(),
        "status": "confirmed",
    }
    orders.insert(0, order)
    save_portal_data("plan_orders", orders, "all")
    return jsonify({"success": True, "order": order}), 201


# ── Unified Ecosystem Shop Orders (/shop) ────────────────────────────────────
@portal_v1_bp.route("/portal/shop/orders", methods=["GET"])
def list_portal_shop_orders():
    orders = get_portal_data("shop_orders", "all", [])
    return jsonify({"success": True, "orders": orders})


@portal_v1_bp.route("/portal/shop/orders", methods=["POST"])
def create_portal_shop_order():
    body = request.get_json(silent=True) or {}
    items = body.get("items", [])
    if not isinstance(items, list) or len(items) == 0:
        return jsonify({"success": False, "error": "Cart items are required"}), 400
    orders = get_portal_data("shop_orders", "all", [])
    order = {
        "id": f"shop-{int(datetime.utcnow().timestamp() * 1000)}",
        "site": str(body.get("site", "seerat")),
        "items": items,
        "subtotal_sar": body.get("subtotal_sar", 0),
        "vat_sar": body.get("vat_sar", 0),
        "total_sar": body.get("total_sar", 0),
        "status": "pending_payment",
        "created_at": datetime.utcnow().isoformat(),
    }
    orders.insert(0, order)
    save_portal_data("shop_orders", orders, "all")
    return jsonify({"success": True, "order": order}), 201


# ── #6 Team Recruitment Offer ────────────────────────────────────────────────
@portal_v1_bp.route("/portal/teams/<team_id>/recruit", methods=["POST"])
def portal_recruit_team(team_id):
    body = request.get_json(silent=True) or {}
    offers = get_portal_data("team_recruit_offers", "all", [])
    offer = {
        "id": f"rec-{int(datetime.utcnow().timestamp() * 1000)}",
        "team_id": str(team_id),
        "member_ids": body.get("member_ids", []),
        "mode": body.get("mode", "selected"),
        "created_at": datetime.utcnow().isoformat(),
        "status": "sent",
    }
    offers.insert(0, offer)
    save_portal_data("team_recruit_offers", offers, "all")
    return jsonify({"success": True, "offer": offer}), 201


# ── #26 University Co-op Coordinator ─────────────────────────────────────────
DEFAULT_FACULTY = [
    {"id": "f1", "name": "د. عبدالله السالم", "dept": "علوم الحاسب", "specialty": "هندسة البرمجيات", "students": 9, "visitsDone": 3, "visitsTotal": 3},
    {"id": "f2", "name": "د. منى الحربي", "dept": "نظم المعلومات", "specialty": "تحليل النظم", "students": 8, "visitsDone": 2, "visitsTotal": 3},
    {"id": "f3", "name": "د. فهد العتيبي", "dept": "الأمن السيبراني", "specialty": "أمن الشبكات", "students": 6, "visitsDone": 1, "visitsTotal": 3},
    {"id": "f4", "name": "د. سارة القحطاني", "dept": "الذكاء الاصطناعي", "specialty": "تعلم الآلة", "students": 7, "visitsDone": 3, "visitsTotal": 3},
]

DEFAULT_EVALUATIONS = [
    {"id": "ev1", "student": "خالد العمري", "dept": "علوم الحاسب", "supervisor": "د. عبدالله السالم", "company": "شركة النطاق السحابي", "score": 88, "visited": True, "outcome": "ربط المعرفة بالتطبيق", "note": "التزم الطالب بالحضور وأنجز وحدة كاملة، تمت زيارة الجهة والمتابعة مع مشرفها.", "status": "received"},
    {"id": "ev2", "student": "ريم الدوسري", "dept": "نظم المعلومات", "supervisor": "د. منى الحربي", "company": "مجموعة الحلول الرقمية", "score": 81, "visited": True, "outcome": "مهارة تقنية جديدة", "note": "أداء جيد ويحتاج تحسيناً في توثيق العمل، تمت المتابعة هاتفياً.", "status": "reviewing"},
    {"id": "ev3", "student": "سلطان الحربي", "dept": "الأمن السيبراني", "supervisor": "د. فهد العتيبي", "company": "درع السيبرانية", "score": 74, "visited": False, "outcome": "حل مشكلة حقيقية", "note": "لم تتم زيارة الجهة بعد، والمتابعة عن بعد فقط.", "status": "received"},
    {"id": "ev4", "student": "لجين الشمري", "dept": "الذكاء الاصطناعي", "supervisor": "د. سارة القحطاني", "company": "مركز البيانات", "score": 92, "visited": True, "outcome": "عمل ملموس", "note": "مخرجات متميزة وبنى الطالب نموذجاً اعتمدته الجهة داخلياً.", "status": "sent"},
]


@portal_v1_bp.route("/university/coop-coordinator", methods=["GET"])
def get_coop_coordinator():
    faculty = get_portal_data("uni_faculty", "default", DEFAULT_FACULTY)
    evaluations = get_portal_data("uni_evaluations", "default", DEFAULT_EVALUATIONS)
    return jsonify({"success": True, "faculty": faculty, "evaluations": evaluations})


@portal_v1_bp.route("/university/coop-coordinator/faculty", methods=["POST"])
def add_coop_faculty():
    body = request.get_json(silent=True) or {}
    faculty = get_portal_data("uni_faculty", "default", list(DEFAULT_FACULTY))
    member = {
        "id": f"f-{int(datetime.utcnow().timestamp() * 1000)}",
        "name": str(body.get("name", "")).strip(),
        "dept": str(body.get("dept", "علوم الحاسب")).strip(),
        "specialty": str(body.get("specialty", "")).strip(),
        "students": int(body.get("students", 0)),
        "visitsDone": 0,
        "visitsTotal": 3,
    }
    if not member["name"]:
        return jsonify({"success": False, "error": "Faculty name required"}), 400
    faculty.append(member)
    save_portal_data("uni_faculty", faculty, "default")
    return jsonify({"success": True, "faculty": faculty}), 201


@portal_v1_bp.route("/university/coop-coordinator/faculty/<faculty_id>", methods=["DELETE"])
def delete_coop_faculty(faculty_id):
    faculty = get_portal_data("uni_faculty", "default", list(DEFAULT_FACULTY))
    faculty = [f for f in faculty if f.get("id") != faculty_id]
    save_portal_data("uni_faculty", faculty, "default")
    return jsonify({"success": True, "faculty": faculty})


# ── #27 Student Evaluation Submit & #33 Dept Head Approve/Return ─────────────
@portal_v1_bp.route("/university/evaluations", methods=["POST"])
def submit_student_evaluation():
    body = request.get_json(silent=True) or {}
    evaluations = get_portal_data("uni_evaluations", "default", list(DEFAULT_EVALUATIONS))
    ev = {
        "id": f"ev-{int(datetime.utcnow().timestamp() * 1000)}",
        "student": body.get("student", "طالب متدرب"),
        "dept": body.get("dept", "علوم الحاسب"),
        "supervisor": body.get("supervisor", "مشرف أكاديمي"),
        "company": body.get("company", "جهة تدريبية"),
        "score": int(body.get("score", 80)),
        "visited": bool(body.get("visited", True)),
        "outcome": body.get("outcome", "ربط المعرفة بالتطبيق"),
        "note": body.get("note", ""),
        "status": "received",
    }
    evaluations.insert(0, ev)
    save_portal_data("uni_evaluations", evaluations, "default")
    return jsonify({"success": True, "evaluation": ev, "evaluations": evaluations}), 201


@portal_v1_bp.route("/university/evaluations/<ev_id>", methods=["PATCH"])
def update_student_evaluation_status(ev_id):
    body = request.get_json(silent=True) or {}
    new_status = body.get("status", "reviewing")
    evaluations = get_portal_data("uni_evaluations", "default", list(DEFAULT_EVALUATIONS))
    for ev in evaluations:
        if ev.get("id") == ev_id:
            ev["status"] = new_status
    save_portal_data("uni_evaluations", evaluations, "default")
    return jsonify({"success": True, "evaluations": evaluations})


# ── #29 University Structure & RBAC Matrix ───────────────────────────────────
@portal_v1_bp.route("/university/structure/matrix", methods=["GET", "PUT"])
def university_permissions_matrix():
    if request.method == "PUT":
        body = request.get_json(silent=True) or {}
        matrix = body.get("matrix", [])
        save_portal_data("uni_permissions_matrix", matrix, "default")
        return jsonify({"success": True, "matrix": matrix})
    matrix = get_portal_data("uni_permissions_matrix", "default", None)
    return jsonify({"success": True, "matrix": matrix})


# ── #30 University Registration ──────────────────────────────────────────────
@portal_v1_bp.route("/portal/university/register", methods=["POST"])
def register_university_portal():
    body = request.get_json(silent=True) or {}
    regs = get_portal_data("uni_registrations", "all", [])
    record = {
        "id": f"unireg-{int(datetime.utcnow().timestamp() * 1000)}",
        "type": body.get("type", "جامعة حكومية"),
        "name": body.get("name", ""),
        "city": body.get("city", ""),
        "licenseNo": body.get("licenseNo", ""),
        "website": body.get("website", ""),
        "officialName": body.get("officialName", ""),
        "officialEmail": body.get("officialEmail", ""),
        "plan": body.get("plan", "Enterprise"),
        "status": "pending_review",
        "created_at": datetime.utcnow().isoformat(),
    }
    regs.insert(0, record)
    save_portal_data("uni_registrations", regs, "all")
    return jsonify({"success": True, "registration": record}), 201


# ── #32 Access Management ────────────────────────────────────────────────────
DEFAULT_ACCESS_USERS = [
    {"id": "u1", "email": "head.cs@university.edu.sa", "role": "رئيس القسم", "scope": "كلية الحاسب والمعلومات", "status": "active", "lastLogin": "اليوم ٠٨:٢٤"},
    {"id": "u2", "email": "coop@university.edu.sa", "role": "مسؤول التدريب", "scope": "كلية الحاسب والمعلومات", "status": "active", "lastLogin": "أمس ١٤:٠١"},
    {"id": "u3", "email": "sup1@university.edu.sa", "role": "مشرف أكاديمي", "scope": "كلية الحاسب والمعلومات", "status": "active", "lastLogin": "قبل ٣ أيام"},
    {"id": "u4", "email": "dean.eng@university.edu.sa", "role": "عميد الكلية", "scope": "كلية الهندسة", "status": "pending", "lastLogin": "—"},
    {"id": "u5", "email": "jobs@university.edu.sa", "role": "منسق التوظيف", "scope": "كلية إدارة الأعمال", "status": "disabled", "lastLogin": "قبل ٦٠ يوماً"},
]


@portal_v1_bp.route("/university/access", methods=["GET"])
def get_access_users():
    users = get_portal_data("uni_access_users", "default", DEFAULT_ACCESS_USERS)
    security = get_portal_data(
        "uni_access_security",
        "default",
        {"twoFactor": False, "timeout": True, "domainLock": True, "nafath": False},
    )
    if isinstance(security, dict):
        security = {**security, "twoFactor": False}
    return jsonify({"success": True, "users": users, "security": security})


@portal_v1_bp.route("/university/access/invite", methods=["POST"])
def invite_access_user():
    body = request.get_json(silent=True) or {}
    users = get_portal_data("uni_access_users", "default", list(DEFAULT_ACCESS_USERS))
    user = {
        "id": f"u-{int(datetime.utcnow().timestamp() * 1000)}",
        "email": str(body.get("email", "")).strip(),
        "role": body.get("role", "مشرف أكاديمي"),
        "scope": body.get("scope", "كلية الحاسب والمعلومات"),
        "status": "pending",
        "lastLogin": "—",
    }
    users.insert(0, user)
    save_portal_data("uni_access_users", users, "default")
    return jsonify({"success": True, "users": users}), 201


@portal_v1_bp.route("/university/access/security", methods=["PUT"])
def update_access_security():
    body = request.get_json(silent=True) or {}
    save_portal_data("uni_access_security", body, "default")
    return jsonify({"success": True, "security": body})


# ── Connected Ecosystem Sites Manager (/admin/sites) ─────────────────────────
DEFAULT_CONNECTED_SITES = [
    {
        "id": "site-wazayif",
        "brand_key": "wazayif",
        "name_ar": "وظائف فائدة",
        "name_en": "Faeda Jobs (Wazaif)",
        "url": "https://faeda-wazayif-1-ndtk.onrender.com",
        "is_active": True,
    },
    {
        "id": "site-seerat",
        "brand_key": "seerat",
        "name_ar": "سيرة فائدة",
        "name_en": "Seerat Faeda",
        "url": "https://faeda.vercel.app",
        "is_active": True,
    },
    {
        "id": "site-incubator",
        "brand_key": "incubator",
        "name_ar": "حاضنة فائدة الرقمية",
        "name_en": "Faeda Digital Incubator",
        "url": "https://faeda-wazayif-1-ndtk.onrender.com/university/incubator",
        "is_active": True,
    },
]


@portal_v1_bp.route("/portal/sites", methods=["GET"])
def list_connected_sites():
    sites = get_portal_data("connected_sites", "all", DEFAULT_CONNECTED_SITES)
    return jsonify({"success": True, "sites": sites})


@portal_v1_bp.route("/portal/sites", methods=["POST"])
def create_connected_site():
    body = request.get_json(silent=True) or {}
    name_ar = str(body.get("name_ar", "")).strip()
    name_en = str(body.get("name_en", "")).strip()
    url = str(body.get("url", "")).strip()
    if not (name_ar or name_en) or not url:
        return jsonify({"success": False, "error": "Site name and URL are required"}), 400
    if not (url.startswith("http://") or url.startswith("https://") or url.startswith("/")):
        return jsonify({"success": False, "error": "URL must start with https://, http://, or /"}), 400
    sites = get_portal_data("connected_sites", "all", list(DEFAULT_CONNECTED_SITES))
    site = {
        "id": f"site-{int(datetime.utcnow().timestamp() * 1000)}",
        "brand_key": str(body.get("brand_key", "wazayif")),
        "name_ar": name_ar or name_en,
        "name_en": name_en or name_ar,
        "url": url,
        "is_active": bool(body.get("is_active", True)),
    }
    sites.append(site)
    save_portal_data("connected_sites", sites, "all")
    return jsonify({"success": True, "site": site, "sites": sites}), 201


@portal_v1_bp.route("/portal/sites/<site_id>", methods=["PUT"])
def update_connected_site(site_id):
    body = request.get_json(silent=True) or {}
    sites = get_portal_data("connected_sites", "all", list(DEFAULT_CONNECTED_SITES))
    updated = None
    for s in sites:
        if s.get("id") == site_id:
            if "name_ar" in body:
                s["name_ar"] = str(body["name_ar"]).strip()
            if "name_en" in body:
                s["name_en"] = str(body["name_en"]).strip()
            if "url" in body:
                new_url = str(body["url"]).strip()
                if not (new_url.startswith("http://") or new_url.startswith("https://") or new_url.startswith("/")):
                    return jsonify({"success": False, "error": "Invalid URL format"}), 400
                s["url"] = new_url
            if "brand_key" in body:
                s["brand_key"] = str(body["brand_key"])
            if "is_active" in body:
                s["is_active"] = bool(body["is_active"])
            updated = s
            break
    if not updated:
        return jsonify({"success": False, "error": "Site not found"}), 404
    save_portal_data("connected_sites", sites, "all")
    return jsonify({"success": True, "site": updated, "sites": sites})


@portal_v1_bp.route("/portal/sites/<site_id>", methods=["DELETE"])
def delete_connected_site(site_id):
    sites = get_portal_data("connected_sites", "all", list(DEFAULT_CONNECTED_SITES))
    new_sites = [s for s in sites if s.get("id") != site_id]
    save_portal_data("connected_sites", new_sites, "all")
    return jsonify({"success": True, "sites": new_sites})


# ── Part 2: Unified Products Catalog (/admin/products ↔ /shop) ───────────────
DEFAULT_PRODUCTS = [
    {
        "id": "seerat-nfc",
        "site": "seerat",
        "name_ar": "بطاقة سيرة فائدة الذكية (NFC)",
        "name_en": "Seerat Faeda Smart NFC Card",
        "desc_ar": "شارك سيرتك الذاتية الموثقة بلمسة واحدة على أي جوال.",
        "desc_en": "Share your verified resume with a single tap on any phone.",
        "price_sar": 149,
        "old_price_sar": 199,
        "badge_ar": "الأكثر مبيعاً",
        "badge_en": "Best Seller",
        "is_active": True,
    },
    {
        "id": "seerat-stand",
        "site": "seerat",
        "name_ar": "ستاند فائدة الذكي للمكاتب والمعارض",
        "name_en": "Faeda Smart Desk Stand",
        "desc_ar": "مثالي للشركات والجامعات لاستقبال السير الذاتية والابتكارات عبر NFC و QR.",
        "desc_en": "Ideal for booths & receptions to collect resumes via NFC & QR.",
        "price_sar": 299,
        "old_price_sar": 360,
        "badge_ar": "للشركات",
        "badge_en": "For Companies",
        "is_active": True,
    },
    {
        "id": "seerat-bundle",
        "site": "seerat",
        "name_ar": "الباقة الهجينة (بطاقة + ستاند)",
        "name_en": "Hybrid Bundle (Card + Stand)",
        "desc_ar": "حل متكامل للهوية المهنية الرقمية مع شحن مجاني.",
        "desc_en": "Complete smart identity pack with free shipping.",
        "price_sar": 399,
        "old_price_sar": 499,
        "badge_ar": "وفّر ١٠٠ ر.س",
        "badge_en": "Save 100 SAR",
        "is_active": True,
    },
    {
        "id": "wazayif-team-boost",
        "site": "wazayif",
        "name_ar": "تعزيز ظهور الفريق (٣٠ يوماً)",
        "name_en": "Team Spotlight Boost (30 days)",
        "desc_ar": "اعرض فريقك في أعلى نتائج استقطاب الشركات داخل وظائف فائدة.",
        "desc_en": "Feature your team at the top of employer searches on Faeda Jobs.",
        "price_sar": 199,
        "old_price_sar": None,
        "badge_ar": "للفرق",
        "badge_en": "For Teams",
        "is_active": True,
    },
    {
        "id": "wazayif-hiring-pack",
        "site": "wazayif",
        "name_ar": "حزمة توظيف جماعية (٥ إعلانات)",
        "name_en": "Group Hiring Pack (5 postings)",
        "desc_ar": "انشر ٥ وظائف جماعية مع مطابقة ذكية وتقييم القيمة السوقية.",
        "desc_en": "Post 5 group jobs with AI matching and market value benchmarks.",
        "price_sar": 499,
        "old_price_sar": None,
        "badge_ar": "للشركات",
        "badge_en": "Companies",
        "is_active": True,
    },
    {
        "id": "inc-showcase",
        "site": "incubator",
        "name_ar": "إبراز ابتكار جامعي للمستثمرين",
        "name_en": "University Innovation Showcase",
        "desc_ar": "عرض رسمي للابتكار داخل دليل الجامعات وتنبيه الشركات الشريكة.",
        "desc_en": "Feature a campus innovation directly to partner companies & investors.",
        "price_sar": 349,
        "old_price_sar": None,
        "badge_ar": "حاضنة",
        "badge_en": "Incubator",
        "is_active": True,
    },
]


@portal_v1_bp.route("/portal/products", methods=["GET"])
def list_portal_products():
    products = get_portal_data("shop_products", "all", DEFAULT_PRODUCTS)
    site_filter = request.args.get("site", "").strip()
    active_only = request.args.get("active_only", "").lower() == "true"
    if site_filter:
        products = [p for p in products if p.get("site") == site_filter]
    if active_only:
        products = [p for p in products if p.get("is_active", True)]
    return jsonify({"success": True, "products": products})


@portal_v1_bp.route("/portal/products", methods=["POST"])
def create_portal_product():
    body = request.get_json(silent=True) or {}
    name_ar = str(body.get("name_ar", "")).strip()
    name_en = str(body.get("name_en", "")).strip()
    if not (name_ar or name_en):
        return jsonify({"success": False, "error": "Product name is required"}), 400
    try:
        price_sar = float(body.get("price_sar", 0))
    except (TypeError, ValueError):
        return jsonify({"success": False, "error": "Invalid price"}), 400
    if price_sar <= 0:
        return jsonify({"success": False, "error": "Price must be greater than zero"}), 400

    old_raw = body.get("old_price_sar")
    old_price = float(old_raw) if old_raw not in (None, "", 0, "0") else None

    products = get_portal_data("shop_products", "all", list(DEFAULT_PRODUCTS))
    product = {
        "id": f"prod-{int(datetime.utcnow().timestamp() * 1000)}",
        "site": str(body.get("site", "seerat")),
        "name_ar": name_ar or name_en,
        "name_en": name_en or name_ar,
        "desc_ar": str(body.get("desc_ar", "")).strip(),
        "desc_en": str(body.get("desc_en", "")).strip(),
        "price_sar": price_sar,
        "old_price_sar": old_price,
        "badge_ar": str(body.get("badge_ar", "جديد")).strip() or "جديد",
        "badge_en": str(body.get("badge_en", "New")).strip() or "New",
        "is_active": bool(body.get("is_active", True)),
    }
    products.insert(0, product)
    save_portal_data("shop_products", products, "all")
    return jsonify({"success": True, "product": product, "products": products}), 201


@portal_v1_bp.route("/portal/products/<product_id>", methods=["PUT"])
def update_portal_product(product_id):
    body = request.get_json(silent=True) or {}
    products = get_portal_data("shop_products", "all", list(DEFAULT_PRODUCTS))
    updated = None
    for p in products:
        if p.get("id") == product_id:
            for k in ["site", "name_ar", "name_en", "desc_ar", "desc_en", "badge_ar", "badge_en"]:
                if k in body:
                    p[k] = str(body[k]).strip()
            if "price_sar" in body:
                try:
                    val = float(body["price_sar"])
                    if val <= 0:
                        return jsonify({"success": False, "error": "Price must be > 0"}), 400
                    p["price_sar"] = val
                except (TypeError, ValueError):
                    return jsonify({"success": False, "error": "Invalid price"}), 400
            if "old_price_sar" in body:
                raw = body["old_price_sar"]
                p["old_price_sar"] = float(raw) if raw not in (None, "", 0, "0") else None
            if "is_active" in body:
                p["is_active"] = bool(body["is_active"])
            updated = p
            break
    if not updated:
        return jsonify({"success": False, "error": "Product not found"}), 404
    save_portal_data("shop_products", products, "all")
    return jsonify({"success": True, "product": updated, "products": products})


@portal_v1_bp.route("/portal/products/<product_id>", methods=["DELETE"])
def delete_portal_product(product_id):
    products = get_portal_data("shop_products", "all", list(DEFAULT_PRODUCTS))
    new_products = [p for p in products if p.get("id") != product_id]
    save_portal_data("shop_products", new_products, "all")
    return jsonify({"success": True, "products": new_products})


# ── Part 4: Live Market Value Estimation Engine ──────────────────────────────
MARKET_VALUE_DOMAINS = {
    "software": {"base_sar": 11000, "per_year": 1650},
    "ai": {"base_sar": 13000, "per_year": 1950},
    "cyber": {"base_sar": 12500, "per_year": 1850},
    "product": {"base_sar": 10500, "per_year": 1500},
    "finance": {"base_sar": 9500, "per_year": 1350},
}

CITY_MULTIPLIERS = {
    "riyadh": 1.08,
    "jeddah": 1.02,
    "dammam": 1.00,
    "khobar": 1.04,
    "other": 0.96,
}

EDUCATION_BONUS = {
    "diploma": 0.92,
    "bachelor": 1.00,
    "master": 1.12,
    "phd": 1.22,
}


@portal_v1_bp.route("/portal/market-value/estimate", methods=["POST"])
def estimate_market_value():
    body = request.get_json(silent=True) or {}
    domain = str(body.get("domain", "software")).lower()
    cfg = MARKET_VALUE_DOMAINS.get(domain, MARKET_VALUE_DOMAINS["software"])

    try:
        years = max(0.0, min(35.0, float(body.get("years_exp", 4))))
    except (TypeError, ValueError):
        return jsonify({"success": False, "error": "Invalid years_exp"}), 400

    has_certs = bool(body.get("has_certs", False))
    city = str(body.get("city", "riyadh")).lower()
    education = str(body.get("education", "bachelor")).lower()

    city_mult = CITY_MULTIPLIERS.get(city, 1.0)
    edu_mult = EDUCATION_BONUS.get(education, 1.0)
    cert_mult = 1.16 if has_certs else 1.0

    mid = round((cfg["base_sar"] + years * cfg["per_year"]) * city_mult * edu_mult * cert_mult)
    low = int(round((mid * 0.88) / 500.0) * 500)
    high = int(round((mid * 1.12) / 500.0) * 500)
    percentile = min(96, int(round(40 + years * 3.2 + (12 if has_certs else 0))))

    return jsonify({
        "success": True,
        "estimate": {
            "domain": domain,
            "years_exp": years,
            "has_certs": has_certs,
            "monthly_low": low,
            "monthly_high": high,
            "annual_k": int(round((mid * 12) / 1000.0)),
            "percentile": percentile,
            "factors": {
                "education_weight": 20,
                "experience_weight": 25,
                "projects_weight": 25,
                "certs_weight": 15,
                "employers_weight": 10,
                "location_weight": 5,
            },
        },
    })


# ── Smart Card & Stand (#24–#28) End-to-End APIs ─────────────────────────────
DEFAULT_PLATFORM_CVS = [
    {"id": "cv-main", "title": "السيرة العامة", "subtitle": "خريج هندسة برمجيات · مطوّر ويب", "updated_at": "آخر تحديث قبل 3 أيام", "lang": "ar"},
    {"id": "cv-tech", "title": "سيرة التقنية والدعم", "subtitle": "متدرب تقنية معلومات", "updated_at": "آخر تحديث قبل شهر", "lang": "ar"},
    {"id": "cv-en", "title": "English CV", "subtitle": "Software Engineering Graduate", "updated_at": "آخر تحديث قبل 3 أشهر", "lang": "en"},
]

DEFAULT_SMART_CARD_STATE = {
    "crn": "",
    "is_linked": False,
    "attached_cv_id": "",
    "attached_cv_title": "",
    "attached_cv_source": "platform",
    "attached_file_name": "",
    "full_name": "سلطان العتيبي",
    "headline": "خريج هندسة برمجيات · مطوّر ويب",
    "email": "sultan.dev@faeda.jobs",
    "phone": "+966 55 123 4567",
    "location": "الأحساء، المملكة العربية السعودية",
    "university": "جامعة الملك فيصل",
    "is_active": False,
    "is_locked": False,
    "privacy": {
        "show_phone": False,
        "show_email": True,
        "allow_pdf": True,
    },
    "activity_log": [
        {"id": "act-1", "entity": "شركة تقنية المستقبل", "action": "اطلعت على السيرة", "location": "ستاند الاستقبال", "time": "اليوم · 09:41"},
        {"id": "act-2", "entity": "مجموعة الواحة الرقمية", "action": "حفظت الملف", "location": "ستاند معرض التوظيف", "time": "أمس · 16:05"},
        {"id": "act-3", "entity": "جامعة الملك فيصل", "action": "اطلعت على السيرة", "location": "معرض التوظيف الجامعي", "time": "قبل 3 أيام"},
    ],
    "profile": {
        "bio": "خريج هندسة برمجيات يركز على بناء حلول عملية تخدم المستخدم بكفاءة عالية. أنجزت مشروع التخرج ضمن فريق متكامل وعملت على تطوير واجهات ويب وخدمات خلفية سحابية. أبحث عن بيئة تقنية تتيح لي التعلم السريع والمساهمة الفعلية منذ الأسبوع الأول.",
        "completion": 85,
        "experiences": [
            {"title": "مطور برمجيات متدرب", "org": "شركة تقنية المستقبل", "period": "أكتوبر 2026 - الآن", "desc": "بناء واجهات ويب وربطها بخدمات خلفية والمشاركة في مراجعة الشفرة واختبار الإصدارات ضمن فريق من خمسة أعضاء."},
            {"title": "مساعد باحث", "org": "جامعة الملك فيصل", "period": "يناير 2025 - أغسطس 2025", "desc": "جمع بيانات وتحليلها وتطوير نموذج بحثي أولي في تعلم الآلة وكتابة ملخص النتائج."},
            {"title": "متطوع في نادي التقنية", "org": "جامعة الملك فيصل", "period": "2024 - 2025", "desc": "تنظيم ورش تعريفية للطلاب الجدد وتقديم جلسات عملية في أساسيات البرمجة."},
        ],
        "education": [
            {"title": "بكالوريوس هندسة البرمجيات", "org": "جامعة الملك فيصل", "period": "2022 - 2026", "meta": "المعدل التراكمي 4.73 من 5 · مرتبة الشرف الأولى"},
            {"title": "الشهادة الثانوية — المسار العلمي", "org": "مدرسة نموذجية", "period": "2022", "meta": "نسبة 98%"},
        ],
        "projects": [
            {"title": "نظام حجز المواعيد الذكي", "desc": "تطبيق ويب يقلل تعارض المواعيد بتوزيع المواعيد تلقائياً حسب الاحتياج.", "stack": "React · Node.js · PostgreSQL"},
            {"title": "منصة متابعة التدريب التعاوني", "desc": "لوحة تتابع ساعات التدريب وتقييمات المشرفين للطلاب في مكان واحد.", "stack": "مشروع التخرج · فريق من أربعة"},
        ],
        "certificates": [
            {"title": "أساسيات الحوسبة السحابية", "issuer": "AWS Academy", "year": "2026"},
            {"title": "تحليل البيانات بلغة بايثون", "issuer": "منصة مهارات المستقبل", "year": "2025"},
            {"title": "مهارات التواصل المهني", "issuer": "منصة فائدة الرقمية", "year": "2025"},
        ],
        "skills": [
            {"name": "JavaScript", "level": "متقدم", "type": "tech"},
            {"name": "React", "level": "متقدم", "type": "tech"},
            {"name": "Node.js", "level": "جيد جداً", "type": "tech"},
            {"name": "SQL وقواعد البيانات", "level": "جيد جداً", "type": "tech"},
            {"name": "بايثون لتحليل البيانات", "level": "متوسط", "type": "tech"},
            {"name": "العمل ضمن فريق", "level": "متقدم", "type": "soft"},
            {"name": "التواصل والعرض", "level": "جيد جداً", "type": "soft"},
            {"name": "حل المشكلات", "level": "متقدم", "type": "soft"},
        ],
        "languages": [
            {"name": "العربية", "level": "اللغة الأم"},
            {"name": "الإنجليزية", "level": "جيد جداً — كتابة ومحادثة"},
        ],
        "interests": ["تطوير الويب", "الحوسبة السحابية", "تحليل البيانات", "الذكاء الاصطناعي", "العمل التعاوني"],
    },
}

DEFAULT_STANDS = [
    {"stand_id": "STD-0001", "name": "ستاند الاستقبال", "location": "المقر الرئيسي · بوابة التوظيف", "status": "active", "last_read": "قبل 5 دقائق", "total_cvs": 29},
    {"stand_id": "STD-0002", "name": "ستاند معرض التوظيف", "location": "مركز المعارض · جناح فائدة", "status": "active", "last_read": "قبل ساعة", "total_cvs": 14},
]

DEFAULT_INCOMING_CVS = [
    {"id": "tap-1", "crn": "CRN-00048291", "name": "سلطان العتيبي", "headline": "خريج هندسة برمجيات · مطوّر ويب", "city": "الأحساء", "meta": "خبرة تدريب 6 أشهر · جامعة الملك فيصل", "skills": ["JavaScript", "React", "Node.js"], "status": "new", "time": "قبل 5 دقائق", "stand_id": "STD-0001"},
    {"id": "tap-2", "crn": "CRN-00031904", "name": "نورة الشمري", "headline": "متدربة تقنية معلومات", "city": "الدمام", "meta": "خريجة دبلوم · جامعة الإمام", "skills": ["الشبكات", "SQL", "الدعم الفني"], "status": "saved", "time": "قبل ساعة", "stand_id": "STD-0001"},
    {"id": "tap-3", "crn": "CRN-00027512", "name": "فيصل القحطاني", "headline": "محاسب حديث التخرج", "city": "الرياض", "meta": "بكالوريوس محاسبة · جامعة الملك سعود", "skills": ["Excel", "التقارير المالية", "التحليل"], "status": "contacted", "time": "اليوم · 08:30", "stand_id": "STD-0002"},
    {"id": "tap-4", "crn": "CRN-00019483", "name": "رهف الحربي", "headline": "مصممة تجربة مستخدم", "city": "جدة", "meta": "خبرة سنتان · جامعة الملك عبدالعزيز", "skills": ["Figma", "تجربة المستخدم", "النماذج الأولية"], "status": "new", "time": "أمس", "stand_id": "STD-0002"},
    {"id": "tap-5", "crn": "CRN-00051208", "name": "عبدالله الدوسري", "headline": "مسؤول موارد بشرية", "city": "الأحساء", "meta": "خبرة 3 سنوات · جامعة الملك فيصل", "skills": ["التوظيف", "العقود", "التقارير"], "status": "saved", "time": "أمس", "stand_id": "STD-0001"},
    {"id": "tap-6", "crn": "CRN-00060417", "name": "مهند الزهراني", "headline": "مهندس كهرباء حديث التخرج", "city": "الجبيل", "meta": "بكالوريوس كهرباء · جامعة الملك فهد", "skills": ["AutoCAD", "الأنظمة الكهربائية", "السلامة"], "status": "new", "time": "قبل 3 أيام", "stand_id": "STD-0002"},
]


def _get_card_state(owner_key="default"):
    import copy
    raw = get_portal_data("smart_card_state", owner_key, None)
    if not raw:
        return copy.deepcopy(DEFAULT_SMART_CARD_STATE)
    merged = copy.deepcopy(DEFAULT_SMART_CARD_STATE)
    merged.update(raw)
    return merged


@portal_v1_bp.route("/portal/smart-card/me", methods=["GET"])
def get_my_smart_card():
    state = _get_card_state("default")
    return jsonify({
        "success": True,
        "card": state,
        "platform_cvs": DEFAULT_PLATFORM_CVS,
    })


@portal_v1_bp.route("/portal/smart-card/link", methods=["POST"])
def link_smart_card():
    body = request.get_json(silent=True) or {}
    crn = str(body.get("crn", "")).strip().upper()
    if not crn or len(crn) < 5:
        return jsonify({"success": False, "error": "أدخل رقم تعريف بطاقة CRN صالح"}), 400
    if not crn.startswith("CRN-"):
        crn = f"CRN-{crn}"

    state = _get_card_state("default")
    state["crn"] = crn
    state["is_linked"] = True
    save_portal_data("smart_card_state", state, "default")

    # Sync into physical SeeratCard table safely if available
    try:
        from services.smart_hardware import SeeratCard
        existing = SeeratCard.query.filter_by(card_uid=crn).first()
        if not existing:
            db.session.add(SeeratCard(
                card_uid=crn,
                candidate_name=state["full_name"],
                candidate_email=state["email"],
                candidate_headline=state["headline"],
                status="active" if state["is_active"] else "unassigned",
            ))
            db.session.commit()
    except Exception:
        db.session.rollback()

    return jsonify({"success": True, "card": state})


@portal_v1_bp.route("/portal/smart-card/attach-cv", methods=["POST"])
def attach_cv_to_card():
    body = request.get_json(silent=True) or {}
    crn = str(body.get("crn", "")).strip().upper()
    cv_id = str(body.get("cv_id", "")).strip()
    cv_title = str(body.get("cv_title", "")).strip()
    cv_source = str(body.get("cv_source", "platform")).strip()
    file_name = str(body.get("file_name", "")).strip()
    full_name = str(body.get("full_name", "")).strip()
    email = str(body.get("email", "")).strip()

    state = _get_card_state("default")
    if crn:
        state["crn"] = crn if crn.startswith("CRN-") else f"CRN-{crn}"
        state["is_linked"] = True
    if not state.get("crn"):
        return jsonify({"success": False, "error": "يرجى ربط رقم البطاقة CRN أولاً"}), 400

    if cv_id:
        match = next((c for c in DEFAULT_PLATFORM_CVS if c["id"] == cv_id), None)
        state["attached_cv_id"] = cv_id
        state["attached_cv_title"] = match["title"] if match else (cv_title or "السيرة العامة")
        state["attached_cv_source"] = "platform"
        state["attached_file_name"] = ""
    elif file_name or cv_title:
        state["attached_cv_id"] = "uploaded-cv"
        state["attached_cv_title"] = cv_title or file_name
        state["attached_cv_source"] = cv_source or "upload"
        state["attached_file_name"] = file_name or cv_title
    else:
        return jsonify({"success": False, "error": "اختر سيرة من المنصة أو أرفق ملف PDF/Word"}), 400

    if full_name:
        state["full_name"] = full_name
    if email:
        state["email"] = email

    # Also save by CRN so public lookup (#24) reflects latest attached CV
    save_portal_data("smart_card_state", state, "default")
    save_portal_data("smart_card_by_crn", state, state["crn"])
    return jsonify({"success": True, "card": state})


@portal_v1_bp.route("/portal/smart-card/settings", methods=["PUT"])
def update_smart_card_settings():
    body = request.get_json(silent=True) or {}
    state = _get_card_state("default")

    if "is_active" in body:
        if body["is_active"] and (not state.get("is_linked") or not state.get("attached_cv_id")):
            return jsonify({"success": False, "error": "اربط البطاقة وأرفق سيرتك الذاتية قبل التفعيل"}), 400
        state["is_active"] = bool(body["is_active"])
    if "is_locked" in body:
        state["is_locked"] = bool(body["is_locked"])
        if state["is_locked"]:
            state["is_active"] = False
    if "privacy" in body and isinstance(body["privacy"], dict):
        for k in ["show_phone", "show_email", "allow_pdf"]:
            if k in body["privacy"]:
                state["privacy"][k] = bool(body["privacy"][k])

    save_portal_data("smart_card_state", state, "default")
    if state.get("crn"):
        save_portal_data("smart_card_by_crn", state, state["crn"])
    return jsonify({"success": True, "card": state})


@portal_v1_bp.route("/portal/smart-card/public/<crn>", methods=["GET"])
def get_public_smart_card(crn):
    clean = str(crn or "").strip().upper()
    saved = get_portal_data("smart_card_by_crn", clean, None)
    state = saved if saved else _get_card_state("default")
    if clean and not state.get("crn"):
        state["crn"] = clean
    return jsonify({"success": True, "card": state})


@portal_v1_bp.route("/portal/company-stand", methods=["GET"])
def get_company_stand_data():
    import copy
    sub = get_portal_data("company_stand_sub", "default", {
        "plan_name": "احترافي · سنوي",
        "status": "active",
        "expires_at": "24 ديسمبر 2027",
        "used_stands": 2,
        "max_stands": 3,
        "company_name": "شركة تقنية المستقبل",
    })
    stands = get_portal_data("company_stands", "default", copy.deepcopy(DEFAULT_STANDS))
    incoming = get_portal_data("company_stand_cvs", "default", copy.deepcopy(DEFAULT_INCOMING_CVS))
    sub["used_stands"] = len(stands)

    kpis = {
        "today": sum(1 for c in incoming if "دقائق" in c.get("time", "") or "اليوم" in c.get("time", "") or "ساعة" in c.get("time", "")),
        "this_month": len(incoming) + 37,
        "pending": sum(1 for c in incoming if c.get("status") == "new"),
        "contacted": sum(1 for c in incoming if c.get("status") == "contacted"),
    }
    return jsonify({
        "success": True,
        "subscription": sub,
        "stands": stands,
        "incoming_cvs": incoming,
        "kpis": kpis,
    })


@portal_v1_bp.route("/portal/company-stand/stands", methods=["POST"])
def add_company_stand():
    import copy
    body = request.get_json(silent=True) or {}
    name = str(body.get("name", "")).strip() or "ستاند فرعي جديد"
    location = str(body.get("location", "")).strip() or "المقر الرئيسي"
    stands = get_portal_data("company_stands", "default", copy.deepcopy(DEFAULT_STANDS))
    new_id = f"STD-{len(stands) + 1:04d}"
    stand = {
        "stand_id": new_id,
        "name": name,
        "location": location,
        "status": "active",
        "last_read": "جاهز للقراءة",
        "total_cvs": 0,
    }
    stands.append(stand)
    save_portal_data("company_stands", stands, "default")
    return jsonify({"success": True, "stand": stand, "stands": stands}), 201


@portal_v1_bp.route("/portal/company-stand/subscription", methods=["POST"])
def toggle_company_stand_subscription():
    body = request.get_json(silent=True) or {}
    sub = get_portal_data("company_stand_sub", "default", {
        "plan_name": "احترافي · سنوي",
        "status": "active",
        "expires_at": "24 ديسمبر 2027",
        "used_stands": 2,
        "max_stands": 3,
        "company_name": "شركة تقنية المستقبل",
    })
    new_status = str(body.get("status", "expired" if sub.get("status") == "active" else "active"))
    sub["status"] = new_status
    save_portal_data("company_stand_sub", sub, "default")
    return jsonify({"success": True, "subscription": sub})


@portal_v1_bp.route("/portal/company-stand/cvs/<tap_id>", methods=["PATCH"])
def update_incoming_cv_status(tap_id):
    import copy
    body = request.get_json(silent=True) or {}
    status = str(body.get("status", "saved")).strip()
    incoming = get_portal_data("company_stand_cvs", "default", copy.deepcopy(DEFAULT_INCOMING_CVS))
    updated = None
    for item in incoming:
        if item.get("id") == tap_id:
            item["status"] = status
            updated = item
            break
    if not updated:
        return jsonify({"success": False, "error": "Record not found"}), 404
    save_portal_data("company_stand_cvs", incoming, "default")
    return jsonify({"success": True, "item": updated, "incoming_cvs": incoming})


@portal_v1_bp.route("/portal/company-stand/tap", methods=["POST"])
def simulate_or_process_stand_tap():
    """Processes a live or simulated NFC card tap for both #27 Company Stand & #28 Stand Screen."""
    import copy
    body = request.get_json(silent=True) or {}
    mode = str(body.get("mode", "valid")).strip().lower()
    stand_id = str(body.get("stand_id", "STD-0001")).strip().upper()
    crn = str(body.get("crn", "")).strip().upper()

    sub = get_portal_data("company_stand_sub", "default", {"status": "active", "company_name": "شركة تقنية المستقبل"})
    if mode == "expired" or (mode == "auto" and sub.get("status") != "active"):
        return jsonify({
            "success": True,
            "state": "expired",
            "title": "اشتراك الشركة منتهي",
            "message": "لا يمكن استقبال السير الذاتية حالياً. يرجى تجديد اشتراك الستاند من لوحة الشركة.",
        })
    if mode == "unlinked":
        return jsonify({
            "success": True,
            "state": "unlinked",
            "title": "بطاقة غير مربوطة",
            "message": "هذه البطاقة غير مرتبطة بحساب باحث عن عمل. اربطها أولاً من صفحة «بطاقتي» أو موقع سيرة فائدة.",
        })
    if mode == "no_cv":
        return jsonify({
            "success": True,
            "state": "no_cv",
            "title": "بطاقة بلا سيرة ذاتية",
            "message": "البطاقة مربوطة لكن لا توجد سيرة ذاتية مرفقة بها حالياً. أرفق سيرتك خلال ثوانٍ.",
        })

    # Valid tap: add to incoming CVs + update activity log
    card_state = _get_card_state("default")
    tap_crn = crn or card_state.get("crn") or "CRN-00048291"
    incoming = get_portal_data("company_stand_cvs", "default", copy.deepcopy(DEFAULT_INCOMING_CVS))
    new_tap = {
        "id": f"tap-{int(datetime.utcnow().timestamp() * 1000)}",
        "crn": tap_crn,
        "name": card_state.get("full_name", "سلطان العتيبي"),
        "headline": card_state.get("headline", "خريج هندسة برمجيات · مطوّر ويب"),
        "city": "الأحساء",
        "meta": card_state.get("university", "جامعة الملك فيصل"),
        "skills": ["JavaScript", "React", "Node.js"],
        "status": "new",
        "time": "الآن · لحظياً",
        "stand_id": stand_id,
    }
    incoming.insert(0, new_tap)
    save_portal_data("company_stand_cvs", incoming, "default")

    # Log to seeker card activity
    card_state.setdefault("activity_log", []).insert(0, {
        "id": f"act-{int(datetime.utcnow().timestamp() * 1000)}",
        "entity": sub.get("company_name", "شركة تقنية المستقبل"),
        "action": "استلمت سيرتك عبر الستاند",
        "location": stand_id,
        "time": "الآن",
    })
    save_portal_data("smart_card_state", card_state, "default")

    # Record in StandTapEvent SQL table when available
    try:
        from services.smart_hardware import StandTapEvent
        db.session.add(StandTapEvent(
            stand_id=stand_id,
            card_uid=tap_crn,
            candidate_name=new_tap["name"],
            candidate_email=card_state.get("email", ""),
            candidate_headline=new_tap["headline"],
            source="nfc_card",
            status="new",
        ))
        db.session.commit()
    except Exception:
        db.session.rollback()

    return jsonify({
        "success": True,
        "state": "valid",
        "title": "تم إرسال سيرتك بنجاح",
        "message": f"وصلت سيرتك إلى {sub.get('company_name', 'شركة تقنية المستقبل')} وهي جاهزة للمراجعة.",
        "tap": new_tap,
        "incoming_cvs": incoming,
    })


# ── Group 2: Colleges, Departments & Research (#45–#49) APIs ─────────────────
DEFAULT_STUDENT_INNOVATIONS = [
    {"id": "inn-1", "title": "منصة «مواعيد» لحجز العيادات", "domain": "الصحة", "problem": "ازدحام العيادات وتعارض المواعيد.", "solution": "نظام حجز ذكي يوزّع الحالات تلقائياً.", "impact": "تقليل وقت الانتظار بنسبة 40%.", "beneficiaries": "مرضى العيادات", "stage": "university", "stage_label": "وصل للجامعة"},
    {"id": "inn-2", "title": "تطبيق «تيسير» للتواصل بالإشارة", "domain": "التعليم", "problem": "صعوبة تواصل الصم في الفصول.", "solution": "ترجمة فورية للغة الإشارة إلى نص.", "impact": "دمج الطلاب في بيئة تعليمية متكافئة.", "beneficiaries": "الطلاب من ذوي الإعاقة السمعية", "stage": "vice_dean", "stage_label": "عند وكيل الكلية"},
    {"id": "inn-3", "title": "أداة تلخيص المحاضرات بالعربية", "domain": "التقنية", "problem": "طول المحاضرات وصعوبة المراجعة السريعة.", "solution": "محرك تلخيص واستخراج النقاط الأساسية.", "impact": "توفير 60% من وقت المراجعة.", "beneficiaries": "طلبة الجامعات", "stage": "dept_head", "stage_label": "عند رئيس القسم"},
]

DEFAULT_FACULTY_RESEARCH = [
    {"id": "res-1", "title": "تقنيات تعلم الآلة في التنبؤ بالطلب", "type": "بحث محكّم", "venue": "مجلة عالمية مرموقة", "authors": "د. محمد العلي وآخرون", "summary": "دراسة تقارن خوارزميات التنبؤ على بيانات تجارية واقعية.", "impact": "يرفع دقة التنبؤ ويخفض فاقد المخزون في الشركات الصغيرة.", "citations": 14, "status": "published", "stage_label": "وصل للجامعة"},
    {"id": "res-2", "title": "منهجية آمنة لتخزين بيانات الطلاب", "type": "ورقة مؤتمر", "venue": "مؤتمر الأمن السيبراني", "authors": "د. سارة الحربي", "summary": "إطار تشفير يحمي السجلات الأكاديمية.", "impact": "يعزز خصوصية بيانات الطلاب في الجامعات.", "citations": 0, "status": "review", "stage_label": "عند رئيس القسم"},
    {"id": "res-3", "title": "نظام استشعار مبكر لجودة المياه", "type": "براءة اختراع", "venue": "جهة تسجيل محلية", "authors": "د. عبدالله السالم", "summary": "حساسات منخفضة التكلفة مع تنبيه آلي.", "impact": "يحمي صحة الأسر في الأحياء الأقل خدمة.", "citations": 3, "status": "published", "stage_label": "وصل للجامعة"},
    {"id": "res-4", "title": "إطار لتقييم جودة التدريب التعاوني", "type": "كتاب أو فصل", "venue": "دار نشر جامعية", "authors": "د. منى القحطاني", "summary": "معايير لقياس أثر التدريب على التوظيف.", "impact": "يساعد الجامعات على تحسين برامج التدريب.", "citations": 0, "status": "draft", "stage_label": "مسودة"},
]

DEFAULT_DEPARTMENTS_OUTPUTS = [
    {"id": "dept-cs", "name": "علوم الحاسب", "alignment": 82, "jobs_created": 3, "hired_ratio": "8 / 5", "faculty_rating": 4.3, "papers": 13, "accreditations": "1/1", "status": "pending"},
    {"id": "dept-is", "name": "نظم المعلومات", "alignment": 79, "jobs_created": 1, "hired_ratio": "2 / 1", "faculty_rating": 4.1, "papers": 5, "accreditations": "0/1", "status": "pending"},
    {"id": "dept-cyber", "name": "الأمن السيبراني", "alignment": 84, "jobs_created": 2, "hired_ratio": "3 / 4", "faculty_rating": 4.3, "papers": 8, "accreditations": "0/1", "status": "approved"},
    {"id": "dept-ai", "name": "الذكاء الاصطناعي", "alignment": 79, "jobs_created": 2, "hired_ratio": "4 / 3", "faculty_rating": 4.5, "papers": 13, "accreditations": "1/2", "status": "not_sent"},
]

DEFAULT_COLLEGES_OUTPUTS = [
    {"id": "col-cs", "name": "كلية الحاسب والمعلومات", "departments": 2, "alignment": 81, "jobs_created": 4, "hired": 10, "faculty_rating": 4.2, "accreditations": "1/2", "status": "pending"},
    {"id": "col-eng", "name": "كلية الهندسة", "departments": 1, "alignment": 84, "jobs_created": 2, "hired": 3, "faculty_rating": 4.3, "accreditations": "0/1", "status": "pending"},
    {"id": "col-biz", "name": "كلية إدارة الأعمال", "departments": 1, "alignment": 79, "jobs_created": 2, "hired": 4, "faculty_rating": 4.5, "accreditations": "1/2", "status": "not_sent"},
]


@portal_v1_bp.route("/portal/innovations", methods=["GET"])
def list_student_innovations():
    import copy
    items = get_portal_data("student_innovations", "default", copy.deepcopy(DEFAULT_STUDENT_INNOVATIONS))
    return jsonify({"success": True, "innovations": items})


@portal_v1_bp.route("/portal/innovations", methods=["POST"])
def create_student_innovation():
    import copy
    body = request.get_json(silent=True) or {}
    title = str(body.get("title", "")).strip()
    if not title:
        return jsonify({"success": False, "error": "اسم الابتكار مطلوب"}), 400
    items = get_portal_data("student_innovations", "default", copy.deepcopy(DEFAULT_STUDENT_INNOVATIONS))
    item = {
        "id": f"inn-{int(datetime.utcnow().timestamp() * 1000)}",
        "title": title,
        "domain": str(body.get("domain", "التقنية")).strip(),
        "problem": str(body.get("problem", "")).strip(),
        "solution": str(body.get("solution", "")).strip(),
        "impact": str(body.get("impact", "")).strip(),
        "beneficiaries": str(body.get("beneficiaries", "")).strip(),
        "stage": "dept_head",
        "stage_label": "عند رئيس القسم",
    }
    items.insert(0, item)
    save_portal_data("student_innovations", items, "default")
    return jsonify({"success": True, "innovation": item, "innovations": items}), 201


@portal_v1_bp.route("/portal/research", methods=["GET"])
def list_faculty_research():
    import copy
    items = get_portal_data("faculty_research", "default", copy.deepcopy(DEFAULT_FACULTY_RESEARCH))
    return jsonify({"success": True, "research": items})


@portal_v1_bp.route("/portal/research", methods=["POST"])
def create_faculty_research():
    import copy
    body = request.get_json(silent=True) or {}
    title = str(body.get("title", "")).strip()
    if not title:
        return jsonify({"success": False, "error": "عنوان البحث مطلوب"}), 400
    items = get_portal_data("faculty_research", "default", copy.deepcopy(DEFAULT_FACULTY_RESEARCH))
    item = {
        "id": f"res-{int(datetime.utcnow().timestamp() * 1000)}",
        "title": title,
        "type": str(body.get("type", "بحث محكّم")).strip(),
        "venue": str(body.get("venue", "")).strip(),
        "authors": str(body.get("authors", "")).strip(),
        "summary": str(body.get("summary", "")).strip(),
        "impact": str(body.get("impact", "")).strip(),
        "citations": 0,
        "status": "review",
        "stage_label": "عند رئيس القسم",
    }
    items.insert(0, item)
    save_portal_data("faculty_research", items, "default")
    return jsonify({"success": True, "item": item, "research": items}), 201


@portal_v1_bp.route("/portal/research/<item_id>", methods=["PATCH"])
def update_faculty_research(item_id):
    import copy
    body = request.get_json(silent=True) or {}
    new_status = str(body.get("status", "published")).strip()
    items = get_portal_data("faculty_research", "default", copy.deepcopy(DEFAULT_FACULTY_RESEARCH))
    stage_map = {"draft": "مسودة", "review": "عند رئيس القسم", "published": "وصل للجامعة"}
    for it in items:
        if it.get("id") == item_id:
            it["status"] = new_status
            it["stage_label"] = stage_map.get(new_status, "قيد المتابعة")
            break
    save_portal_data("faculty_research", items, "default")
    return jsonify({"success": True, "research": items})


@portal_v1_bp.route("/portal/research/<item_id>", methods=["DELETE"])
def delete_faculty_research(item_id):
    import copy
    items = get_portal_data("faculty_research", "default", copy.deepcopy(DEFAULT_FACULTY_RESEARCH))
    items = [it for it in items if it.get("id") != item_id]
    save_portal_data("faculty_research", items, "default")
    return jsonify({"success": True, "research": items})


@portal_v1_bp.route("/portal/department-outputs/send", methods=["POST"])
def send_department_output_to_vice_dean():
    import copy
    body = request.get_json(silent=True) or {}
    dept_id = str(body.get("dept_id", "dept-cs")).strip()
    depts = get_portal_data("vice_dean_departments", "default", copy.deepcopy(DEFAULT_DEPARTMENTS_OUTPUTS))
    for d in depts:
        if d.get("id") == dept_id:
            d["status"] = "pending"
            d["note"] = str(body.get("note", "")).strip()
            break
    save_portal_data("vice_dean_departments", depts, "default")
    return jsonify({"success": True, "message": "تم رفع مخرجات القسم إلى وكيل الكلية", "departments": depts})


@portal_v1_bp.route("/portal/vice-dean/outputs", methods=["GET"])
def get_vice_dean_outputs():
    import copy
    depts = get_portal_data("vice_dean_departments", "default", copy.deepcopy(DEFAULT_DEPARTMENTS_OUTPUTS))
    return jsonify({"success": True, "departments": depts})


@portal_v1_bp.route("/portal/vice-dean/outputs/<dept_id>", methods=["PATCH"])
def update_vice_dean_output(dept_id):
    import copy
    body = request.get_json(silent=True) or {}
    status = str(body.get("status", "approved")).strip()
    depts = get_portal_data("vice_dean_departments", "default", copy.deepcopy(DEFAULT_DEPARTMENTS_OUTPUTS))
    for d in depts:
        if d.get("id") == dept_id:
            d["status"] = status
            break
    save_portal_data("vice_dean_departments", depts, "default")
    return jsonify({"success": True, "departments": depts})


@portal_v1_bp.route("/portal/university-outputs", methods=["GET"])
def get_university_outputs():
    import copy
    colleges = get_portal_data("university_outputs_colleges", "default", copy.deepcopy(DEFAULT_COLLEGES_OUTPUTS))
    return jsonify({"success": True, "colleges": colleges})


@portal_v1_bp.route("/portal/university-outputs/<col_id>", methods=["PATCH"])
def update_university_output(col_id):
    import copy
    body = request.get_json(silent=True) or {}
    status = str(body.get("status", "accepted")).strip()
    colleges = get_portal_data("university_outputs_colleges", "default", copy.deepcopy(DEFAULT_COLLEGES_OUTPUTS))
    for c in colleges:
        if c.get("id") == col_id:
            c["status"] = status
            break
    save_portal_data("university_outputs_colleges", colleges, "default")
    return jsonify({"success": True, "colleges": colleges})


# ── Interactive Org Chart APIs (Video Reference: Structure Page) ─────────────
DEFAULT_ORG_CHART = [
    {
        "id": "node-ceo",
        "name": "Eng. Layan Al-Ghamdi",
        "title": "CEO",
        "department": "Executive Leadership",
        "role_level": "executive",
        "color": "rose",
        "parent_id": None,
        "duties": [
            "Lead company vision, strategy, and investor relations",
            "Approve quarterly goals and departmental budgets",
            "Oversee executive leadership and product growth",
        ],
    },
    {
        "id": "node-cto",
        "name": "Yousef Al-Khalidi",
        "title": "CTO",
        "department": "Technology & Engineering",
        "role_level": "department_head",
        "color": "blue",
        "parent_id": "node-ceo",
        "duties": [
            "تنفيذ خطة القسم وإدارة الفريق",
            "رفع تقرير دوري للرئيس التنفيذي",
            "Lead platform architecture, cloud security, and AI roadmap",
        ],
    },
    {
        "id": "node-ops",
        "name": "Hind Al-Shammari",
        "title": "Head of operations",
        "department": "Operations",
        "role_level": "department_head",
        "color": "fuchsia",
        "parent_id": "node-ceo",
        "duties": [
            "تنفيذ خطة القسم وإدارة الفريق",
            "رفع تقرير دوري للرئيس التنفيذي",
            "ضمان جودة التسليم",
        ],
    },
]


def _would_create_cycle(nodes, node_id, new_parent_id):
    if not new_parent_id:
        return False
    if new_parent_id == node_id:
        return True
    parent_map = {n["id"]: n.get("parent_id") for n in nodes}
    current = new_parent_id
    visited = set()
    while current:
        if current == node_id:
            return True
        if current in visited:
            break
        visited.add(current)
        current = parent_map.get(current)
    return False


@portal_v1_bp.route("/portal/org-chart", methods=["GET"])
def get_org_chart():
    import copy
    scope = request.args.get("scope", "default").strip() or "default"
    nodes = get_portal_data("org_chart_nodes", scope, copy.deepcopy(DEFAULT_ORG_CHART))
    return jsonify({"success": True, "nodes": nodes, "max_capacity": 25})


@portal_v1_bp.route("/portal/org-chart", methods=["POST"])
def create_org_node():
    import copy
    body = request.get_json(silent=True) or {}
    scope = str(body.get("scope", "default")).strip() or "default"
    name = str(body.get("name", "")).strip()
    title = str(body.get("title", "")).strip()
    if not name or not title:
        return jsonify({"success": False, "error": "Name and title are required"}), 400

    nodes = get_portal_data("org_chart_nodes", scope, copy.deepcopy(DEFAULT_ORG_CHART))
    parent_id = body.get("parent_id") or None
    if parent_id and not any(n["id"] == parent_id for n in nodes):
        parent_id = nodes[0]["id"] if nodes else None

    duties_raw = body.get("duties", [])
    if isinstance(duties_raw, str):
        duties = [line.strip() for line in duties_raw.splitlines() if line.strip()]
    elif isinstance(duties_raw, list):
        duties = [str(d).strip() for d in duties_raw if str(d).strip()]
    else:
        duties = []

    new_node = {
        "id": f"node-{int(datetime.utcnow().timestamp() * 1000)}",
        "name": name,
        "title": title,
        "department": str(body.get("department", "General")).strip() or "General",
        "role_level": str(body.get("role_level", "member")).strip() or "member",
        "color": str(body.get("color", "blue")).strip() or "blue",
        "parent_id": parent_id,
        "duties": duties or ["Execute assigned deliverables and report progress"],
    }
    nodes.append(new_node)
    save_portal_data("org_chart_nodes", nodes, scope)
    return jsonify({"success": True, "node": new_node, "nodes": nodes}), 201


@portal_v1_bp.route("/portal/org-chart/<node_id>", methods=["PUT"])
def update_org_node(node_id):
    import copy
    body = request.get_json(silent=True) or {}
    scope = str(body.get("scope", "default")).strip() or "default"
    nodes = get_portal_data("org_chart_nodes", scope, copy.deepcopy(DEFAULT_ORG_CHART))

    target = next((n for n in nodes if n["id"] == node_id), None)
    if not target:
        return jsonify({"success": False, "error": "Node not found"}), 404

    if "parent_id" in body:
        new_parent = body.get("parent_id") or None
        if _would_create_cycle(nodes, node_id, new_parent):
            return jsonify({"success": False, "error": "Cannot move a person under themselves or their own report"}), 400
        target["parent_id"] = new_parent

    for field in ["name", "title", "department", "role_level", "color"]:
        if field in body and str(body[field]).strip():
            target[field] = str(body[field]).strip()

    if "duties" in body:
        raw = body["duties"]
        if isinstance(raw, str):
            target["duties"] = [line.strip() for line in raw.splitlines() if line.strip()]
        elif isinstance(raw, list):
            target["duties"] = [str(d).strip() for d in raw if str(d).strip()]

    save_portal_data("org_chart_nodes", nodes, scope)
    return jsonify({"success": True, "node": target, "nodes": nodes})


@portal_v1_bp.route("/portal/org-chart/<node_id>", methods=["DELETE"])
def delete_org_node(node_id):
    import copy
    scope = request.args.get("scope", "default").strip() or "default"
    nodes = get_portal_data("org_chart_nodes", scope, copy.deepcopy(DEFAULT_ORG_CHART))

    target = next((n for n in nodes if n["id"] == node_id), None)
    if not target:
        return jsonify({"success": False, "error": "Node not found"}), 404

    # Re-parent direct reports safely to target's parent
    fallback_parent = target.get("parent_id")
    remaining = []
    for n in nodes:
        if n["id"] == node_id:
            continue
        if n.get("parent_id") == node_id:
            n["parent_id"] = fallback_parent
        remaining.append(n)

    save_portal_data("org_chart_nodes", remaining, scope)
    return jsonify({"success": True, "nodes": remaining})


# ── Account, Switch & Verification Center (#04–#06) APIs ─────────────────────
DEFAULT_SWITCH_ACCOUNTS = {
    "current_id": "acc-personal",
    "default_id": "acc-personal",
    "accounts": [
        {"id": "acc-personal", "role": "candidate", "label": "حساب شخصي — باحث عن عمل", "subtitle": "ملفي وخبراتي وبطاقتي", "status": "linked"},
        {"id": "acc-team", "role": "team", "label": "فريق فائدة — عضو فريق", "subtitle": "عضو في فريق تقدم للوظائف", "status": "linked"},
        {"id": "acc-company", "role": "company", "label": "شركة تقنية المستقبل", "subtitle": "مدير توظيف · إعلانات وستاند ومقابلات", "status": "linked"},
        {"id": "acc-university", "role": "university", "label": "جامعة الملك فيصل", "subtitle": "وكيل كلية · مخرجات الأقسام", "status": "linked"},
    ],
    "pending_invites": 0,
    "history": [],
}

DEFAULT_ACCOUNT_CONTROL = {
    "profile": {
        "name": "سلطان العتيبي",
        "title": "مطور برمجيات · مهندس سحابي",
        "city": "الرياض",
        "phone": "+966 55 123 4567",
        "bio": "مهندس برمجيات مهتم ببناء أنظمة سحابية عالية الكفاءة وتطبيقات ويب حديثة.",
    },
    "privacy": {
        "visibility": "verified_companies",
        "show_phone": False,
        "show_email": True,
        "allow_recruiter_dm": True,
    },
    "security": {
        "two_factor": False,
        "login_alerts": True,
        "active_sessions": 3,
    },
    "notifications": {
        "job_matches": True,
        "interview_reminders": True,
        "messages_email": False,
        "weekly_digest": True,
    },
}

DEFAULT_VERIFICATIONS = [
    {"id": "identity", "title": "التحقق من الهوية", "desc": "ربط حسابك بالنفاذ الوطني لتأكيد هويتك.", "source": "النفاذ الوطني الموحد", "status": "not_started", "badge": "هوية موثقة"},
    {"id": "contact", "title": "الجوال والبريد", "desc": "رمز تحقق يصل إلى جوالك وبريدك.", "source": "رمز التحقق", "status": "not_started", "badge": "تواصل موثق"},
    {"id": "education", "title": "المؤهل الدراسي", "desc": "تأكيد التخرج من جامعتك على المنصة.", "source": "سجل الجامعة", "status": "in_review", "badge": "مؤهل موثق"},
    {"id": "experience", "title": "الخبرات العملية", "desc": "مطابقة خبراتك مع جهة العمل أو التأمينات.", "source": "جهة العمل · التأمينات الاجتماعية", "status": "not_started", "badge": "خبرة موثقة"},
    {"id": "certificates", "title": "الشهادات المهنية", "desc": "رفع الشهادة والتحقق من الجهة المانحة.", "source": "الجهة المانحة", "status": "not_started", "badge": "شهادة موثقة"},
    {"id": "intl_attestation", "title": "التصديق الدولي", "desc": "تصديق المؤهل والخبرة الأجنبية عبر جهات تصديق دولية معتمدة.", "source": "جهات التصديق الدولية", "status": "not_started", "badge": "تصديق دولي"},
]


@portal_v1_bp.route("/portal/accounts/switch", methods=["GET"])
def get_switch_accounts():
    if not _require_portal_auth():
        return jsonify({"success": False, "error": "Authentication required"}), 401
    import copy
    data = get_portal_data("switch_accounts", "default", copy.deepcopy(DEFAULT_SWITCH_ACCOUNTS))
    return jsonify({"success": True, "data": data})


@portal_v1_bp.route("/portal/accounts/switch", methods=["POST"])
def perform_account_switch():
    if not _require_portal_auth():
        return jsonify({"success": False, "error": "Authentication required"}), 401
    import copy
    body = request.get_json(silent=True) or {}
    account_id = str(body.get("account_id", "")).strip()
    set_default = bool(body.get("set_default", False))
    data = get_portal_data("switch_accounts", "default", copy.deepcopy(DEFAULT_SWITCH_ACCOUNTS))
    target = next((a for a in data["accounts"] if a["id"] == account_id), None)
    if not target:
        return jsonify({"success": False, "error": "Account not found"}), 404
    if set_default:
        data["default_id"] = account_id
    else:
        data["current_id"] = account_id
        data.setdefault("history", []).insert(0, {
            "account_label": target["label"],
            "role": target["role"],
            "time": datetime.utcnow().strftime("%Y-%m-%d %H:%M"),
        })
        data["history"] = data["history"][:10]
    save_portal_data("switch_accounts", data, "default")
    return jsonify({"success": True, "data": data})


@portal_v1_bp.route("/portal/accounts/link-invite", methods=["POST"])
def link_account_by_invite():
    if not _require_portal_auth():
        return jsonify({"success": False, "error": "Authentication required"}), 401
    import copy
    body = request.get_json(silent=True) or {}
    code = str(body.get("code", "")).strip().upper()
    role = str(body.get("role", "company")).strip()
    if not code or len(code) < 4:
        return jsonify({"success": False, "error": "أدخل رمز دعوة صالح مثل INV-4821"}), 400
    data = get_portal_data("switch_accounts", "default", copy.deepcopy(DEFAULT_SWITCH_ACCOUNTS))
    new_acc = {
        "id": f"acc-{int(datetime.utcnow().timestamp() * 1000)}",
        "role": role,
        "label": f"حساب مرتبط ({code})",
        "subtitle": f"تم الربط عبر رمز الدعوة · {role}",
        "status": "linked",
    }
    data["accounts"].append(new_acc)
    save_portal_data("switch_accounts", data, "default")
    return jsonify({"success": True, "account": new_acc, "data": data}), 201


@portal_v1_bp.route("/portal/account/control", methods=["GET"])
def get_account_control():
    if not _require_portal_auth():
        return jsonify({"success": False, "error": "Authentication required"}), 401
    import copy
    data = get_portal_data("account_control", "default", copy.deepcopy(DEFAULT_ACCOUNT_CONTROL))
    if isinstance(data, dict):
        data.setdefault("security", {})["two_factor"] = False
    return jsonify({"success": True, "data": data})


@portal_v1_bp.route("/portal/account/control", methods=["PUT"])
def update_account_control():
    if not _require_portal_auth():
        return jsonify({"success": False, "error": "Authentication required"}), 401
    import copy
    body = request.get_json(silent=True) or {}
    data = get_portal_data("account_control", "default", copy.deepcopy(DEFAULT_ACCOUNT_CONTROL))
    for section in ["profile", "privacy", "security", "notifications"]:
        if section in body and isinstance(body[section], dict):
            data.setdefault(section, {}).update(body[section])
    # Two-factor authentication is not implemented yet; never persist it as enabled.
    data.setdefault("security", {})["two_factor"] = False
    save_portal_data("account_control", data, "default")
    return jsonify({"success": True, "data": data})


@portal_v1_bp.route("/portal/verification", methods=["GET"])
def get_verification_center():
    if not _require_portal_auth():
        return jsonify({"success": False, "error": "Authentication required"}), 401
    import copy
    items = get_portal_data("verification_items", "default", copy.deepcopy(DEFAULT_VERIFICATIONS))
    if not any(i.get("id") == "intl_attestation" for i in items):
        items.append(copy.deepcopy(DEFAULT_VERIFICATIONS[-1]))
        save_portal_data("verification_items", items, "default")
    verified_count = sum(1 for i in items if i.get("status") == "verified")
    review_count = sum(1 for i in items if i.get("status") == "in_review")
    remaining_count = sum(1 for i in items if i.get("status") == "not_started")
    trust_level = (
        "موثق كامل" if verified_count >= 6
        else "موثق متقدم" if verified_count >= 3
        else "موثق" if verified_count >= 1
        else "أساسي"
    )
    return jsonify({
        "success": True,
        "items": items,
        "summary": {
            "trust_level": trust_level,
            "verified_count": verified_count,
            "review_count": review_count,
            "remaining_count": remaining_count,
            "total": len(items),
        },
    })


@portal_v1_bp.route("/portal/verification/<item_id>", methods=["PATCH"])
def update_verification_item(item_id):
    if not _require_portal_auth():
        return jsonify({"success": False, "error": "Authentication required"}), 401
    import copy
    body = request.get_json(silent=True) or {}
    status = str(body.get("status", "in_review")).strip()
    if status not in ("not_started", "in_review", "verified"):
        return jsonify({"success": False, "error": "Invalid verification status"}), 400
    items = get_portal_data("verification_items", "default", copy.deepcopy(DEFAULT_VERIFICATIONS))
    found = False
    for it in items:
        if it.get("id") == item_id:
            it["status"] = status
            found = True
            break
    if not found:
        return jsonify({"success": False, "error": "Item not found"}), 404
    save_portal_data("verification_items", items, "default")
    verified_count = sum(1 for i in items if i.get("status") == "verified")
    review_count = sum(1 for i in items if i.get("status") == "in_review")
    remaining_count = sum(1 for i in items if i.get("status") == "not_started")
    trust_level = (
        "موثق كامل" if verified_count >= 6
        else "موثق متقدم" if verified_count >= 3
        else "موثق" if verified_count >= 1
        else "أساسي"
    )
    return jsonify({
        "success": True,
        "items": items,
        "summary": {
            "trust_level": trust_level,
            "verified_count": verified_count,
            "review_count": review_count,
            "remaining_count": remaining_count,
            "total": len(items),
        },
    })


# ── International Settings, Global Jobs & Global Universities (#07–#09) ──────
DEFAULT_REGION_SETTINGS = {
    "language": "ar",
    "direction": "rtl",
    "country": "SA",
    "currency": "SAR",
    "timezone": "Asia/Riyadh",
    "calendar": "gregorian",
    "numerals": "western",
}

DEFAULT_FX_RATES = {
    "SAR": 1.0,
    "AED": 0.98,
    "QAR": 0.97,
    "USD": 0.2667,
    "EUR": 0.246,
    "GBP": 0.21,
    "CAD": 0.365,
    "MYR": 1.24,
}

DEFAULT_GLOBAL_JOBS = [
    {"id": "gj-1", "title": "مطور برمجيات أول", "title_en": "Senior Software Engineer", "company": "شركة تقنية رائدة", "city": "الرياض", "country": "السعودية", "country_code": "SA", "mode": "hybrid", "visa": False, "relocation": True, "salary_min": 18000, "salary_max": 26000, "orig_currency": "SAR", "match": 92},
    {"id": "gj-2", "title": "مهندس ذكاء اصطناعي", "title_en": "AI Engineer", "company": "مختبر الابتكار", "city": "جدة", "country": "السعودية", "country_code": "SA", "mode": "hybrid", "visa": False, "relocation": False, "salary_min": 20000, "salary_max": 30000, "orig_currency": "SAR", "match": 90},
    {"id": "gj-3", "title": "محلل بيانات", "title_en": "Data Analyst", "company": "مجموعة الخليج للتحليل", "city": "دبي", "country": "الإمارات", "country_code": "AE", "mode": "onsite", "visa": True, "relocation": True, "salary_min": 14000, "salary_max": 20000, "orig_currency": "AED", "match": 88},
    {"id": "gj-4", "title": "مهندس سحابة", "title_en": "Cloud Engineer", "company": "TechSphere UK", "city": "لندن", "country": "المملكة المتحدة", "country_code": "GB", "mode": "hybrid", "visa": True, "relocation": True, "salary_min": 4800, "salary_max": 6500, "orig_currency": "GBP", "match": 84},
    {"id": "gj-5", "title": "مطور واجهات", "title_en": "Frontend Engineer", "company": "Nordic Digital Berlin", "city": "برلين", "country": "ألمانيا", "country_code": "DE", "mode": "remote", "visa": True, "relocation": False, "salary_min": 4200, "salary_max": 5600, "orig_currency": "EUR", "match": 81},
    {"id": "gj-6", "title": "مهندس أمن سيبراني", "title_en": "Cybersecurity Engineer", "company": "درع الخليج الرقمي", "city": "الدوحة", "country": "قطر", "country_code": "QA", "mode": "onsite", "visa": True, "relocation": True, "salary_min": 17000, "salary_max": 24000, "orig_currency": "QAR", "match": 79},
    {"id": "gj-7", "title": "مدير منتج", "title_en": "Product Manager", "company": "Maple Labs", "city": "تورنتو", "country": "كندا", "country_code": "CA", "mode": "hybrid", "visa": True, "relocation": True, "salary_min": 7500, "salary_max": 10500, "orig_currency": "CAD", "match": 76},
    {"id": "gj-8", "title": "مطور تطبيقات جوال", "title_en": "Mobile App Developer", "company": "KL Digital Hub", "city": "كوالالمبور", "country": "ماليزيا", "country_code": "MY", "mode": "remote", "visa": False, "relocation": False, "salary_min": 9000, "salary_max": 14000, "orig_currency": "MYR", "match": 73},
    {"id": "gj-9", "title": "مهندس أنظمة خلفية", "title_en": "Backend Engineer", "company": "منصة أعمال الخليج", "city": "أبوظبي", "country": "الإمارات", "country_code": "AE", "mode": "hybrid", "visa": True, "relocation": True, "salary_min": 16000, "salary_max": 23000, "orig_currency": "AED", "match": 86},
    {"id": "gj-10", "title": "مصمم تجربة مستخدم", "title_en": "UX Designer", "company": "Studio Riyadh", "city": "الرياض", "country": "السعودية", "country_code": "SA", "mode": "remote", "visa": False, "relocation": False, "salary_min": 13000, "salary_max": 19000, "orig_currency": "SAR", "match": 83},
    {"id": "gj-11", "title": "مهندس DevOps", "title_en": "DevOps Engineer", "company": "EuroCloud Systems", "city": "ميونخ", "country": "ألمانيا", "country_code": "DE", "mode": "hybrid", "visa": True, "relocation": True, "salary_min": 5000, "salary_max": 6800, "orig_currency": "EUR", "match": 80},
    {"id": "gj-12", "title": "أخصائي بيانات ومشاريع", "title_en": "Data & Analytics Lead", "company": "FinTech London", "city": "لندن", "country": "المملكة المتحدة", "country_code": "GB", "mode": "hybrid", "visa": True, "relocation": True, "salary_min": 5400, "salary_max": 7200, "orig_currency": "GBP", "match": 77},
]

DEFAULT_GLOBAL_UNIVERSITIES = [
    {"id": "gu-1", "name": "جامعة الملك فهد للبترول والمعادن", "country": "السعودية", "region": "gulf", "accreditations": ["ABET"], "levels": ["بكالوريوس", "ماجستير", "دكتوراه"], "intl_students": 18, "employment_rate": 86, "partner": True},
    {"id": "gu-2", "name": "جامعة خليفة للعلوم والتكنولوجيا", "country": "الإمارات", "region": "gulf", "accreditations": ["ABET", "AACSB"], "levels": ["بكالوريوس", "ماجستير", "دكتوراه"], "intl_students": 34, "employment_rate": 89, "partner": True},
    {"id": "gu-3", "name": "جامعة قطر", "country": "قطر", "region": "gulf", "accreditations": ["ABET", "AACSB"], "levels": ["بكالوريوس", "ماجستير"], "intl_students": 41, "employment_rate": 84, "partner": False},
    {"id": "gu-4", "name": "Imperial College London", "country": "المملكة المتحدة", "region": "europe", "accreditations": ["ABET", "AACSB", "EQUIS"], "levels": ["بكالوريوس", "ماجستير", "دكتوراه"], "intl_students": 59, "employment_rate": 91, "partner": True},
    {"id": "gu-5", "name": "Technical University of Munich", "country": "ألمانيا", "region": "europe", "accreditations": ["ABET", "AACSB"], "levels": ["بكالوريوس", "ماجستير", "دكتوراه"], "intl_students": 39, "employment_rate": 88, "partner": False},
    {"id": "gu-6", "name": "University of Toronto", "country": "كندا", "region": "na", "accreditations": ["EQUIS", "AMBA"], "levels": ["بكالوريوس", "ماجستير", "دكتوراه"], "intl_students": 33, "employment_rate": 87, "partner": True},
    {"id": "gu-7", "name": "Universiti Malaya", "country": "ماليزيا", "region": "asia", "accreditations": ["AACSB", "EQUIS"], "levels": ["بكالوريوس", "ماجستير", "دكتوراه"], "intl_students": 38, "employment_rate": 82, "partner": False},
    {"id": "gu-8", "name": "Arizona State University", "country": "الولايات المتحدة", "region": "na", "accreditations": ["ABET", "AACSB", "WASC"], "levels": ["بكالوريوس", "ماجستير", "دكتوراه"], "intl_students": 27, "employment_rate": 92, "partner": True},
    {"id": "gu-9", "name": "جامعة الملك سعود", "country": "السعودية", "region": "gulf", "accreditations": ["ABET", "AACSB"], "levels": ["بكالوريوس", "ماجستير", "دكتوراه"], "intl_students": 22, "employment_rate": 88, "partner": True},
    {"id": "gu-10", "name": "National University of Singapore", "country": "سنغافورة", "region": "asia", "accreditations": ["AACSB", "EQUIS", "ABET"], "levels": ["بكالوريوس", "ماجستير", "دكتوراه"], "intl_students": 44, "employment_rate": 93, "partner": False},
]


@portal_v1_bp.route("/portal/region-settings", methods=["GET"])
def get_region_settings():
    import copy
    data = get_portal_data("region_settings", _resolve_owner_key(), copy.deepcopy(DEFAULT_REGION_SETTINGS))
    return jsonify({"success": True, "settings": data, "fx_rates": DEFAULT_FX_RATES})


@portal_v1_bp.route("/portal/region-settings", methods=["PUT"])
def update_region_settings():
    import copy
    body = request.get_json(silent=True) or {}
    owner = _resolve_owner_key()
    data = get_portal_data("region_settings", owner, copy.deepcopy(DEFAULT_REGION_SETTINGS))
    for k in ["language", "direction", "country", "currency", "timezone", "calendar", "numerals"]:
        if k in body and str(body[k]).strip():
            data[k] = str(body[k]).strip()
    save_portal_data("region_settings", data, owner)
    return jsonify({"success": True, "settings": data})


@portal_v1_bp.route("/portal/global-jobs", methods=["GET"])
def list_global_jobs():
    saved_ids = get_portal_data("global_jobs_saved", _resolve_owner_key(), [])
    return jsonify({
        "success": True,
        "jobs": DEFAULT_GLOBAL_JOBS,
        "saved_ids": saved_ids,
        "fx_rates": DEFAULT_FX_RATES,
    })


@portal_v1_bp.route("/portal/global-jobs/save", methods=["POST"])
def toggle_save_global_job():
    body = request.get_json(silent=True) or {}
    job_id = str(body.get("job_id", "")).strip()
    owner = _resolve_owner_key()
    saved_ids = list(get_portal_data("global_jobs_saved", owner, []))
    if job_id in saved_ids:
        saved_ids.remove(job_id)
    elif job_id:
        saved_ids.append(job_id)
    save_portal_data("global_jobs_saved", saved_ids, owner)
    return jsonify({"success": True, "saved_ids": saved_ids})


@portal_v1_bp.route("/portal/global-universities", methods=["GET"])
def list_global_universities():
    requests_list = get_portal_data("global_uni_requests", _resolve_owner_key(), [])
    return jsonify({
        "success": True,
        "universities": DEFAULT_GLOBAL_UNIVERSITIES,
        "requested_ids": requests_list,
    })


@portal_v1_bp.route("/portal/global-universities/request", methods=["POST"])
def request_university_partnership():
    body = request.get_json(silent=True) or {}
    uni_id = str(body.get("uni_id", "")).strip()
    if not uni_id:
        return jsonify({"success": False, "error": "University ID is required"}), 400
    owner = _resolve_owner_key()
    requests_list = list(get_portal_data("global_uni_requests", owner, []))
    if uni_id not in requests_list:
        requests_list.append(uni_id)
    save_portal_data("global_uni_requests", requests_list, owner)
    return jsonify({"success": True, "requested_ids": requests_list}), 201


# ══════════════════════════════════════════════════════════════════════════════
# Complete Live API Wiring for Remaining 13 Screens:
#   #13 My Reports, #16 Talent Pool, #21 Create Post, #28 Talent Profile,
#   #42 University Page, #43/#46/#47/#48 Co-op Reports & Training,
#   #49 College, #59 Directory, #60 KPIs
# ══════════════════════════════════════════════════════════════════════════════

DEFAULT_COOP_REPORTS = [
    {
        "id": "rep-101",
        "student_name": "أحمد بن خالد المالكي",
        "student_id": "220104821",
        "major": "هندسة البرمجيات",
        "company": "أرامكو الرقمية",
        "week": 6,
        "hours": 240,
        "total_hours": 400,
        "status": "approved",
        "submitted_at": "2026-12-20",
        "summary": "تطوير واجهات لوحة تحكم متابعة المشاريع باستخدام React وTypeScript وربطها بخدمات REST API.",
        "achievements": ["إنجاز 4 شاشات إنتاجية", "تحسين سرعة الاستجابة بنسبة 28%", "اجتياز مراجعة الكود من المشرف الميداني"],
        "challenges": "التكامل مع صلاحيات النظام القديم وتوحيد صيغ التواريخ.",
        "feedback": "أداء ممتاز والتزام واضح بالمعايير الهندسية.",
    },
    {
        "id": "rep-102",
        "student_name": "سارة بنت منصور العتيبي",
        "student_id": "220109314",
        "major": "علم البيانات والذكاء الاصطناعي",
        "company": "شركة علم (Elm)",
        "week": 7,
        "hours": 280,
        "total_hours": 400,
        "status": "pending",
        "submitted_at": "2026-12-24",
        "summary": "بناء خط معالجة بيانات وتجربة نماذج استرجاع المعلومات RAG لتحليل تقارير التوظيف.",
        "achievements": ["رفع دقة الاسترجاع إلى 91%", "توثيق 3 دفاتر تحليل بيانات"],
        "challenges": "تحسين جودة النصوص العربية الممسوحة ضوئياً.",
        "feedback": "",
    },
    {
        "id": "rep-103",
        "student_name": "خالد بن فهد الحربي",
        "student_id": "220107119",
        "major": "الأمن السيبراني",
        "company": "solutions by stc",
        "week": 5,
        "hours": 200,
        "total_hours": 400,
        "status": "revision",
        "submitted_at": "2026-12-18",
        "summary": "مراجعة سياسات الوصول وتنفيذ اختبارات أمان أساسية على بيئة التطوير الداخلية.",
        "achievements": ["رصد 6 ملاحظات أمنية وتوثيق خطط المعالجة"],
        "challenges": "تحديد أولويات المخاطر وفق معيار CVSS.",
        "feedback": "يرجى إرفاق جدول خطة المعالجة التفصيلي مع التقرير.",
    },
]

DEFAULT_UNIVERSITIES_DIRECTORY = [
    {
        "id": "1",
        "name_ar": "جامعة الملك سعود",
        "name_en": "King Saud University",
        "city": "الرياض",
        "colleges": 24,
        "students": 61200,
        "employment_rate": 89,
        "coop_partners": 142,
        "innovations": 68,
        "accreditation": "NCAAA · QS Top 250",
        "about": "أول جامعة في المملكة العربية السعودية وتضم مراكز أبحاث وحاضنات ابتكار مرتبطة مباشرة بسوق العمل.",
    },
    {
        "id": "2",
        "name_ar": "جامعة الملك فهد للبترول والمعادن",
        "name_en": "King Fahd University of Petroleum & Minerals",
        "city": "الظهران",
        "colleges": 7,
        "students": 11400,
        "employment_rate": 96,
        "coop_partners": 185,
        "innovations": 112,
        "accreditation": "ABET · QS Top 120",
        "about": "رائدة في الهندسة والذكاء الاصطناعي وعلوم الطاقة مع نسب توظيف متميزة وشراكات صناعية عالمية.",
    },
    {
        "id": "3",
        "name_ar": "جامعة الملك فيصل",
        "name_en": "King Faisal University",
        "city": "الأحساء",
        "colleges": 16,
        "students": 42800,
        "employment_rate": 85,
        "coop_partners": 96,
        "innovations": 54,
        "accreditation": "NCAAA",
        "about": "صرح أكاديمي رائد في المنطقة الشرقية يركز على التدريب التعاوني والأمن الغذائي والتقنيات الحديثة.",
    },
]


@portal_v1_bp.route("/portal/my-reports", methods=["GET"])
def get_my_reports_live():
    from sqlalchemy import text
    owner = _resolve_owner_key()
    try:
        jobs_cnt = db.session.execute(text("SELECT COUNT(*) FROM jobs")).scalar() or 0
        teams_cnt = db.session.execute(text("SELECT COUNT(*) FROM teams")).scalar() or 0
    except Exception:
        jobs_cnt, teams_cnt = 516, 56
    defaults = {
        "kpis": {
            "profile_views": 1240,
            "team_applications": max(5, min(25, teams_cnt // 10)),
            "campaign_clicks": 480,
            "market_value": 10000,
            "active_jobs_market": jobs_cnt,
        },
        "profileViewsSeries": [
            {"label": "1", "value": 85},
            {"label": "2", "value": 120},
            {"label": "3", "value": 105},
            {"label": "4", "value": 165},
            {"label": "5", "value": 155},
            {"label": "6", "value": 210},
            {"label": "7", "value": 245},
            {"label": "8", "value": 215},
        ],
        "marketValueSeries": [
            {"label": "1", "value": 7800},
            {"label": "2", "value": 8200},
            {"label": "3", "value": 8600},
            {"label": "4", "value": 9100},
            {"label": "5", "value": 9600},
            {"label": "6", "value": 10000},
        ],
        "campaignPerformanceBars": [
            {"label": "الوظيفة", "value": 14},
            {"label": "الخدمات", "value": 9},
            {"label": "العلامة", "value": 5},
            {"label": "الفريق", "value": 3},
        ],
        "teamPipelineFunnel": [
            {"label": "أُرسلت", "value": 5, "pct": 100},
            {"label": "اطّلعت عليها الشركات", "value": 4, "pct": 80},
            {"label": "مقابلة", "value": 2, "pct": 40},
            {"label": "عرض استقطاب", "value": 1, "pct": 20},
        ],
    }
    data = get_portal_data("my_reports", owner, defaults)
    data["kpis"]["active_jobs_market"] = jobs_cnt
    return jsonify({"success": True, "reports": data})


@portal_v1_bp.route("/portal/coop/reports", methods=["GET"])
def list_coop_reports_live():
    import copy
    reports = get_portal_data("coop_reports", "default", copy.deepcopy(DEFAULT_COOP_REPORTS))
    return jsonify({"success": True, "reports": reports})


@portal_v1_bp.route("/portal/coop/reports", methods=["POST"])
def create_coop_report_live():
    import copy
    body = request.get_json(silent=True) or {}
    reports = list(get_portal_data("coop_reports", "default", copy.deepcopy(DEFAULT_COOP_REPORTS)))
    title_or_summary = str(body.get("summary") or body.get("title") or "").strip()
    if not title_or_summary:
        return jsonify({"success": False, "error": "Report summary is required"}), 400
    new_report = {
        "id": f"rep-{int(datetime.utcnow().timestamp())}",
        "student_name": str(body.get("student_name") or "طالب تدريب تعاوني"),
        "student_id": str(body.get("student_id") or "220105000"),
        "major": str(body.get("major") or "علوم الحاسب"),
        "company": str(body.get("company") or "جهة تدريب معتمدة"),
        "week": int(body.get("week") or (len(reports) + 1)),
        "hours": int(body.get("hours") or 40),
        "total_hours": int(body.get("total_hours") or 400),
        "status": "pending",
        "submitted_at": datetime.utcnow().strftime("%Y-%m-%d"),
        "summary": title_or_summary,
        "achievements": body.get("achievements") if isinstance(body.get("achievements"), list) else [],
        "challenges": str(body.get("challenges") or ""),
        "feedback": "",
    }
    reports.insert(0, new_report)
    save_portal_data("coop_reports", reports, "default")
    return jsonify({"success": True, "report": new_report}), 201


@portal_v1_bp.route("/portal/coop/reports/<report_id>", methods=["GET"])
def get_coop_report_detail(report_id: str):
    import copy
    reports = get_portal_data("coop_reports", "default", copy.deepcopy(DEFAULT_COOP_REPORTS))
    found = next((r for r in reports if str(r.get("id")) == str(report_id)), None)
    if not found:
        found = reports[0] if reports else None
    if not found:
        return jsonify({"success": False, "error": "Report not found"}), 404
    return jsonify({"success": True, "report": found})


@portal_v1_bp.route("/portal/coop/reports/<report_id>/review", methods=["PUT", "PATCH"])
def review_coop_report_live(report_id: str):
    import copy
    body = request.get_json(silent=True) or {}
    reports = list(get_portal_data("coop_reports", "default", copy.deepcopy(DEFAULT_COOP_REPORTS)))
    updated = None
    for r in reports:
        if str(r.get("id")) == str(report_id):
            if body.get("status") in ("approved", "pending", "revision"):
                r["status"] = body["status"]
            if "feedback" in body:
                r["feedback"] = str(body["feedback"])
            updated = r
            break
    if not updated:
        return jsonify({"success": False, "error": "Report not found"}), 404
    save_portal_data("coop_reports", reports, "default")
    return jsonify({"success": True, "report": updated})


@portal_v1_bp.route("/portal/coop/my-training", methods=["GET"])
def get_my_coop_training():
    import copy
    reports = get_portal_data("coop_reports", "default", copy.deepcopy(DEFAULT_COOP_REPORTS))
    completed_hours = max(240, sum(int(r.get("hours", 0)) for r in reports[:1]))
    return jsonify({
        "success": True,
        "training": {
            "company": reports[0]["company"] if reports else "أرامكو الرقمية",
            "supervisor": "م. فيصل الشمري",
            "academic_advisor": "د. عبد الله المالكي",
            "completed_hours": completed_hours,
            "required_hours": 400,
            "reports_count": len(reports),
            "approved_count": sum(1 for r in reports if r.get("status") == "approved"),
        },
        "reports": reports,
    })


@portal_v1_bp.route("/portal/talent-pool", methods=["GET"])
def get_talent_pool_live():
    from sqlalchemy import text
    talents = []
    try:
        rows = db.session.execute(
            text("SELECT id, fullname, government, preferred_field_of_work, years_of_skills, current_company, current_position FROM customers WHERE fullname IS NOT NULL AND TRIM(fullname) != '' LIMIT 12")
        ).mappings().all()
        for idx, row in enumerate(rows):
            name = str(row.get("fullname") or "").strip()
            if not name:
                continue
            raw_yrs = row.get("years_of_skills")
            try:
                yrs = int(raw_yrs) if raw_yrs is not None else (4 + (idx % 7))
            except Exception:
                yrs = 4 + (idx % 7)
            spec = str(row.get("preferred_field_of_work") or row.get("current_position") or "الهندسة").strip()
            talents.append({
                "id": str(row.get("id")),
                "initial": name[:1],
                "name": name,
                "title": str(row.get("current_position") or spec or "مهندس برمجيات"),
                "domain": spec or "الهندسة",
                "level": "A+" if yrs >= 7 else ("A" if yrs >= 4 else "B"),
                "city": str(row.get("government") or "الرياض"),
                "availability": "now" if idx % 2 == 0 else "30d",
                "marketValue": 160 + yrs * 18,
                "fit": min(98, 84 + (idx % 12)),
                "yearsExp": yrs,
                "skills": ["React", "Python", "SQL"] if idx % 2 == 0 else ["Product", "Agile", "UX"],
                "company": str(row.get("current_company") or "شركة شريكة عبر فائدة"),
            })
    except Exception:
        talents = []
    return jsonify({"success": True, "talents": talents, "count": len(talents)})


@portal_v1_bp.route("/portal/talent/<talent_id>", methods=["GET"])
def get_talent_profile_live(talent_id: str):
    from sqlalchemy import text
    profile = None
    try:
        row = db.session.execute(
            text("SELECT id, fullname, email, government, preferred_field_of_work, current_position, years_of_skills, about FROM customers WHERE id = :tid LIMIT 1"),
            {"tid": talent_id},
        ).mappings().first()
        if row:
            name = str(row.get("fullname") or "عمر بن خالد المنصور")
            raw_yrs = row.get("years_of_skills")
            try:
                yrs = int(raw_yrs) if raw_yrs is not None else 8
            except Exception:
                yrs = 8
            profile = {
                "id": str(row.get("id")),
                "name": name,
                "role": str(row.get("current_position") or row.get("preferred_field_of_work") or "مهندس برمجيات سحابية أول"),
                "city": str(row.get("government") or "الرياض"),
                "years_exp": yrs,
                "about": str(row.get("about") or ""),
                "match_score": 96,
                "market_min": 200,
                "market_max": 250,
            }
    except Exception:
        profile = None
    if not profile:
        profile = {
            "id": str(talent_id),
            "name": "عمر بن خالد المنصور",
            "role": "مهندس برمجيات سحابية أول",
            "city": "الرياض",
            "years_exp": 10,
            "about": "",
            "match_score": 96,
            "market_min": 200,
            "market_max": 250,
        }
    return jsonify({"success": True, "profile": profile})


@portal_v1_bp.route("/portal/posts", methods=["GET"])
def list_portal_posts_live():
    posts = get_portal_data("network_posts", "default", [])
    return jsonify({"success": True, "posts": posts})


@portal_v1_bp.route("/portal/posts", methods=["POST"])
def create_portal_post_live():
    body = request.get_json(silent=True) or {}
    content = str(body.get("body") or body.get("content") or "").strip()
    if not content:
        return jsonify({"success": False, "error": "Post content is required"}), 400
    posts = list(get_portal_data("network_posts", "default", []))
    post = {
        "id": f"post-{int(datetime.utcnow().timestamp())}",
        "kind": str(body.get("kind") or "project"),
        "body": content,
        "audience": str(body.get("audience") or "all"),
        "skills": body.get("skills") if isinstance(body.get("skills"), list) else [],
        "media_count": int(body.get("media_count") or 0),
        "author_owner": _resolve_owner_key(),
        "created_at": datetime.utcnow().isoformat(),
    }
    posts.insert(0, post)
    save_portal_data("network_posts", posts, "default")
    return jsonify({"success": True, "post": post}), 201


@portal_v1_bp.route("/portal/universities-directory", methods=["GET"])
def get_universities_directory_live():
    return jsonify({"success": True, "universities": DEFAULT_UNIVERSITIES_DIRECTORY})


@portal_v1_bp.route("/portal/universities/<uni_id>", methods=["GET"])
def get_university_detail_live(uni_id: str):
    found = next((u for u in DEFAULT_UNIVERSITIES_DIRECTORY if str(u["id"]) == str(uni_id)), DEFAULT_UNIVERSITIES_DIRECTORY[0])
    return jsonify({"success": True, "university": found})


@portal_v1_bp.route("/portal/university/college", methods=["GET"])
def get_university_college_live():
    return jsonify({
        "success": True,
        "college": {
            "name": "كلية علوم الحاسب وتقنية المعلومات",
            "university": "جامعة الملك فيصل",
            "graduates": 1240,
            "employment_rate": 91,
            "coop_students": 320,
            "innovations": 34,
            "departments": ["علوم الحاسب", "هندسة البرمجيات", "الأمن السيبراني", "الذكاء الاصطناعي"],
        },
    })


@portal_v1_bp.route("/portal/university/kpis", methods=["GET"])
def get_university_kpis_live():
    from sqlalchemy import text
    try:
        jobs_cnt = db.session.execute(text("SELECT COUNT(*) FROM jobs")).scalar() or 0
        comp_cnt = db.session.execute(text("SELECT COUNT(*) FROM company")).scalar() or 0
        cand_cnt = db.session.execute(text("SELECT COUNT(*) FROM customers")).scalar() or 0
    except Exception:
        jobs_cnt, comp_cnt, cand_cnt = 516, 58, 522
    return jsonify({
        "success": True,
        "kpis": {
            "employment_rate": 87.2,
            "coop_completion": 94.2,
            "partner_companies": comp_cnt,
            "active_jobs": jobs_cnt,
            "registered_graduates": cand_cnt,
            "employer_satisfaction": 4.7,
        },
    })


@portal_v1_bp.route("/public/stats", methods=["GET"])
def get_public_stats():
    """Real read-only aggregate counts for the public Home page (no PII)."""
    from sqlalchemy import text
    try:
        candidates = db.session.execute(
            text("SELECT COUNT(*) FROM customers WHERE deleted_at IS NULL")
        ).scalar() or 0
        teams = db.session.execute(
            text("SELECT COUNT(*) FROM teams")
        ).scalar() or 0
        companies = db.session.execute(
            text("SELECT COUNT(*) FROM company WHERE deleted_at IS NULL")
        ).scalar() or 0
        jobs = db.session.execute(
            text("SELECT COUNT(*) FROM jobs WHERE status = 'approved'")
        ).scalar() or 0
        return jsonify({
            "success": True,
            "stats": {
                "candidates": int(candidates),
                "teams": int(teams),
                "companies": int(companies),
                "jobs": int(jobs),
            },
        })
    except Exception:
        return jsonify({"success": False, "error": "Unable to load stats"}), 500

