package com.nirvana.wastewise.document;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Embedded document for AI waste detection analysis results.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AiAnalysis {

    private boolean wasteDetected;
    private String wasteType;
    private String severity;
    private double confidence;
    private double overflowScore;

    @Builder.Default
    private boolean isDemo = true;
}
