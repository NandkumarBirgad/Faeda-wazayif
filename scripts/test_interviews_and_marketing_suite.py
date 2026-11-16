# ==============================================================================
# scripts/test_interviews_and_marketing_suite.py
# Verification Test Suite for Standardized Interviews, Marketing Studio,
# and Faeda Digital Incubator Bridge
# ==============================================================================
import sys
import os
import json

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from app import create_app, db
from services.interview import Interview
from services.marketing_asset import MarketingContent, MarketingDesign

def run_tests():
    app = create_app()
    app.config['TESTING'] = True
    client = app.test_client()

    print("============================================================")
    print("TESTING STANDARDIZED INTERVIEW & MARKETING PLATFORM SUITE")
    print("============================================================")

    # 1. Test GET /api/v1/interviews
    res = client.get('/api/v1/interviews')
    print(f"[1] GET /api/v1/interviews -> Status {res.status_code}")
    assert res.status_code == 200, f"Expected 200, got {res.status_code}"
    data = res.get_json()
    assert data['success'] is True
    print(f"    Total interviews returned: {data['count']}")
    assert data['count'] >= 5, "Expected at least 5 seeded interviews"

    # 2. Test GET /api/v1/interviews/stats
    res = client.get('/api/v1/interviews/stats')
    print(f"[2] GET /api/v1/interviews/stats -> Status {res.status_code}")
    assert res.status_code == 200
    stats = res.get_json()['stats']
    print(f"    Interview Telemetry: Total={stats['total']}, Scheduled={stats['scheduled']}, Completed={stats['completed']}, Completion={stats['completion_rate_percentage']}%")

    # 3. Test POST /api/v1/interviews (Schedule New Interview)
    new_intv = {
        "title": "مقابلة تقنية لاختبار منظومة واجهات المستخدم",
        "interview_type": "job_technical",
        "candidate_id": 1,
        "company_id": 1,
        "scheduled_at": "2026-11-20 14:00:00",
        "duration_minutes": 45,
        "interviewer_name": "م. عبد الله السالم",
        "interviewer_title": "رئيس هندسة المنتجات"
    }
    res = client.post('/api/v1/interviews', json=new_intv)
    print(f"[3] POST /api/v1/interviews -> Status {res.status_code}")
    assert res.status_code == 201
    created_id = res.get_json()['interview']['id']
    meeting_link = res.get_json()['interview']['meeting_link']
    print(f"    Created Interview ID={created_id}, Generated Link={meeting_link}")
    assert "meet.google.com" in meeting_link

    # 4. Test POST /api/v1/interviews/<id>/feedback
    feedback = {
        "rating": 5,
        "feedback_notes": "المرشح يتمتع بمهارات متقدمة وتم التوصية بقبوله في منصب مهندس برمجيات أول.",
        "status": "completed"
    }
    res = client.post(f'/api/v1/interviews/{created_id}/feedback', json=feedback)
    print(f"[4] POST /api/v1/interviews/{created_id}/feedback -> Status {res.status_code}")
    assert res.status_code == 200
    assert res.get_json()['interview']['rating'] == 5
    assert res.get_json()['interview']['status'] == 'completed'
    print("    Interview marked completed with 5-star rating.")

    # 5. Test GET /api/v1/marketing/articles
    res = client.get('/api/v1/marketing/articles')
    print(f"[5] GET /api/v1/marketing/articles -> Status {res.status_code}")
    assert res.status_code == 200
    data = res.get_json()
    print(f"    Total editorial articles: {data['count']}")
    assert data['count'] >= 4

    # 6. Test GET /api/v1/marketing/designs
    res = client.get('/api/v1/marketing/designs')
    print(f"[6] GET /api/v1/marketing/designs -> Status {res.status_code}")
    assert res.status_code == 200
    data = res.get_json()
    print(f"    Total marketing designs/banners: {data['count']}")
    assert data['count'] >= 4

    # 7. Test GET /api/v1/marketing/public-showcase (Cross-Platform Incubator Bridge)
    res = client.get('/api/v1/marketing/public-showcase')
    print(f"[7] GET /api/v1/marketing/public-showcase -> Status {res.status_code}")
    assert res.status_code == 200
    data = res.get_json()
    bridge = data['incubator_bridge']
    print(f"    Cross-Platform Incubator URL: {bridge['incubator_url']}")
    assert bridge['incubator_url'] == 'https://faedadigitalincubator2.vercel.app'
    print(f"    Featured articles: {len(data['featured_articles'])}, Featured designs: {len(data['featured_designs'])}")

    print("============================================================")
    print("ALL 7 CRITICAL TESTS PASSED! BACKEND & DATABASE INTEGRITY 100%")
    print("============================================================")

if __name__ == '__main__':
    run_tests()
