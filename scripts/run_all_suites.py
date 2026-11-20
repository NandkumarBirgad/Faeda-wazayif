# ==============================================================================
# scripts/run_all_suites.py
# Batch verification runner across all platform test suites
# ==============================================================================
import subprocess
import sys
import os

SCRIPTS = [
    'scripts/test_production_readiness.py',
    'scripts/test_interviews_and_marketing_suite.py',
    'scripts/test_backend_integrity.py',
    'scripts/test_university_suite.py',
    'scripts/test_billing_moyasar_suite.py',
    'scripts/test_chat_suite.py',
    'scripts/test_security_acceptance.py',
    'scripts/test_step1_collaboration_suite.py',
]

def main():
    root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
    py_exec = sys.executable

    total = len(SCRIPTS)
    passed = 0
    failed = []

    print("==================================================")
    print(f"RUNNING ALL {total} COMPREHENSIVE PLATFORM SUITES")
    print("==================================================")

    for script in SCRIPTS:
        script_path = os.path.join(root, script)
        cmd = [py_exec, script_path]
        print(f"\n[*] Running: {script} ...")
        res = subprocess.run(cmd, cwd=root, capture_output=True, text=True)
        if res.returncode == 0:
            print(f"[PASS] {script}")
            passed += 1
        else:
            print(f"[FAIL] {script} (exit code {res.returncode})")
            print("--- Output snippet ---")
            print(res.stdout[-300:] if res.stdout else "")
            print(res.stderr[-300:] if res.stderr else "")
            print("-----------------------")
            failed.append(script)

    print("\n==================================================")
    print(f"RESULTS: {passed}/{total} SUITES PASSED")
    if failed:
        print(f"FAILED SUITES: {failed}")
    else:
        print("*** 100% OF ALL TEST SUITES PASSED! ***")
    print("==================================================")
    return 0 if not failed else 1

if __name__ == '__main__':
    sys.exit(main())
