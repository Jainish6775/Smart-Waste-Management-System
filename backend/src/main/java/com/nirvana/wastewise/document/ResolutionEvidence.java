package com.nirvana.wastewise.document;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "resolution_evidence")
public class ResolutionEvidence {

    @Id
    private String id;

    @Indexed
    private String complaintId;

    private String incidentId;
    private String routeId;
    private String vehicleId;
    private String driverId;

    private String beforeImageUrl;
    private String afterImageUrl;

    private double beforeWasteLevel;
    private double afterWasteLevel;

    private Verification verification;

    private Instant collectionStartedAt;
    private Instant collectionCompletedAt;
    private Instant verifiedAt;

    /**
     * "SYSTEM" for automated verification, or user ID for manual.
     */
    private String verifiedBy;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Verification {
        @Builder.Default
        private String status = "PENDING";
        private double confidence;
        @Builder.Default
        private String method = "IMAGE_COMPARISON";
        @Builder.Default
        private boolean isDemo = true;
    }
}
