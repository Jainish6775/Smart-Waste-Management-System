package com.nirvana.wastewise.document;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Embedded document for priority score breakdown.
 * Shows how each factor contributed to the total score.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PriorityBreakdown {

    private double aiSeverity;
    private double overflow;
    private double hotspotRisk;
    private double complaintFrequency;
    private double collectionDelay;
    private double locationImportance;
}
