// ============================================================
// NIRVANA — MongoDB Seed Data Script
// Run: mongosh < database/seed/seed-data.js
// ============================================================
// ⚠️ DEMO DATA — All data is fictional for hackathon demonstration
// ============================================================

const db = db.getSiblingDB("nirvana");

print("🌿 Seeding NIRVANA database with demo data...");

// Clear existing data
db.users.deleteMany({});
db.complaints.deleteMany({});
db.incident_clusters.deleteMany({});
db.hotspot_predictions.deleteMany({});
db.vehicles.deleteMany({});
db.vehicle_locations.deleteMany({});
db.routes.deleteMany({});
db.resolution_evidence.deleteMany({});
db.notifications.deleteMany({});
db.audit_logs.deleteMany({});
db.system_settings.deleteMany({});
db.zones.deleteMany({});

print("  Cleared existing data");

// --- System Settings (Priority Weights) ---
db.system_settings.insertMany([
  { key: "priority_weight_ai_severity", value: 0.30, category: "PRIORITY", description: "Weight for AI severity score" },
  { key: "priority_weight_overflow", value: 0.20, category: "PRIORITY", description: "Weight for overflow score" },
  { key: "priority_weight_hotspot_risk", value: 0.20, category: "PRIORITY", description: "Weight for hotspot risk" },
  { key: "priority_weight_complaint_freq", value: 0.15, category: "PRIORITY", description: "Weight for complaint frequency" },
  { key: "priority_weight_collection_delay", value: 0.10, category: "PRIORITY", description: "Weight for collection delay" },
  { key: "priority_weight_location_importance", value: 0.05, category: "PRIORITY", description: "Weight for location importance" },
  { key: "duplicate_radius_meters", value: 200, category: "DETECTION", description: "Radius for duplicate detection" },
  { key: "cluster_radius_meters", value: 300, category: "DETECTION", description: "Radius for incident clustering" },
  { key: "ai_mode", value: "DEMO_MODEL", category: "GENERAL", description: "AI service mode" },
  { key: "gps_mode", value: "SIMULATED", category: "GENERAL", description: "GPS tracking mode" },
  { key: "routing_mode", value: "DEMO_DISTANCE_MATRIX", category: "GENERAL", description: "Route optimization mode" },
]);
print("  ✓ System settings seeded (11 entries)");

// --- Users ---
// Note: Passwords are BCrypt hash of "demo1234"
const BCryptHash = "$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy";

db.users.insertMany([
  { name: "Demo Citizen", email: "citizen@nirvana.demo", passwordHash: BCryptHash, role: "CITIZEN", status: "ACTIVE", createdAt: new Date() },
  { name: "Demo Admin", email: "admin@nirvana.demo", passwordHash: BCryptHash, role: "ADMIN", status: "ACTIVE", createdAt: new Date() },
  { name: "Demo Driver", email: "driver@nirvana.demo", passwordHash: BCryptHash, role: "DRIVER", status: "ACTIVE", createdAt: new Date() },
  { name: "Priya Sharma", email: "priya@nirvana.demo", passwordHash: BCryptHash, role: "CITIZEN", status: "ACTIVE", createdAt: new Date() },
]);
print("  ✓ Users seeded (4 users across 3 roles)");

// --- Zones ---
db.zones.insertMany([
  { name: "Market Road", code: "W1", center: { type: "Point", coordinates: [72.5714, 23.0225] }, importance: 5, status: "ACTIVE" },
  { name: "Ward 7", code: "W7", center: { type: "Point", coordinates: [72.5814, 23.0325] }, importance: 4, status: "ACTIVE" },
  { name: "Station Road", code: "W3", center: { type: "Point", coordinates: [72.5614, 23.0125] }, importance: 5, status: "ACTIVE" },
  { name: "Sector 12", code: "S12", center: { type: "Point", coordinates: [72.5914, 23.0425] }, importance: 3, status: "ACTIVE" },
  { name: "Industrial Area", code: "IA", center: { type: "Point", coordinates: [72.6014, 23.0525] }, importance: 4, status: "ACTIVE" },
]);
print("  ✓ Zones seeded (5 zones)");

// --- Vehicles ---
db.vehicles.insertMany([
  { vehicleCode: "T101", registrationNumber: "GJ-01-AB-1234", type: "TRUCK", capacity: 5000, currentLoad: 1200, currentLocation: { type: "Point", coordinates: [72.5700, 23.0200] }, depotLocation: { type: "Point", coordinates: [72.5600, 23.0100] }, status: "AVAILABLE", isSimulated: true, createdAt: new Date() },
  { vehicleCode: "T102", registrationNumber: "GJ-01-CD-5678", type: "COMPACTOR", capacity: 8000, currentLoad: 3100, currentLocation: { type: "Point", coordinates: [72.5800, 23.0300] }, depotLocation: { type: "Point", coordinates: [72.5600, 23.0100] }, status: "EN_ROUTE", isSimulated: true, createdAt: new Date() },
  { vehicleCode: "T103", registrationNumber: "GJ-01-EF-9012", type: "MINI_TRUCK", capacity: 3000, currentLoad: 0, currentLocation: { type: "Point", coordinates: [72.5650, 23.0150] }, depotLocation: { type: "Point", coordinates: [72.5600, 23.0100] }, status: "AVAILABLE", isSimulated: true, createdAt: new Date() },
  { vehicleCode: "T104", registrationNumber: "GJ-01-GH-3456", type: "TRUCK", capacity: 5000, currentLoad: 4200, currentLocation: { type: "Point", coordinates: [72.5900, 23.0400] }, depotLocation: { type: "Point", coordinates: [72.5600, 23.0100] }, status: "COLLECTING", isSimulated: true, createdAt: new Date() },
  { vehicleCode: "T105", registrationNumber: "GJ-01-IJ-7890", type: "COMPACTOR", capacity: 8000, currentLoad: 0, currentLocation: { type: "Point", coordinates: [72.5600, 23.0100] }, depotLocation: { type: "Point", coordinates: [72.5600, 23.0100] }, status: "OFFLINE", isSimulated: true, createdAt: new Date() },
]);
print("  ✓ Vehicles seeded (5 vehicles)");

print("\n✅ NIRVANA demo data seeded successfully.");
print("   ⚠️ All data is DEMO DATA for hackathon demonstration.");
print("   Run 'mongosh < database/indexes/create-indexes.js' to create indexes.");
