// ============================================================
// NIRVANA — MongoDB Index Creation Script
// Run: mongosh < database/indexes/create-indexes.js
// ============================================================

const db = db.getSiblingDB("nirvana");

print("Creating NIRVANA MongoDB indexes...");

// --- users ---
db.users.createIndex({ email: 1 }, { unique: true });
print("  ✓ users.email (unique)");

// --- complaints ---
db.complaints.createIndex({ location: "2dsphere" });
db.complaints.createIndex({ status: 1 });
db.complaints.createIndex({ priorityScore: -1 });
db.complaints.createIndex({ createdAt: -1 });
db.complaints.createIndex({ incidentId: 1 }, { unique: true });
db.complaints.createIndex({ userId: 1 });
print("  ✓ complaints (6 indexes including 2dsphere)");

// --- incident_clusters ---
db.incident_clusters.createIndex({ location: "2dsphere" });
db.incident_clusters.createIndex({ status: 1 });
print("  ✓ incident_clusters (2 indexes)");

// --- hotspot_predictions ---
db.hotspot_predictions.createIndex({ location: "2dsphere" });
db.hotspot_predictions.createIndex({ predictionTime: -1 });
db.hotspot_predictions.createIndex({ zoneId: 1 });
print("  ✓ hotspot_predictions (3 indexes)");

// --- vehicles ---
db.vehicles.createIndex({ currentLocation: "2dsphere" });
db.vehicles.createIndex({ status: 1 });
db.vehicles.createIndex({ vehicleCode: 1 }, { unique: true });
print("  ✓ vehicles (3 indexes)");

// --- vehicle_locations ---
db.vehicle_locations.createIndex({ location: "2dsphere" });
db.vehicle_locations.createIndex({ vehicleId: 1, timestamp: -1 });
print("  ✓ vehicle_locations (2 indexes)");

// --- routes ---
db.routes.createIndex({ vehicleId: 1 });
db.routes.createIndex({ status: 1 });
db.routes.createIndex({ routeCode: 1 }, { unique: true });
print("  ✓ routes (3 indexes)");

// --- notifications ---
db.notifications.createIndex({ userId: 1, read: 1 });
db.notifications.createIndex({ createdAt: -1 });
print("  ✓ notifications (2 indexes)");

// --- audit_logs ---
db.audit_logs.createIndex({ userId: 1 });
db.audit_logs.createIndex({ timestamp: -1 });
print("  ✓ audit_logs (2 indexes)");

// --- resolution_evidence ---
db.resolution_evidence.createIndex({ complaintId: 1 });
print("  ✓ resolution_evidence (1 index)");

// --- system_settings ---
db.system_settings.createIndex({ key: 1 }, { unique: true });
print("  ✓ system_settings (1 index)");

print("\n✅ All NIRVANA indexes created successfully.");
print("   Total: 26 indexes across 11 collections");
print("   Geospatial (2dsphere): 5 indexes");
