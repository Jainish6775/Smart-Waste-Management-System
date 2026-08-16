// ============================================================
// NIRVANA — TypeScript Type Definitions
// ============================================================

// --- Auth ---
export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: string;
  phone?: string;
  createdAt: string;
}

export type UserRole = 'CITIZEN' | 'ADMIN' | 'DRIVER';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  role: string;
  phone?: string;
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  user: User;
}

// --- API Response ---
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
  timestamp: string;
  pagination?: PaginationInfo;
}

export interface PaginationInfo {
  page: number;
  size: number;
  total: number;
  totalPages: number;
}

// --- GeoJSON ---
export interface GeoPoint {
  type: 'Point';
  coordinates: [number, number]; // [longitude, latitude]
}

// --- Complaint ---
export interface Complaint {
  id: string;
  incidentId: string;
  userId: string;
  description: string;
  wasteCategory: WasteCategory;
  location: GeoPoint;
  address?: string;
  imageUrl: string;
  aiAnalysis?: AiAnalysis;
  priorityScore: number;
  priorityLevel: PriorityLevel;
  priorityBreakdown?: PriorityBreakdown;
  clusterId?: string;
  assignedVehicleId?: string;
  assignedRouteId?: string;
  routeId?: string;
  status: ComplaintStatus;
  wasteType?: string;
  severity?: string;
  overflowLevel?: number;
  priorityReasons?: string[];
  duplicateClusterId?: string;
  zoneId?: string;
  createdAt: string;
  updatedAt?: string;
  resolvedAt?: string;
}

export type WasteCategory =
  | 'MIXED_WASTE'
  | 'PLASTIC_WASTE'
  | 'CONSTRUCTION_WASTE'
  | 'OVERFLOWING_BIN'
  | 'ROADSIDE_DUMPING'
  | 'WASTE_BURNING'
  | 'OTHER';

export type ComplaintStatus =
  | 'REPORTED'
  | 'ANALYZING'
  | 'PRIORITIZED'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'COLLECTED'
  | 'VERIFYING'
  | 'RESOLVED'
  | 'VERIFIED'
  | 'CLOSED'
  | 'REJECTED';

export type PriorityLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface AiAnalysis {
  wasteDetected: boolean;
  wasteType: string;
  severity: string;
  confidence: number;
  overflowScore: number;
  isDemo: boolean;
}

export interface PriorityBreakdown {
  aiSeverity: number;
  overflow: number;
  hotspotRisk: number;
  complaintFrequency: number;
  collectionDelay: number;
  locationImportance: number;
}

// --- Vehicle ---
export interface Vehicle {
  id: string;
  vehicleCode: string;
  registrationNumber: string;
  type: string;
  capacity: number;
  currentLoad: number;
  currentLocation: GeoPoint;
  depotLocation: GeoPoint;
  status: VehicleStatus;
  driverId?: string;
  activeRouteId?: string;
  lastLocationUpdate: string;
  isSimulated: boolean;
}

export type VehicleStatus =
  | 'AVAILABLE'
  | 'ASSIGNED'
  | 'EN_ROUTE'
  | 'COLLECTING'
  | 'FULL'
  | 'OFFLINE';

// --- Route ---
export interface Route {
  id: string;
  routeCode: string;
  vehicleId: string;
  driverId: string;
  stops: RouteStop[];
  totalDistanceKm: number;
  estimatedDurationMinutes: number;
  optimizationMethod: string;
  isReoptimized: boolean;
  reoptimizationReason?: string;
  previousRouteId?: string;
  status: RouteStatus;
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
}

export interface RouteStop {
  sequence: number;
  incidentId: string;
  location: GeoPoint;
  address: string;
  priorityScore: number;
  status: string;
  eta: string;
  arrivedAt?: string;
  completedAt?: string;
}

export type RouteStatus = 'PLANNED' | 'ACTIVE' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

// --- Hotspot ---
export interface HotspotPrediction {
  id: string;
  zoneId: string;
  location: GeoPoint;
  riskScore: number;
  probability: number;
  forecastWindow: string;
  model: string;
  modelVersion: string;
  features: Record<string, number>;
  isDemo: boolean;
  predictionTime: string;
  expiresAt: string;
}

// --- Incident Cluster ---
export interface IncidentCluster {
  id: string;
  clusterCode: string;
  location: GeoPoint;
  radius: number;
  complaintIds: string[];
  reportCount: number;
  severity: string;
  priorityScore: number;
  status: string;
}

// --- Resolution ---
export interface ResolutionEvidence {
  id: string;
  complaintId: string;
  incidentId: string;
  beforeImageUrl: string;
  afterImageUrl: string;
  beforeWasteLevel: number;
  afterWasteLevel: number;
  verification: {
    status: string;
    confidence: number;
    method: string;
    isDemo: boolean;
  };
  collectionStartedAt: string;
  collectionCompletedAt: string;
  verifiedAt?: string;
}

// --- Notification ---
export interface Notification {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  relatedId?: string;
  relatedType?: string;
  referenceId?: string;
  referenceType?: string;
  read: boolean;
  createdAt: string;
}

// --- Analytics ---
export interface DashboardKPIs {
  activeComplaints: number;
  criticalIncidents: number;
  predictedHotspots: number;
  activeVehicles: number;
  averageResponseTime: number;
  resolutionRate: number;
}
