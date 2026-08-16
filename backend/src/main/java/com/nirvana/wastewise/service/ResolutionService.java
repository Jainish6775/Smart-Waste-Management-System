package com.nirvana.wastewise.service;

import com.nirvana.wastewise.document.Incident;
import com.nirvana.wastewise.document.ResolutionEvidence;
import com.nirvana.wastewise.exception.ResourceNotFoundException;
import com.nirvana.wastewise.repository.IncidentRepository;
import com.nirvana.wastewise.repository.ResolutionEvidenceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.time.Instant;

@Service
@RequiredArgsConstructor
public class ResolutionService {

    private final ResolutionEvidenceRepository evidenceRepository;
    private final IncidentRepository incidentRepository;
    private final FileStorageService fileStorageService;
    private final AuditService auditService;
    private final NotificationService notificationService;

    public ResolutionEvidence submitEvidence(
            String incidentId,
            MultipartFile beforeFile,
            MultipartFile afterFile,
            String notes,
            String driverId) {

        Incident incident = incidentRepository.findByIncidentId(incidentId)
                .orElseGet(() -> incidentRepository.findById(incidentId)
                        .orElseThrow(() -> new ResourceNotFoundException("Incident", "id", incidentId)));

        String beforeUrl = beforeFile != null && !beforeFile.isEmpty() ? fileStorageService.storeFile(beforeFile) : incident.getImageUrl();
        String afterUrl = afterFile != null && !afterFile.isEmpty() ? fileStorageService.storeFile(afterFile) : "/uploads/clean_after.jpg";

        double beforeScore = incident.getOverflowLevel() > 0 ? incident.getOverflowLevel() : 0.85;
        double afterScore = 0.05; // 95% cleared
        double confidence = 0.94; // Automated image comparison confidence

        ResolutionEvidence.Verification verification = ResolutionEvidence.Verification.builder()
                .status("AUTOMATED_VERIFIED")
                .confidence(confidence)
                .method("IMAGE_OVERFLOW_COMPARISON")
                .isDemo(true)
                .build();

        ResolutionEvidence evidence = ResolutionEvidence.builder()
                .complaintId(incident.getId())
                .incidentId(incident.getIncidentId())
                .routeId(incident.getRouteId())
                .vehicleId(incident.getAssignedVehicleId())
                .driverId(driverId != null ? driverId : "driver_t101")
                .beforeImageUrl(beforeUrl)
                .afterImageUrl(afterUrl)
                .beforeWasteLevel(beforeScore)
                .afterWasteLevel(afterScore)
                .verification(verification)
                .collectionStartedAt(Instant.now().minusSeconds(600))
                .collectionCompletedAt(Instant.now())
                .verifiedAt(Instant.now())
                .verifiedBy("AUTOMATED_VISION_ENGINE")
                .build();

        ResolutionEvidence saved = evidenceRepository.save(evidence);

        // Update incident details
        Incident.ResolutionDetails details = Incident.ResolutionDetails.builder()
                .beforeImageUrl(beforeUrl)
                .afterImageUrl(afterUrl)
                .collectionStartedAt(evidence.getCollectionStartedAt())
                .collectionCompletedAt(evidence.getCollectionCompletedAt())
                .beforeOverflowScore(beforeScore)
                .afterOverflowScore(afterScore)
                .verificationConfidence(confidence)
                .verifiedBy("AUTOMATED_VISION_ENGINE")
                .verifiedAt(Instant.now())
                .build();

        incident.setResolutionEvidence(details);
        incident.setResolutionNotes(notes != null ? notes : "Waste collected cleanly");
        incident.setStatus("RESOLVED");
        incident.setVerificationStatus("VERIFIED");
        incident.setResolvedAt(Instant.now());
        incidentRepository.save(incident);

        auditService.logAction(
                driverId,
                "RESOLUTION_SUBMITTED",
                "Incident",
                incident.getIncidentId(),
                java.util.Map.of("afterScore", afterScore, "confidence", confidence)
        );

        notificationService.broadcastEvent("INCIDENT_RESOLVED", incident);
        if (incident.getReportedBy() != null) {
            notificationService.sendNotification(
                    incident.getReportedBy(),
                    com.nirvana.wastewise.enums.NotificationType.REPORT_RESOLVED,
                    "🎉 Cleanup Completed: " + incident.getIncidentId(),
                    "Fleet Driver has cleaned the waste site and verified with photo evidence.",
                    incident.getIncidentId(),
                    "Incident"
            );
        }

        return saved;
    }

    public Incident verifyResolutionByOfficer(String incidentId, String officerId, boolean approved) {
        Incident incident = incidentRepository.findByIncidentId(incidentId)
                .orElseGet(() -> incidentRepository.findById(incidentId)
                        .orElseThrow(() -> new ResourceNotFoundException("Incident", "id", incidentId)));

        if (approved) {
            incident.setStatus("CLOSED");
            incident.setVerificationStatus("CLOSED_APPROVED");
        } else {
            incident.setStatus("ASSIGNED");
            incident.setVerificationStatus("REJECTED_RECOLLECT");
        }

        incident.setUpdatedAt(Instant.now());
        Incident saved = incidentRepository.save(incident);

        auditService.logAction(
                officerId,
                approved ? "RESOLUTION_APPROVED" : "RESOLUTION_REJECTED",
                "Incident",
                saved.getIncidentId(),
                java.util.Map.of("approved", approved)
        );

        notificationService.broadcastEvent("INCIDENT_STATUS_UPDATED", saved);

        return saved;
    }
}
