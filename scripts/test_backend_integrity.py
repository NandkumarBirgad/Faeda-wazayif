# ==============================================================================
# scripts/test_backend_integrity.py
# Verification suite for Flask backend blueprints, endpoints and DB integrity.
# ==============================================================================

import os
import sys
import json

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from app import create_app, db
from services.subscription import SubscriptionPlan, Subscription, Payment
from services.job_category import JobCategory

def test_backend():
    app = create_app()
    client = app.test_client()

    print("==================================================")
    print("RUNNING BACKEND & DATABASE INTEGRITY TEST SUITE")
    print("==================================================")

    passed = 0
    total = 0

    # 1. Billing Plans endpoint
    total += 1
    res = client.get('/api/v1/billing/plans')
    if res.status_code == 200:
        data = res.get_json()
        plans = data.get('plans', [])
        print(f" [PASS] GET /api/v1/billing/plans -> 200 OK ({len(plans)} plans returned)")
        passed += 1
    else:
        print(f" [FAIL] GET /api/v1/billing/plans -> {res.status_code}: {res.data}")

    # 2. Market Insights Salary endpoint
    total += 1
    res = client.get('/api/market-insights/salary')
    if res.status_code == 200:
        data = res.get_json()
        print(f" [PASS] GET /api/market-insights/salary -> 200 OK")
        passed += 1
    else:
        print(f" [FAIL] GET /api/market-insights/salary -> {res.status_code}")

    # 3. Market Insights Trends endpoint
    total += 1
    res = client.get('/api/market-insights/trends')
    if res.status_code == 200:
        print(f" [PASS] GET /api/market-insights/trends -> 200 OK")
        passed += 1
    else:
        print(f" [FAIL] GET /api/market-insights/trends -> {res.status_code}")

    # 4. Campaigns feed
    total += 1
    res = client.get('/api/v1/campaigns')
    if res.status_code == 200:
        camps = res.get_json().get('campaigns', [])
        print(f" [PASS] GET /api/v1/campaigns -> 200 OK ({len(camps)} campaigns returned)")
        passed += 1
    else:
        print(f" [FAIL] GET /api/v1/campaigns -> {res.status_code}")

    # 5. Core / Health check
    total += 1
    res = client.get('/')
    if res.status_code in (200, 302):
        print(f" [PASS] GET / (Root landing / redirect) -> {res.status_code}")
        passed += 1
    else:
        print(f" [FAIL] GET / -> {res.status_code}")

    # 6. Database entities count test
    total += 1
    with app.app_context():
        p_count = SubscriptionPlan.query.count()
        s_count = Subscription.query.count()
        pay_count = Payment.query.count()
        cat_count = JobCategory.query.count()
        if p_count >= 3 and s_count >= 10 and pay_count >= 10 and cat_count >= 10:
            print(f" [PASS] Database counts: Plans={p_count}, Subs={s_count}, Payments={pay_count}, Categories={cat_count}")
            passed += 1
        else:
            print(f" [FAIL] Database counts: Plans={p_count}, Subs={s_count}, Payments={pay_count}, Categories={cat_count}")

    print("==================================================")
    print(f"TEST RESULTS: {passed}/{total} CHECKS PASSED")
    print("==================================================")
    return passed == total

if __name__ == '__main__':
    success = test_backend()
    sys.exit(0 if success else 1)
