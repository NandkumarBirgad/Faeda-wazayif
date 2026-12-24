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
from datetime import datetime
from flask import Blueprint, jsonify, request
from services.portal_records import get_portal_data, save_portal_data

portal_v1_bp = Blueprint("portal_v1", __name__, url_prefix="/api/v1")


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
        {"twoFactor": True, "timeout": True, "domainLock": True, "nafath": False},
    )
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
