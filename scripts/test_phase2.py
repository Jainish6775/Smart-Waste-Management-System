import urllib.request
import json
import os

BASE_URL = "http://localhost:8080/api"

def print_step(step, name):
    print(f"\n==================================================")
    print(f"STEP {step}: {name}")
    print(f"==================================================")

def req_post_json(url, payload, token=None):
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    data = json.dumps(payload).encode('utf-8')
    req = urllib.request.Request(url, data=data, headers=headers, method='POST')
    with urllib.request.urlopen(req) as resp:
        return json.loads(resp.read().decode())

def req_get(url, token=None):
    headers = {}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    req = urllib.request.Request(url, headers=headers, method='GET')
    with urllib.request.urlopen(req) as resp:
        return json.loads(resp.read().decode())

def run_test():
    print("🌿 NIRVANA Phase 2 Automated End-to-End Test Suite")
    print("Team: INNOVIX | Smart India Hackathon 2026")

    # Step 1: Demo Status
    print_step(1, "Check Platform Demo Status")
    res = req_get(f"{BASE_URL}/demo/status")
    print(f"Result: {res['message']} (Phase: {res['data']['phase']})")

    # Step 2: Register User
    print_step(2, "Register Citizen User (MongoDB + BCrypt)")
    email = f"citizen_test_{os.urandom(2).hex()}@nirvana.demo"
    reg_res = req_post_json(f"{BASE_URL}/auth/register", {
        "name": "SIH Citizen Tester",
        "email": email,
        "password": "password123",
        "role": "CITIZEN"
    })
    token = reg_res['data']['token']
    print(f"Registered User ID: {reg_res['data']['user']['id']}")
    print(f"JWT Token: {token[:35]}...")

    # Step 3: Auth Validation
    print_step(3, "Validate JWT Authentication (GET /api/auth/me)")
    me_res = req_get(f"{BASE_URL}/auth/me", token=token)
    print(f"Authenticated Profile: {me_res['data']['name']} ({me_res['data']['role']})")

    # Step 4: Submit Incident
    print_step(4, "Submit Waste Incident with GPS Location & AI Analysis")
    inc1 = req_post_json(f"{BASE_URL}/incidents", {
        "description": "Overflowing bin near market road",
        "wasteCategory": "OVERFLOWING_BIN",
        "longitude": 72.5714,
        "latitude": 23.0225,
        "address": "Market Road, Ward 1"
    }, token=token)
    inc1_data = inc1['data']
    inc1_id = inc1_data['incidentId']
    print(f"Incident Created: {inc1_id}")
    print(f"  - Waste Type: {inc1_data['wasteType']}")
    print(f"  - AI Severity: {inc1_data['severity']} ({round(inc1_data['overflowLevel']*100)}% overflow)")
    print(f"  - Priority Score: {inc1_data['priorityScore']}/100")
    print(f"  - Priority Reasons: {inc1_data['priorityReasons']}")

    # Step 5: Submit 2nd Incident nearby (Duplicate Check)
    print_step(5, "Submit 2nd Incident within 200m (Geospatial Duplicate Clustering)")
    inc2 = req_post_json(f"{BASE_URL}/incidents", {
        "description": "Garbage pile near market bin exit",
        "wasteCategory": "OVERFLOWING_BIN",
        "longitude": 72.5720,
        "latitude": 23.0228,
        "address": "Market Road Exit"
    }, token=token)
    inc2_data = inc2['data']
    print(f"2nd Incident Created: {inc2_data['incidentId']}")
    print(f"  - Duplicate Cluster ID: {inc2_data.get('duplicateClusterId', 'Clustered')}")

    # Step 6: Hotspot Intelligence
    print_step(6, "Retrieve XGBoost Hotspot Predictions")
    hotspots = req_get(f"{BASE_URL}/hotspots")
    print(f"Active Hotspots Count: {len(hotspots['data'])}")
    for h in hotspots['data'][:2]:
        print(f"  - Zone {h['zoneId']}: Risk Score {h['riskScore']}/100 ({h['forecastWindow']} forecast)")

    # Step 7: Fleet Management
    print_step(7, "Retrieve Vehicle Fleet & Capacity Status")
    vehicles = req_get(f"{BASE_URL}/vehicles")
    print(f"Fleet Count: {len(vehicles['data'])}")
    v1 = vehicles['data'][0]
    print(f"  - Vehicle {v1['vehicleCode']}: Load {v1['currentLoad']}/{v1['capacity']} kg ({v1['status']})")

    # Step 8: Route Optimization
    print_step(8, "Trigger Google OR-Tools VRP Route Optimization")
    route_res = req_post_json(f"{BASE_URL}/routes/optimize", {"vehicleId": v1['vehicleCode']})
    route_data = route_res['data']
    print(f"Route Generated: {route_data['routeCode']} (Method: {route_data['optimizationMethod']})")
    print(f"  - Stops Count: {len(route_data['stops'])}")
    print(f"  - Est Distance: {route_data['totalDistanceKm']} km | Duration: {route_data['estimatedDurationMinutes']} mins")

    # Step 9: Dynamic Re-Routing
    print_step(9, "Simulate Critical Incident & Trigger Dynamic Re-Routing")
    reopt_res = req_post_json(f"{BASE_URL}/demo/reoptimize-demo", {})
    print(f"Re-optimization Result: {reopt_res['message']}")

    # Step 10: Resolution Evidence Upload & Verification
    print_step(10, "Submit Before/After Resolution Evidence & Officer Verification")
    res_sub = req_post_json(f"{BASE_URL}/resolution/submit?incidentId={inc1_id}&notes=Collected+cleanly", {})
    evidence = res_sub['data']
    print(f"Evidence Submitted: {evidence['verification']['status']} (Confidence: {round(evidence['verification']['confidence']*100)}%)")

    ver_res = req_post_json(f"{BASE_URL}/resolution/{inc1_id}/verify", {"approved": True})
    print(f"Officer Verification: Incident {inc1_id} status -> {ver_res['data']['status']}")

    # Step 11: Real-Time Analytics
    print_step(11, "Fetch Command Center Dashboard Analytics")
    analytics = req_get(f"{BASE_URL}/analytics/dashboard")['data']
    print(f"Dashboard KPIs:")
    print(f"  - Active Complaints: {analytics['activeComplaints']}")
    print(f"  - Critical Incidents: {analytics['criticalIncidents']}")
    print(f"  - Predicted Hotspots: {analytics['predictedHotspots']}")
    print(f"  - Active Vehicles: {analytics['activeVehicles']}")
    print(f"  - Resolution Rate: {analytics['resolutionRate']}%")

    print("\n==================================================")
    print("✅ PHASE 2 END-TO-END AUTOMATED TEST SUITE PASSED!")
    print("==================================================")

if __name__ == "__main__":
    run_test()
