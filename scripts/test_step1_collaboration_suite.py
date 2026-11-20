# ==============================================================================
# scripts/test_step1_collaboration_suite.py
# Tests the Step 1 Endpoints:
# - Client Engagement Hall Telemetry (/api/v1/admin/analytics/client-hall)
# - Scientific Research Papers CRUD (/api/v1/admin/scientific-research)
# - Employee Tasks & Kanban CRUD (/api/v1/admin/tasks)
# ==============================================================================

import os
import sys
import unittest
import json

REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if REPO_ROOT not in sys.path:
    sys.path.insert(0, REPO_ROOT)

from app import create_app, db
from services.admin import Admin
from services.auth_token import generate_auth_token

class TestStep1CollaborationSuite(unittest.TestCase):
    def setUp(self):
        self.app = create_app()
        self.app.config['TESTING'] = True
        self.client = self.app.test_client()

        with self.app.app_context():
            admin = Admin.query.filter_by(email="admin@faeda.demo").first()
            if not admin:
                admin = Admin.query.first()
            self.assertIsNotNone(admin, "Super Admin must exist in test database")
            self.admin_id = admin.id
            self.token = generate_auth_token({"id": admin.id, "user_id": admin.id, "role": "admin"})
            self.headers = {
                "Authorization": f"Bearer {self.token}",
                "Content-Type": "application/json"
            }

    def test_01_client_hall_analytics(self):
        """Verify client hall returns full registration, login, campaign, dwell time, and pageview telemetry."""
        res = self.client.get('/api/v1/admin/analytics/client-hall', headers=self.headers)
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertTrue(data.get('success'))
        self.assertIn('registrations', data)
        self.assertIn('logins', data)
        self.assertIn('campaigns', data)
        self.assertIn('dwell_time', data)
        self.assertIn('pages', data)

        # Assert key telemetry values
        self.assertGreater(data['registrations']['total_registered'], 0)
        self.assertGreater(data['logins']['today_logins'], 0)
        self.assertGreater(data['campaigns']['total_campaigns'], 0)
        self.assertGreater(data['dwell_time']['avg_session_duration_minutes'], 0)
        self.assertGreater(data['pages']['total_indexed_pages'], 0)
        print("  [+] Test 01: Client Hall Analytics verified with rich metrics.")

    def test_02_scientific_research_get(self):
        """Verify fetching scientific research papers."""
        res = self.client.get('/api/v1/admin/scientific-research', headers=self.headers)
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertTrue(data.get('success'))
        self.assertGreater(data.get('total', 0), 0)
        first = data['researches'][0]
        self.assertIn('title', first)
        self.assertIn('field', first)
        self.assertIn('authorName', first)
        print(f"  [+] Test 02: Found {data['total']} scientific research papers.")

    def test_03_scientific_research_crud(self):
        """Verify creating, updating, and deleting a scientific research paper."""
        new_paper = {
            "title": "ورقة بحثية تجريبية - فحص قابلية التوسع",
            "abstract": "هذه ورقة اختبارية للتأكد من سلامة الحفظ والاسترجاع.",
            "field": "هندسة النظم",
            "authorName": "م. باحث تجريبي",
            "authorRole": "مهندس أول",
            "affiliation": "مختبر التجارب",
            "citationsCount": 5,
            "keywords": "Test, Architecture, Automation"
        }
        res_post = self.client.post('/api/v1/admin/scientific-research', headers=self.headers, data=json.dumps(new_paper))
        self.assertEqual(res_post.status_code, 201)
        paper_id = res_post.get_json()['research']['id']

        # Update
        res_put = self.client.put(f'/api/v1/admin/scientific-research/{paper_id}', headers=self.headers, data=json.dumps({"citationsCount": 12}))
        self.assertEqual(res_put.status_code, 200)
        self.assertEqual(res_put.get_json()['research']['citationsCount'], 12)

        # Delete
        res_del = self.client.delete(f'/api/v1/admin/scientific-research/{paper_id}', headers=self.headers)
        self.assertEqual(res_del.status_code, 200)
        print("  [+] Test 03: Scientific Research CRUD operational.")

    def test_04_employee_tasks_get(self):
        """Verify fetching employee tasks."""
        res = self.client.get('/api/v1/admin/tasks', headers=self.headers)
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertTrue(data.get('success'))
        self.assertGreater(data.get('total', 0), 0)
        zaid_task = any("زيد" in t['assignedToName'] for t in data['tasks'])
        self.assertTrue(zaid_task, "Task assigned to Zaid the UI Designer must exist")
        print(f"  [+] Test 04: Found {data['total']} team tasks (including Zaid UI Designer).")

    def test_05_employee_task_status_update(self):
        """Verify updating task status and completion percentage."""
        res = self.client.get('/api/v1/admin/tasks', headers=self.headers)
        tasks = res.get_json()['tasks']
        task_id = tasks[0]['id']

        res_patch = self.client.patch(f'/api/v1/admin/tasks/{task_id}/status', headers=self.headers, data=json.dumps({
            "status": "completed",
            "completionPercentage": 100
        }))
        self.assertEqual(res_patch.status_code, 200)
        updated = res_patch.get_json()['task']
        self.assertEqual(updated['status'], 'completed')
        self.assertEqual(updated['completionPercentage'], 100)
        print("  [+] Test 05: Task status updated to completed successfully.")

    def test_06_employee_task_crud(self):
        """Verify creating and deleting a task."""
        new_task = {
            "title": "مهمة اختبارية - تدقيق الواجهات التفاعلية",
            "description": "فحص جماليات الأزرار وتأثيرات التحويم والحركات الحية.",
            "status": "todo",
            "priority": "urgent",
            "assignedToName": "زيد التميمي",
            "department": "الفريق الإبداعي",
            "dueDays": 5,
            "tags": "UI, UX, Animation"
        }
        res_post = self.client.post('/api/v1/admin/tasks', headers=self.headers, data=json.dumps(new_task))
        self.assertEqual(res_post.status_code, 201)
        task_id = res_post.get_json()['task']['id']

        # Delete
        res_del = self.client.delete(f'/api/v1/admin/tasks/{task_id}', headers=self.headers)
        self.assertEqual(res_del.status_code, 200)
        print("  [+] Test 06: Employee Task CRUD operational.")

if __name__ == '__main__':
    unittest.main()
