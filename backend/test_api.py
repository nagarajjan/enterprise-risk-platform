import json
import urllib.request
import urllib.error
import time
import subprocess
import os
import sys

def test_backend():
    print("=== STARTING BACKEND VERIFICATION TESTING ===")
    
    # Start the backend uvicorn server in a subprocess
    print("Launching FastAPI Server on http://localhost:8000...")
    backend_dir = os.path.dirname(os.path.abspath(__file__))
    
    # We will use python to execute run.py
    proc = subprocess.Popen(
        [sys.executable, "run.py"],
        cwd=backend_dir,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE
    )
    
    # Wait for server startup (approx 2 seconds)
    time.sleep(2.5)
    
    try:
        # Test 1: Fetch overview
        print("Test 1: Requesting GET http://localhost:8000/api/risk/overview...")
        req = urllib.request.urlopen("http://localhost:8000/api/risk/overview")
        overview = json.loads(req.read().decode())
        print(f"  System-wide Average Score: {overview['system_wide_average']:.2f}")
        print(f"  Active high-risk threats count: {overview['high_risk_alerts_count']}")
        assert overview['system_wide_average'] > 0.0
        print("  Test 1: SUCCESS!")

        # Test 2: Fetch active config parameters
        print("Test 2: Requesting GET http://localhost:8000/api/config...")
        req = urllib.request.urlopen("http://localhost:8000/api/config")
        config = json.loads(req.read().decode())
        print(f"  Current Vendor Vuln Weight: {config['vendor']['weight_vuln']}")
        print("  Test 2: SUCCESS!")

        # Test 3: Modify a slider configuration
        print("Test 3: Adjusting weights via POST http://localhost:8000/api/config/update...")
        data = {
            "vendor": {
                "weight_vuln": 0.85 # Change from 0.40 to 0.85
            }
        }
        req_data = json.dumps(data).encode('utf-8')
        req = urllib.request.Request(
            "http://localhost:8000/api/config/update",
            data=req_data,
            headers={"Content-Type": "application/json"}
        )
        resp = urllib.request.urlopen(req)
        updated_config = json.loads(resp.read().decode())
        print(f"  Updated Vendor Vuln Weight: {updated_config['vendor']['weight_vuln']}")
        assert updated_config['vendor']['weight_vuln'] == 0.85
        print("  Test 3: SUCCESS!")

        # Test 4: Inject a dynamic new rule
        print("Test 4: Injecting dynamic rule via POST http://localhost:8000/api/config/rules...")
        rule_payload = {
            "id": "restricted_device_access",
            "domain": "internal",
            "name": "Restricted USB Device Event",
            "description": "Fires when external drives are mounted on high-privilege computers",
            "rule_type": "boolean_penalty",
            "field": "login_anomalies_count", # Using login anomalies count to simulate
            "weight": 35.0,
            "parameters": {"trigger_on_value": True}
        }
        rule_data = json.dumps(rule_payload).encode('utf-8')
        req = urllib.request.Request(
            "http://localhost:8000/api/config/rules",
            data=rule_data,
            headers={"Content-Type": "application/json"}
        )
        resp = urllib.request.urlopen(req)
        rule_resp = json.loads(resp.read().decode())
        print(f"  Injected Rule ID: {rule_resp['id']}, Domain: {rule_resp['domain']}")
        assert rule_resp['id'] == "restricted_device_access"
        print("  Test 4: SUCCESS!")

        # Test 5: Verify PDF & CSV Report Downloads
        print("Test 5: Fetching downloadable reports...")
        csv_req = urllib.request.urlopen("http://localhost:8000/api/reports/download/csv")
        csv_data = csv_req.read().decode('utf-8')
        print(f"  CSV Report Size: {len(csv_data)} bytes. Header: {csv_data.splitlines()[0]}")
        assert "Risk Score" in csv_data
        
        pdf_req = urllib.request.urlopen("http://localhost:8000/api/reports/download/pdf")
        pdf_data = pdf_req.read()
        print(f"  PDF Report Size: {len(pdf_data)} bytes. Magic Number: {pdf_data[:4]}")
        assert pdf_data.startswith(b"%PDF")
        print("  Test 5: SUCCESS!")

        print("\n=== ALL BACKEND INTEGRATION TESTS PASSED SUCCESSFULLY! ===")
        
    except urllib.error.HTTPError as e:
        print(f"\n[HTTP Error Code {e.code}]: {e.read().decode()}")
        proc.kill()
        sys.exit(1)
    except Exception as e:
        print(f"\n[Test Verification FAILED]: {str(e)}")
        proc.kill()
        sys.exit(1)
    finally:
        # Kill the process
        print("Shutting down the verification server...")
        proc.kill()

if __name__ == "__main__":
    test_backend()
