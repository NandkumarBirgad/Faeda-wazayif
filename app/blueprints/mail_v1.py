"""
app/blueprints/mail_v1.py — Persistent Gmail-Style REST API for Faeda Mail.
Handles folders (inbox, sent, drafts, archived, trash), search, starred, bulk actions,
threaded replies/forwards, directory autocomplete, and optional SMTP dispatch.
"""
import uuid
from datetime import datetime
from flask import Blueprint, request, jsonify, session
from sqlalchemy import or_
from app import db
from services.mail_box import OfficialMail, seed_default_official_mails
from services.company import Company
from services.university import University
from services.customer import Customers

mail_v1_bp = Blueprint("mail_v1", __name__)


def _resolve_scope_identity():
    """Return current actor identity strictly from the verified Flask session, or None."""
    if "admin_id" in session:
        return "admin", "إدارة المنصة", "ali@faeda.com"
    if "company_id" in session:
        comp = Company.query.get(session["company_id"])
        if comp:
            return (
                f"company:{comp.id}",
                comp.company_arabic_name or comp.company_english_name or "حساب الشركة",
                comp.company_email or "company@faeda.jobs",
            )
    if "user_id" in session:
        cand = Customers.query.get(session["user_id"])
        if cand:
            return f"candidate:{cand.id}", cand.fullname or "مرشح فائدة", cand.email or "candidate@faeda.jobs"
    if "university_id" in session:
        univ = University.query.get(session["university_id"])
        if univ:
            return (
                f"university:{univ.id}",
                univ.name_ar or univ.name_en or "حساب الجامعة",
                univ.email or univ.career_center_email or "university@faeda.jobs",
            )
    return None


@mail_v1_bp.before_request
def _require_mail_auth():
    if request.method == "OPTIONS":
        return None
    if _resolve_scope_identity() is None:
        return jsonify({"success": False, "message": "يجب تسجيل الدخول للوصول إلى البريد"}), 401


def _build_mail_directory():
    """Compile autocomplete recipient contacts across departments, companies, universities & candidates."""
    contacts = [
        {"name": "قسم التسويق والتصميم", "email": "marketing@faeda.jobs", "type": "internal"},
        {"name": "قسم تقنية المعلومات", "email": "it@faeda.jobs", "type": "internal"},
        {"name": "الموارد البشرية", "email": "hr@faeda.jobs", "type": "internal"},
        {"name": "المالية والمحاسبة", "email": "finance@faeda.jobs", "type": "internal"},
        {"name": "إدارة المنصة", "email": "ali@faeda.com", "type": "internal"},
    ]
    try:
        for u in University.query.limit(8).all():
            em = u.email or u.career_center_email
            if em:
                contacts.append({"name": u.name_ar or u.name_en or em, "email": em, "type": "universities"})
        for c in Company.query.limit(8).all():
            if c.company_email:
                contacts.append({
                    "name": c.company_arabic_name or c.company_english_name or c.company_email,
                    "email": c.company_email,
                    "type": "companies",
                })
        for cand in Customers.query.limit(8).all():
            if cand.email:
                contacts.append({"name": cand.fullname or cand.email, "email": cand.email, "type": "clients"})
    except Exception:
        pass
    return contacts


@mail_v1_bp.route("/api/v1/mail", methods=["GET"])
def api_list_mails():
    """GET /api/v1/mail — List mail messages with Gmail folder counts & directory."""
    seed_default_official_mails()

    folder = (request.args.get("folder") or "inbox").strip().lower()
    category = (request.args.get("category") or "all").strip().lower()
    q = (request.args.get("q") or "").strip()
    starred_only = request.args.get("starred") == "true"
    unread_only = request.args.get("unread") == "true"

    base_q = OfficialMail.query

    all_rows = OfficialMail.query.order_by(OfficialMail.created_at.desc()).all()

    counts = {
        "inbox": sum(1 for m in all_rows if m.folder == "inbox"),
        "inbox_unread": sum(1 for m in all_rows if m.folder == "inbox" and not m.is_read),
        "starred": sum(1 for m in all_rows if m.is_starred and m.folder != "trash"),
        "sent": sum(1 for m in all_rows if m.folder == "sent"),
        "drafts": sum(1 for m in all_rows if m.folder == "drafts"),
        "archived": sum(1 for m in all_rows if m.folder == "archived"),
        "trash": sum(1 for m in all_rows if m.folder == "trash"),
        "all_mail": sum(1 for m in all_rows if m.folder != "trash"),
    }

    if folder == "starred":
        base_q = base_q.filter(OfficialMail.is_starred.is_(True), OfficialMail.folder != "trash")
    elif folder == "all":
        base_q = base_q.filter(OfficialMail.folder != "trash")
    else:
        base_q = base_q.filter(OfficialMail.folder == folder)

    if category != "all":
        if category == "clients":
            base_q = base_q.filter(OfficialMail.category.in_(["clients", "companies", "universities"]))
        else:
            base_q = base_q.filter(OfficialMail.category == category)

    if starred_only:
        base_q = base_q.filter(OfficialMail.is_starred.is_(True))
    if unread_only:
        base_q = base_q.filter(OfficialMail.is_read.is_(False))

    if q:
        like_pat = f"%{q}%"
        base_q = base_q.filter(
            or_(
                OfficialMail.subject.ilike(like_pat),
                OfficialMail.body.ilike(like_pat),
                OfficialMail.sender_name.ilike(like_pat),
                OfficialMail.sender_email.ilike(like_pat),
                OfficialMail.recipient_name.ilike(like_pat),
                OfficialMail.recipient_email.ilike(like_pat),
            )
        )

    rows = base_q.order_by(OfficialMail.created_at.desc()).all()

    # Build thread index so UI shows full Gmail conversation stack
    threads = {}
    for m in all_rows:
        if m.folder == "trash" and folder != "trash":
            continue
        threads.setdefault(m.thread_id, []).append(m.to_dict())
    for tid in threads:
        threads[tid].sort(key=lambda item: item["created_at"])

    return jsonify({
        "success": True,
        "mails": [m.to_dict() for m in rows],
        "threads": threads,
        "counts": counts,
        "directory": _build_mail_directory(),
    }), 200


@mail_v1_bp.route("/api/v1/mail", methods=["POST"])
def api_send_or_draft_mail():
    """POST /api/v1/mail — Send a new email, reply, forward, or save draft."""
    data = request.get_json() or {}
    _, actor_name, actor_email = _resolve_scope_identity()

    is_draft = bool(data.get("is_draft"))
    recipient = (data.get("recipient") or data.get("to") or "").strip()
    recipient_name = (data.get("recipient_name") or recipient or "مستلم").strip()
    cc_emails = (data.get("cc") or data.get("cc_emails") or "").strip()
    bcc_emails = (data.get("bcc") or data.get("bcc_emails") or "").strip()
    subject = (data.get("subject") or "").strip() or "(بدون موضوع)"
    body = (data.get("body") or "").strip()

    if not is_draft and (not recipient or not body):
        return jsonify({"success": False, "message": "يرجى إدخال المستلم ونص الرسالة"}), 400

    thread_id = (data.get("thread_id") or "").strip() or f"thr-{uuid.uuid4().hex[:8]}"
    category = (data.get("category") or "").strip()
    if not category:
        lower_r = recipient.lower()
        if ".edu" in lower_r or "جامعة" in recipient_name:
            category = "universities"
        elif "@faeda." in lower_r or "قسم" in recipient_name:
            category = "internal"
        else:
            category = "clients"

    labels = data.get("labels")
    if isinstance(labels, list):
        labels_str = ",".join(str(x).strip() for x in labels if str(x).strip())
    elif isinstance(labels, str):
        labels_str = labels
    else:
        labels_str = "داخلي" if category == "internal" else "عملاء"

    mail = OfficialMail(
        thread_id=thread_id,
        owner_scope="admin",
        folder="drafts" if is_draft else "sent",
        category=category,
        sender_name=actor_name,
        sender_email=actor_email,
        recipient_name=recipient_name,
        recipient_email=recipient or "draft@faeda.jobs",
        cc_emails=cc_emails,
        bcc_emails=bcc_emails,
        subject=subject[:255],
        body=body,
        attachment_name=data.get("attachment_name"),
        attachment_size=data.get("attachment_size"),
        attachment_data=data.get("attachment_data"),
        labels=labels_str[:255],
        is_read=True,
        is_starred=bool(data.get("is_starred", False)),
        created_at=datetime.utcnow(),
    )
    db.session.add(mail)

    # Remove old draft if sending an existing draft
    source_draft_id = data.get("draft_id")
    if not is_draft and source_draft_id:
        old_draft = OfficialMail.query.get(source_draft_id)
        if old_draft and old_draft.folder == "drafts":
            db.session.delete(old_draft)

    db.session.commit()

    # Optional real SMTP attempt when an external email address is provided
    if not is_draft and "@" in recipient and not recipient.endswith((".example", ".demo", ".test")):
        try:
            from services.email_service import email_service
            if hasattr(email_service, "send_contact_message_email"):
                email_service.send_contact_message_email(
                    sender_email=actor_email,
                    subject=subject,
                    message_text=f"To: {recipient}\n\n{body}",
                )
        except Exception:
            pass

    return jsonify({"success": True, "mail": mail.to_dict()}), 201


@mail_v1_bp.route("/api/v1/mail/<int:mail_id>", methods=["PATCH"])
def api_update_mail(mail_id):
    """PATCH /api/v1/mail/:id — Update star, read state, folder, labels, or draft content."""
    mail = OfficialMail.query.get(mail_id)
    if not mail:
        return jsonify({"success": False, "message": "الرسالة غير موجودة"}), 404

    data = request.get_json() or {}
    if "is_read" in data:
        mail.is_read = bool(data["is_read"])
    if "is_starred" in data:
        mail.is_starred = bool(data["is_starred"])
    if "folder" in data and data["folder"] in ("inbox", "sent", "drafts", "archived", "trash"):
        mail.folder = data["folder"]
    if "labels" in data:
        if isinstance(data["labels"], list):
            mail.labels = ",".join(str(x).strip() for x in data["labels"] if str(x).strip())[:255]
        elif isinstance(data["labels"], str):
            mail.labels = data["labels"][:255]
    if mail.folder == "drafts":
        if "subject" in data:
            mail.subject = str(data["subject"])[:255]
        if "body" in data:
            mail.body = str(data["body"])
        if "recipient" in data:
            mail.recipient_email = str(data["recipient"])[:255]
            mail.recipient_name = str(data.get("recipient_name") or data["recipient"])[:160]

    db.session.commit()
    return jsonify({"success": True, "mail": mail.to_dict()}), 200


@mail_v1_bp.route("/api/v1/mail/bulk", methods=["POST"])
def api_bulk_mail_action():
    """POST /api/v1/mail/bulk — Gmail-style bulk toolbar actions across selected IDs."""
    data = request.get_json() or {}
    ids = data.get("ids") or []
    action = (data.get("action") or "").strip().lower()
    if not ids or action not in ("read", "unread", "star", "unstar", "archive", "trash", "restore", "delete_forever"):
        return jsonify({"success": False, "message": "إجراء غير صالح"}), 400

    rows = OfficialMail.query.filter(OfficialMail.id.in_(ids)).all()
    for m in rows:
        if action == "read":
            m.is_read = True
        elif action == "unread":
            m.is_read = False
        elif action == "star":
            m.is_starred = True
        elif action == "unstar":
            m.is_starred = False
        elif action == "archive":
            m.folder = "archived"
        elif action == "trash":
            m.folder = "trash"
        elif action == "restore":
            m.folder = "inbox"
        elif action == "delete_forever":
            db.session.delete(m)

    db.session.commit()
    return jsonify({"success": True, "affected": len(rows)}), 200


@mail_v1_bp.route("/api/v1/mail/<int:mail_id>", methods=["DELETE"])
def api_delete_mail(mail_id):
    """DELETE /api/v1/mail/:id — Move to trash or permanently delete if already in trash."""
    mail = OfficialMail.query.get(mail_id)
    if not mail:
        return jsonify({"success": False, "message": "الرسالة غير موجودة"}), 404

    if mail.folder == "trash":
        db.session.delete(mail)
        db.session.commit()
        return jsonify({"success": True, "deleted": True}), 200

    mail.folder = "trash"
    db.session.commit()
    return jsonify({"success": True, "mail": mail.to_dict()}), 200

