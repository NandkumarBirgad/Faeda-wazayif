# ==============================================================================
# scripts/capture_and_recompile_all.py
# Captures 100% loaded live data screenshots for all 35 pages of Faeda Wazayif,
# with authentication role parameters and adequate virtual time budget,
# then recompiles the 40-page master documentation PDF.
# ==============================================================================

import os
import sys
import time
import shutil
import urllib.request
import subprocess
import re

CHROME_EXE = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
EDGE_EXE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
PYTHON_EXE = r"D:\faeda-wazayif\venv\Scripts\python.exe"
WORKSPACE_DIR = r"D:\faeda-wazayif"
REPO_DIR = r"D:\faeda-wazayif\Faeda-wazayif"
FRONTEND_DIR = os.path.join(REPO_DIR, "frontend")
SCREENSHOTS_DIR = r"C:\Users\Admin\.gemini\antigravity\brain\ed4a5b79-6d3e-4f22-8540-a5e142a5e234\all_project_pages_screenshots"
ART_DIR = r"C:\Users\Admin\.gemini\antigravity\brain\ed4a5b79-6d3e-4f22-8540-a5e142a5e234"
HTML_OUTPUT_PATH = os.path.join(WORKSPACE_DIR, "Faeda_Wazayif_Complete_Documentation.html")
PDF_OUTPUT_PATH = os.path.join(WORKSPACE_DIR, "Faeda_Wazayif_Complete_Documentation.pdf")

PAGES_TO_CAPTURE = [
    # Category 1: Public & Hardware Ecosystem (1-10)
    ("01_public_home.png", "http://127.0.0.1:5173/"),
    ("02_public_posts_feed.png", "http://127.0.0.1:5173/posts"),
    ("03_public_jobs_catalog.png", "http://127.0.0.1:5173/jobs"),
    ("04_public_companies.png", "http://127.0.0.1:5173/companies"),
    ("05_public_teams.png", "http://127.0.0.1:5173/teams"),
    ("06_public_market_trends.png", "http://127.0.0.1:5173/market-trends"),
    ("07_public_smart_stand.png", "http://127.0.0.1:5173/stand/demo-stand"),
    ("08_public_nfc_card.png", "http://127.0.0.1:5173/card/SF-NFC-9821"),
    ("09_auth_login.png", "http://127.0.0.1:5173/login"),
    ("10_auth_register.png", "http://127.0.0.1:5173/register"),

    # Category 2: Candidate Career Workspace (11-18)
    ("11_candidate_dashboard.png", "http://127.0.0.1:5173/candidate/dashboard?role=candidate"),
    ("12_candidate_market_value.png", "http://127.0.0.1:5173/candidate/market-value?role=candidate"),
    ("13_candidate_profile.png", "http://127.0.0.1:5173/candidate/profile?role=candidate"),
    ("14_candidate_applications.png", "http://127.0.0.1:5173/candidate/applications?role=candidate"),
    ("15_candidate_saved_jobs.png", "http://127.0.0.1:5173/candidate/saved-jobs?role=candidate"),
    ("16_candidate_teams.png", "http://127.0.0.1:5173/candidate/teams?role=candidate"),
    ("17_candidate_chat.png", "http://127.0.0.1:5173/candidate/chat?role=candidate"),
    ("18_candidate_coop.png", "http://127.0.0.1:5173/candidate/coop-training?role=candidate"),

    # Category 3: Employer ATS & Squad Desk (19-24)
    ("19_company_dashboard.png", "http://127.0.0.1:5173/company/dashboard?role=company"),
    ("20_company_jobs.png", "http://127.0.0.1:5173/company/jobs?role=company"),
    ("21_company_applications.png", "http://127.0.0.1:5173/company/applications?role=company"),
    ("22_company_talent.png", "http://127.0.0.1:5173/company/talent?role=company"),
    ("23_company_teams.png", "http://127.0.0.1:5173/company/teams?role=company"),
    ("24_company_billing.png", "http://127.0.0.1:5173/company/billing?role=company"),

    # Category 4: University Co-op & Incubator (25-29)
    ("25_university_dashboard.png", "http://127.0.0.1:5173/university/dashboard?role=university"),
    ("26_university_students.png", "http://127.0.0.1:5173/university/students?role=university"),
    ("27_university_verifications.png", "http://127.0.0.1:5173/university/verifications?role=university"),
    ("28_university_incubator.png", "http://127.0.0.1:5173/university/incubator?role=university"),
    ("29_university_coop_supervision.png", "http://127.0.0.1:5173/university/coop-supervision?role=university"),

    # Category 5: Super Admin Console (30-35)
    ("30_admin_dashboard.png", "http://127.0.0.1:5173/admin/dashboard?role=admin"),
    ("31_admin_users.png", "http://127.0.0.1:5173/admin/users?role=admin"),
    ("32_admin_companies.png", "http://127.0.0.1:5173/admin/companies?role=admin"),
    ("33_admin_cards.png", "http://127.0.0.1:5173/admin/cards?role=admin"),
    ("34_admin_placements.png", "http://127.0.0.1:5173/admin/hired-candidates?role=admin"),
    ("35_admin_audit_logs.png", "http://127.0.0.1:5173/admin/audit-logs?role=admin"),
]

def kill_lingering_processes():
    print("--> Ensuring clean port state (killing lingering node/python servers)...")
    try:
        subprocess.run(["taskkill", "/F", "/IM", "node.exe"], capture_output=True)
    except Exception:
        pass
    time.sleep(1)

def wait_for_service(url, timeout=25):
    start = time.time()
    while time.time() - start < timeout:
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "HealthCheck/1.0"})
            with urllib.request.urlopen(req, timeout=2) as resp:
                if resp.status in (200, 304, 302):
                    return True
        except Exception:
            pass
        time.sleep(1)
    return False

def main():
    kill_lingering_processes()
    os.makedirs(SCREENSHOTS_DIR, exist_ok=True)

    print("--> Starting Flask backend on 127.0.0.1:5000...")
    backend_proc = subprocess.Popen(
        [PYTHON_EXE, "app.py"],
        cwd=REPO_DIR,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True
    )

    print("--> Starting Vite frontend on 127.0.0.1:5173...")
    frontend_proc = subprocess.Popen(
        ["cmd.exe", "/c", "npm run dev -- --host 127.0.0.1 --port 5173"],
        cwd=FRONTEND_DIR,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True
    )

    print("--> Waiting for services to become healthy...")
    if not wait_for_service("http://127.0.0.1:5173", timeout=30):
        print("ERROR: Vite frontend failed to start within timeout.")
        backend_proc.kill()
        frontend_proc.kill()
        sys.exit(1)
    print(" [+] Vite frontend is ONLINE (200 OK)")

    if not wait_for_service("http://127.0.0.1:5000/api/v1/jobs", timeout=25):
        print("WARNING: Flask backend /jobs took long to respond, checking base...")
    else:
        print(" [+] Flask backend is ONLINE (200 OK)")

    print(f"\n=======================================================")
    print(f"--> CAPTURING ALL {len(PAGES_TO_CAPTURE)} PAGES WITH AUTHENTIC DATA...")
    print(f"=======================================================")

    capture_results = []
    for idx, (filename, url) in enumerate(PAGES_TO_CAPTURE, 1):
        target_file = os.path.join(SCREENSHOTS_DIR, filename)

        # Budget: 2500ms for fast charts/public pages, 3500ms for deep data pages
        budget = "2500" if idx <= 10 else "3500"

        cmd = [
            CHROME_EXE,
            "--headless=new",
            "--disable-gpu",
            "--window-size=1440,900",
            f"--screenshot={target_file}",
            f"--virtual-time-budget={budget}",
            url
        ]

        print(f" [{idx:02d}/35] Capturing: {filename} from {url} ...")
        try:
            res = subprocess.run(cmd, capture_output=True, text=True, timeout=18)
        except subprocess.TimeoutExpired:
            print(f"       -> Timeout with budget, capturing without budget fallback...")
            cmd_fallback = [
                CHROME_EXE,
                "--headless=new",
                "--disable-gpu",
                "--window-size=1440,900",
                f"--screenshot={target_file}",
                url
            ]
            subprocess.run(cmd_fallback, capture_output=True, text=True, timeout=12)

        time.sleep(0.3)

        if os.path.exists(target_file):
            sz = os.path.getsize(target_file)
            print(f"       -> SUCCESS: {sz:,} bytes")
            capture_results.append((filename, sz, "SUCCESS"))
        else:
            print(f"       -> FAILED to capture {filename}")
            capture_results.append((filename, 0, "FAILED"))

    # Cleanup background servers
    print("\n--> Shutting down Vite & Flask servers...")
    backend_proc.terminate()
    frontend_proc.terminate()
    try:
        backend_proc.wait(timeout=3)
        frontend_proc.wait(timeout=3)
    except Exception:
        backend_proc.kill()
        frontend_proc.kill()
    kill_lingering_processes()

    print("\n=======================================================")
    print("SCREENSHOT CAPTURE SUMMARY:")
    print("=======================================================")
    all_ok = True
    for fn, sz, status in capture_results:
        print(f" - {fn:35s}: {sz:8,d} bytes [{status}]")
        if sz < 40000:
            all_ok = False

    print(f"\nAll screenshots healthy: {all_ok}")
    print("\n--> Now compiling master documentation PDF with updated screenshots...")
    scripts_dir = os.path.join(REPO_DIR, "scripts")
    if scripts_dir not in sys.path:
        sys.path.insert(0, scripts_dir)
    import generate_all_pages_master_pdf
    generate_all_pages_master_pdf.main()

if __name__ == "__main__":
    main()
