package com.nirvana.wastewise.document;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.GeoSpatialIndexType;
import org.springframework.data.mongodb.core.index.GeoSpatialIndexed;
import org.springframework.data.mongodb.core.index.IndexDirection;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "incidents")
public class Incident {

    @Id
    private String id;

    @Indexed(unique = true)
    private String incidentId;

    @Indexed
    private String reportedBy;

    private String description;

    private String imageUrl;

    @GeoSpatialIndexed(type = GeoSpatialIndexType.GEO_2DSPHERE)
    private GeoPoint location;

    private String address;

    private String wardId;

    private String wasteType;

    private String severity; // LOW, MEDIUM, HIGH, CRITICAL

    private double overflowLevel; // 0.0 - 1.0 (or percentage)

    @Indexed(direction = IndexDirection.DESCENDING)
    private int priorityScore; // 0 - 100

    private List<String> priorityReasons;

    private PriorityBreakdown priorityBreakdown;

    @Indexed
    @Builder.Default
    private String status = "REPORTED"; // REPORTED -> AI_ANALYZED -> PRIORITIZED -> ASSIGNED -> EN_ROUTE -> COLLECTING -> RESOLVED -> VERIFIED -> CLOSED

    private String duplicateClusterId;

    private String aiPredictionId;

    private String assignedVehicleId;

    private String assignedDriverId;

    private String routeId;

    @Builder.Default
    private Instant createdAt = Instant.now();

    private Instant updatedAt;

    private Instant resolvedAt;

    private ResolutionDetails resolutionEvidence;

    private String resolutionNotes;

    @Builder.Default
    private String source = "CITIZEN_WEB";

    @Builder.Default
    private String verificationStatus = "PENDING"; // PENDING, VERIFIED, FAILED, MANUAL_REVIEW

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ResolutionDetails {
        private String beforeImageUrl;
        private String afterImageUrl;
        private Instant collectionStartedAt;
        private Instant collectionCompletedAt;
        private double beforeOverflowScore;
        private double afterOverflowScore;
        private double verificationConfidence;
        private String verifiedBy;
        private Instant verifiedAt;
    }
}
