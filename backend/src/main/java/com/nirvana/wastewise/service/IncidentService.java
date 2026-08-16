package com.nirvana.wastewise.service;

import com.nirvana.wastewise.document.*;
import com.nirvana.wastewise.exception.ResourceNotFoundException;
import com.nirvana.wastewise.repository.IncidentRepository;
import com.nirvana.wastewise.repository.VehicleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.geo.Distance;
import org.springframework.data.geo.GeoResults;
import org.springframework.data.geo.Metrics;
import org.springframework.data.geo.Point;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.time.Instant;
import java.util.*;

@Service
@RequiredArgsConstructor
public class IncidentService {

    private final IncidentRepository incidentRepository;
    private final VehicleRepository vehicleRepository;
    private final FileStorageService fileStorageService;
    private final AIServiceClient aiServiceClient;
    private final PriorityEngine priorityEngine;
    private final AuditService auditService;
    private final NotificationService notificationService;

    public Incident createIncident(
            String userId,
            String description,
            String wasteCategory,
            double longitude,
            double latitude,
            String address,
            MultipartFile imageFile) {

        String incidentId = "INC-" + (1000 + new Random().nextInt(9000));
        String imageUrl = "/placeholder.jpg";

        if (imageFile != null && !imageFile.isEmpty()) {
            imageUrl = fileStorageService.storeFile(imageFile);
        }

        GeoPoint geoPoint = GeoPoint.of(longitude, latitude);

        // 1. AI Image Analysis
        AiAnalysis aiAnalysis = aiServiceClient.analyzeWasteImage(imageUrl, wasteCategory);

        // 2. Geospatial Duplicate Check (300m radius using 2dsphere near query)
        Point point = new Point(longitude, latitude);
        Distance searchRadius = new Distance(0.3, Metrics.KILOMETERS); // 300 meters
        GeoResults<Incident> nearby = null;
        try {
            nearby = incidentRepository.findByLocationNear(point, searchRadius);
        } catch (Exception e) {
            // Collection empty or index initializing
        }

        int nearbyCount = (nearby != null && nearby.getContent() != null) ? nearby.getContent().size() : 0;
        String clusterId = null;

        if (nearby != null && nearby.getContent() != null && !nearby.getContent().isEmpty()) {
            Incident existing = nearby.getContent().get(0).getContent();
            clusterId = existing.getDuplicateClusterId();
            if (clusterId == null) {
                clusterId = "CLS-" + (100 + new Random().nextInt(900));
                existing.setDuplicateClusterId(clusterId);
                incidentRepository.save(existing);
            }
        }

        // 3. Priority Calculation
        PriorityEngine.PriorityResult priorityResult = priorityEngine.calculatePriority(
                aiAnalysis,
                75.0, // Hotspot risk default
                nearbyCount,
                0, // New report age
                4  // Ward importance
        );

        Incident incident = Incident.builder()
                .incidentId(incidentId)
                .reportedBy(userId != null ? userId : "CITIZEN_DEMO")
                .description(description != null ? description : "Waste reported by citizen")
                .imageUrl(imageUrl)
                .location(geoPoint)
                .address(address != null ? address : "Market Road, Ward 1")
                .wardId("W1")
                .wasteType(aiAnalysis.getWasteType())
                .severity(aiAnalysis.getSeverity())
                .overflowLevel(aiAnalysis.getOverflowScore())
                .priorityScore(priorityResult.getPriorityScore())
                .priorityReasons(priorityResult.getReasons())
                .priorityBreakdown(priorityResult.getBreakdown())
                .status("REPORTED")
                .duplicateClusterId(clusterId)
                .createdAt(Instant.now())
                .source("CITIZEN_WEB")
                .verificationStatus("PENDING")
                .build();

        Incident saved = incidentRepository.save(incident);

        // 4. Record Audit Log
        auditService.logAction(
                userId,
                "INCIDENT_CREATED",
                "Incident",
                saved.getIncidentId(),
                Map.of(
                        "priorityScore", saved.getPriorityScore(),
                        "severity", saved.getSeverity(),
                        "clustered", clusterId != null
                )
        );

        // 5. Broadcast live event & notify
        notificationService.broadcastEvent("NEW_INCIDENT", saved);
        if (userId != null && !userId.isBlank()) {
            notificationService.sendNotification(
                    userId,
                    com.nirvana.wastewise.enums.NotificationType.REPORT_SUBMITTED,
                    "Report Received: " + saved.getIncidentId(),
                    "Your waste report has been registered and analyzed with priority score " + saved.getPriorityScore(),
                    saved.getIncidentId(),
                    "Incident"
            );
        }

        return saved;
    }

    public Page<Incident> getAllIncidents(String status, Pageable pageable) {
        if (status != null && !status.isEmpty()) {
            return incidentRepository.findByStatus(status, pageable);
        }
        return incidentRepository.findAll(pageable);
    }

    public Page<Incident> getUserIncidents(String userId, Pageable pageable) {
        if (userId != null && !userId.isEmpty()) {
            return incidentRepository.findByReportedByOrderByCreatedAtDesc(userId, pageable);
        }
        return incidentRepository.findAll(pageable);
    }

    public Incident getIncidentById(String id) {
        return incidentRepository.findById(id)
                .orElseGet(() -> incidentRepository.findByIncidentId(id)
                        .orElseThrow(() -> new ResourceNotFoundException("Incident", "id", id)));
    }

    public Incident updateStatus(String id, String newStatus, String userId) {
        Incident incident = getIncidentById(id);
        String oldStatus = incident.getStatus();
        incident.setStatus(newStatus);
        incident.setUpdatedAt(Instant.now());

        if ("RESOLVED".equalsIgnoreCase(newStatus) || "CLOSED".equalsIgnoreCase(newStatus)) {
            incident.setResolvedAt(Instant.now());
        }

        Incident updated = incidentRepository.save(incident);

        auditService.logAction(
                userId,
                "STATUS_UPDATED",
                "Incident",
                updated.getIncidentId(),
                Map.of("oldStatus", oldStatus, "newStatus", newStatus)
        );

        notificationService.broadcastEvent("INCIDENT_STATUS_UPDATED", updated);
        if (updated.getReportedBy() != null) {
            notificationService.sendNotification(
                    updated.getReportedBy(),
                    com.nirvana.wastewise.enums.NotificationType.REPORT_RESOLVED,
                    "Incident Status Updated: " + updated.getIncidentId(),
                    "Status changed from " + oldStatus + " to " + newStatus,
                    updated.getIncidentId(),
                    "Incident"
            );
        }

        return updated;
    }

    public Incident assignVehicle(String id, String vehicleId, String driverId, String routeId) {
        Incident incident = getIncidentById(id);
        incident.setAssignedVehicleId(vehicleId);
        incident.setAssignedDriverId(driverId);
        incident.setRouteId(routeId);
        incident.setStatus("ASSIGNED");
        incident.setUpdatedAt(Instant.now());

        Incident updated = incidentRepository.save(incident);

        auditService.logAction(
                "SYSTEM",
                "VEHICLE_ASSIGNED",
                "Incident",
                updated.getIncidentId(),
                Map.of("vehicleId", vehicleId, "driverId", driverId != null ? driverId : "N/A")
        );

        notificationService.broadcastEvent("INCIDENT_ASSIGNED", updated);

        // 1. Notify Citizen
        if (updated.getReportedBy() != null) {
            notificationService.sendNotification(
                    updated.getReportedBy(),
                    com.nirvana.wastewise.enums.NotificationType.VEHICLE_ASSIGNED,
                    "Vehicle Dispatched: " + updated.getIncidentId(),
                    "Vehicle " + vehicleId + " has been assigned for collection.",
                    updated.getIncidentId(),
                    "Incident"
            );
        }

        // 2. Notify Assigned Driver
        String targetDriver = driverId;
        if (targetDriver == null || targetDriver.isEmpty()) {
            targetDriver = vehicleRepository.findByVehicleCode(vehicleId)
                    .map(Vehicle::getDriverId)
                    .orElse("driver_t101");
        }

        notificationService.sendNotification(
                targetDriver,
                com.nirvana.wastewise.enums.NotificationType.VEHICLE_ASSIGNED,
                "🚨 New Waste Collection Assigned: " + updated.getIncidentId(),
                "Admin assigned you report " + updated.getIncidentId() + " at " + (updated.getAddress() != null ? updated.getAddress() : "assigned location") + ". Priority: " + updated.getPriorityScore() + "/100.",
                updated.getIncidentId(),
                "Incident"
        );

        return updated;
    }
}
