# ==============================================================================
# app/blueprints/marketing_v1.py
# Marketing Operations, Dynamic Content Publishing, and Design Assets REST APIs
# Supports Faeda Wazayif and Faeda Digital Incubator Cross-Platform Bridge
# ==============================================================================
import os
from datetime import datetime
from flask import Blueprint, request, jsonify, current_app, url_for
from werkzeug.utils import secure_filename
from app import db
from services.marketing_asset import MarketingContent, MarketingDesign, SitePageBlock, seed_default_site_blocks
from app.blueprints.admin_v1 import admin_api_required

marketing_v1_bp = Blueprint('marketing_v1_bp', __name__)

ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'webp', 'svg', 'gif', 'pdf'}


def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


@marketing_v1_bp.route('/api/v1/marketing/articles', methods=['GET'])
def api_get_marketing_articles():
    """List marketing content articles with filtering."""
    status = request.args.get('status')
    category = request.args.get('category')
    target_site = request.args.get('target_site')

    query = MarketingContent.query

    if status and status != 'all':
        query = query.filter_by(status=status)
    if category and category != 'all':
        query = query.filter_by(category=category)
    if target_site and target_site != 'all':
        query = query.filter(MarketingContent.target_site.in_([target_site, 'both']))

    articles = query.order_by(MarketingContent.created_at.desc()).all()

    return jsonify({
        'success': True,
        'count': len(articles),
        'articles': [a.to_dict() for a in articles]
    }), 200


@marketing_v1_bp.route('/api/v1/marketing/articles', methods=['POST'])
@admin_api_required('marketing.crud')
def api_create_marketing_article(admin):
    """Create or publish a new article / editorial guide."""
    data = request.get_json() or {}

    title_ar = data.get('title_ar')
    if not title_ar:
        return jsonify({'success': False, 'message': 'Arabic title is required'}), 400

    article = MarketingContent(
        title_ar=title_ar,
        title_en=data.get('title_en'),
        content_ar=data.get('content_ar'),
        content_en=data.get('content_en'),
        category=data.get('category', 'general'),
        author=data.get('author', 'فريق التحرير المهني - فائدة'),
        status=data.get('status', 'published'),
        read_time=data.get('read_time', '4 دقائق'),
        target_site=data.get('target_site', 'both'),
        featured_image=data.get('featured_image')
    )

    db.session.add(article)
    db.session.commit()

    return jsonify({
        'success': True,
        'message': 'Article created successfully',
        'article': article.to_dict()
    }), 201


@marketing_v1_bp.route('/api/v1/marketing/articles/<int:id>', methods=['PUT'])
@admin_api_required('marketing.crud')
def api_update_marketing_article(admin, id):
    """Update existing marketing article."""
    article = MarketingContent.query.get(id)
    if not article:
        return jsonify({'success': False, 'message': 'Article not found'}), 404

    data = request.get_json() or {}
    if 'title_ar' in data:
        article.title_ar = data['title_ar']
    if 'title_en' in data:
        article.title_en = data['title_en']
    if 'content_ar' in data:
        article.content_ar = data['content_ar']
    if 'content_en' in data:
        article.content_en = data['content_en']
    if 'category' in data:
        article.category = data['category']
    if 'status' in data:
        article.status = data['status']
    if 'read_time' in data:
        article.read_time = data['read_time']
    if 'target_site' in data:
        article.target_site = data['target_site']
    if 'featured_image' in data:
        article.featured_image = data['featured_image']

    db.session.commit()

    return jsonify({
        'success': True,
        'message': 'Article updated successfully',
        'article': article.to_dict()
    }), 200


@marketing_v1_bp.route('/api/v1/marketing/articles/<int:id>', methods=['DELETE'])
@admin_api_required('marketing.crud')
def api_delete_marketing_article(admin, id):
    """Delete marketing article."""
    article = MarketingContent.query.get(id)
    if not article:
        return jsonify({'success': False, 'message': 'Article not found'}), 404

    db.session.delete(article)
    db.session.commit()

    return jsonify({'success': True, 'message': 'Article deleted successfully'}), 200


@marketing_v1_bp.route('/api/v1/marketing/designs', methods=['GET'])
def api_get_marketing_designs():
    """List design assets and banners with filtering."""
    target_site = request.args.get('target_site')

    query = MarketingDesign.query.filter_by(is_active=True)
    if target_site and target_site != 'all':
        query = query.filter(MarketingDesign.target_site.in_([target_site, 'both']))

    designs = query.order_by(MarketingDesign.created_at.desc()).all()

    return jsonify({
        'success': True,
        'count': len(designs),
        'designs': [d.to_dict() for d in designs]
    }), 200


@marketing_v1_bp.route('/api/v1/marketing/designs', methods=['POST'])
@admin_api_required('marketing.crud')
def api_create_marketing_design(admin):
    """Register a new design asset, banner, or creative visual."""
    data = request.get_json() or {}

    title = data.get('title')
    file_url = data.get('file_url')
    if not title or not file_url:
        return jsonify({'success': False, 'message': 'Title and file_url are required'}), 400

    design = MarketingDesign(
        title=title,
        designer=data.get('designer', 'فريق التصميم والتسويق'),
        dimensions=data.get('dimensions', '1920x1080 px'),
        format=data.get('format', 'PNG / WebP'),
        file_url=file_url,
        usage_tag=data.get('usage_tag', 'واجهات الموقع والحملات'),
        target_site=data.get('target_site', 'both'),
        is_active=True
    )

    db.session.add(design)
    db.session.commit()

    return jsonify({
        'success': True,
        'message': 'Design asset saved successfully',
        'design': design.to_dict()
    }), 201


@marketing_v1_bp.route('/api/v1/marketing/designs/<int:id>', methods=['PUT'])
@admin_api_required('marketing.crud')
def api_update_marketing_design(admin, id):
    """Update existing design asset metadata or URL."""
    design = MarketingDesign.query.get(id)
    if not design:
        return jsonify({'success': False, 'message': 'Design not found'}), 404

    data = request.get_json() or {}
    for field in ('title', 'designer', 'dimensions', 'format', 'file_url', 'usage_tag', 'target_site'):
        if field in data:
            setattr(design, field, data[field])
    if 'is_active' in data:
        design.is_active = bool(data['is_active'])

    db.session.commit()
    return jsonify({
        'success': True,
        'message': 'Design updated successfully',
        'design': design.to_dict()
    }), 200


@marketing_v1_bp.route('/api/v1/marketing/designs/<int:id>', methods=['DELETE'])
@admin_api_required('marketing.crud')
def api_delete_marketing_design(admin, id):
    """Delete or deactivate design asset."""
    design = MarketingDesign.query.get(id)
    if not design:
        return jsonify({'success': False, 'message': 'Design not found'}), 404

    db.session.delete(design)
    db.session.commit()

    return jsonify({'success': True, 'message': 'Design asset removed successfully'}), 200


@marketing_v1_bp.route('/api/v1/marketing/upload-asset', methods=['POST'])
@admin_api_required('marketing.crud')
def api_upload_marketing_asset(admin):
    """
    Upload a banner, creative image, or marketing design.
    Saves file to static uploads folder and returns URL.
    """
    if 'file' not in request.files:
        return jsonify({'success': False, 'message': 'No file part in request'}), 400

    file = request.files['file']
    if file.filename == '':
        return jsonify({'success': False, 'message': 'No selected file'}), 400

    if file and allowed_file(file.filename):
        filename = secure_filename(file.filename)
        timestamp = int(datetime.utcnow().timestamp())
        unique_filename = f"mkt_{timestamp}_{filename}"

        upload_dir = os.path.join(current_app.root_path, 'static', 'uploads', 'marketing')
        os.makedirs(upload_dir, exist_ok=True)

        file_path = os.path.join(upload_dir, unique_filename)
        file.save(file_path)

        file_url = f"/static/uploads/marketing/{unique_filename}"

        return jsonify({
            'success': True,
            'message': 'File uploaded successfully',
            'file_url': file_url,
            'filename': unique_filename
        }), 201

    return jsonify({'success': False, 'message': 'File type not allowed'}), 400


@marketing_v1_bp.route('/api/v1/marketing/public-showcase', methods=['GET'])
def api_get_public_showcase():
    """
    Public endpoint providing live articles, top designs, and
    Faeda Digital Incubator bridge connection metadata.
    """
    articles = MarketingContent.query.filter_by(status='published').order_by(MarketingContent.created_at.desc()).limit(3).all()
    designs = MarketingDesign.query.filter_by(is_active=True).order_by(MarketingDesign.downloads_count.desc()).limit(3).all()

    return jsonify({
        'success': True,
        'incubator_bridge': {
            'incubator_name': 'حاضنة فائدة الرقمية - المنظومة الوطنية لدعم وتسريع الشركات الناشئة',
            'incubator_url': 'https://faedadigitalincubator2.vercel.app',
            'status': 'active',
            'description_ar': 'بوابة الربط الأكاديمي والاستثماري بين مشاريع التخرج الجامعية وحاضنة فائدة الرقمية المعتمدة.',
            'description_en': 'Seamless academic and venture bridge connecting graduation capstones to accredited Faeda Digital Incubator programs.'
        },
        'featured_articles': [a.to_dict() for a in articles],
        'featured_designs': [d.to_dict() for d in designs]
    }), 200


# ==============================================================================
# SELF-SERVICE SITE PAGE & TARGET AUDIENCE CMS BUILDER
# ==============================================================================

@marketing_v1_bp.route('/api/v1/cms/blocks', methods=['GET'])
def api_get_cms_blocks():
    """
    Public & Admin endpoint to list customizable site blocks and target-group icons.
    Query params: page_key, target_group, include_inactive ('true')
    """
    seed_default_site_blocks()
    page_key = (request.args.get('page_key') or '').strip()
    target_group = (request.args.get('target_group') or '').strip()
    include_inactive = request.args.get('include_inactive', 'false').lower() == 'true'

    query = SitePageBlock.query
    if page_key and page_key != 'all':
        query = query.filter_by(page_key=page_key)
    if target_group and target_group != 'all':
        query = query.filter_by(target_group=target_group)
    if not include_inactive:
        query = query.filter_by(is_active=True)

    blocks = query.order_by(SitePageBlock.page_key.asc(), SitePageBlock.display_order.asc(), SitePageBlock.id.asc()).all()
    return jsonify({
        'success': True,
        'count': len(blocks),
        'blocks': [b.to_dict() for b in blocks],
    }), 200


@marketing_v1_bp.route('/api/v1/cms/blocks', methods=['POST'])
@admin_api_required('marketing.crud')
def api_create_cms_block(admin):
    """Allow Admin/Client owners to add a new customizable page section or audience icon block."""
    data = request.get_json() or {}
    title_ar = (data.get('title_ar') or '').strip()
    title_en = (data.get('title_en') or '').strip()
    if not title_ar and not title_en:
        return jsonify({'success': False, 'message': 'Title (Arabic or English) is required'}), 400

    block = SitePageBlock(
        page_key=(data.get('page_key') or 'home').strip(),
        section_key=(data.get('section_key') or f"custom_{int(datetime.utcnow().timestamp())}").strip(),
        target_group=(data.get('target_group') or 'all').strip(),
        icon_name=(data.get('icon_name') or 'Sparkles').strip(),
        badge_ar=(data.get('badge_ar') or '').strip(),
        badge_en=(data.get('badge_en') or '').strip(),
        title_ar=title_ar or title_en,
        title_en=title_en or title_ar,
        body_ar=(data.get('body_ar') or '').strip(),
        body_en=(data.get('body_en') or '').strip(),
        cta_text_ar=(data.get('cta_text_ar') or '').strip(),
        cta_text_en=(data.get('cta_text_en') or '').strip(),
        cta_link=(data.get('cta_link') or '').strip(),
        display_order=int(data.get('display_order') or 1),
        is_active=bool(data.get('is_active', True)),
        updated_by=getattr(admin, 'username', None) or 'Admin',
    )
    db.session.add(block)
    db.session.commit()
    return jsonify({'success': True, 'block': block.to_dict()}), 201


@marketing_v1_bp.route('/api/v1/cms/blocks/<int:block_id>', methods=['PUT'])
@admin_api_required('marketing.crud')
def api_update_cms_block(admin, block_id):
    """Allow Admin/Client owners to edit any page section, copy, icon, or visibility."""
    block = SitePageBlock.query.get_or_404(block_id)
    data = request.get_json() or {}

    for field in [
        'page_key', 'section_key', 'target_group', 'icon_name',
        'badge_ar', 'badge_en', 'title_ar', 'title_en',
        'body_ar', 'body_en', 'cta_text_ar', 'cta_text_en', 'cta_link'
    ]:
        if field in data and data[field] is not None:
            setattr(block, field, str(data[field]).strip())

    if 'display_order' in data:
        try:
            block.display_order = int(data['display_order'])
        except (TypeError, ValueError):
            pass
    if 'is_active' in data:
        block.is_active = bool(data['is_active'])

    block.updated_by = getattr(admin, 'username', None) or 'Admin'
    db.session.commit()
    return jsonify({'success': True, 'block': block.to_dict()}), 200


@marketing_v1_bp.route('/api/v1/cms/blocks/<int:block_id>', methods=['DELETE'])
@admin_api_required('marketing.crud')
def api_delete_cms_block(admin, block_id):
    """Delete a custom CMS page block."""
    block = SitePageBlock.query.get_or_404(block_id)
    db.session.delete(block)
    db.session.commit()
    return jsonify({'success': True, 'message': 'Site block deleted successfully'}), 200
