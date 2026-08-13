package com.nirvana.wastewise.service;

import com.nirvana.wastewise.document.AiAnalysis;
import com.nirvana.wastewise.document.PriorityBreakdown;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class PriorityEngine {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PriorityResult {
        private int priorityScore;
        private String priorityLevel; // LOW, MEDIUM, HIGH, CRITICAL
        private PriorityBreakdown breakdown;
        private List<String> reasons;
    }

    public PriorityResult calculatePriority(
            AiAnalysis aiAnalysis,
            double hotspotRiskScore,
            int nearbyReportCount,
            int hoursSinceReport,
            int locationImportanceScore) {

        // 1. AI Severity Component (0-30 pts)
        double aiSeverityPts = 15.0; // default MEDIUM
        if (aiAnalysis != null && aiAnalysis.getSeverity() != null) {
            switch (aiAnalysis.getSeverity().toUpperCase()) {
                case "CRITICAL" -> aiSeverityPts = 30.0;
                case "HIGH" -> aiSeverityPts = 24.0;
                case "MEDIUM" -> aiSeverityPts = 16.0;
                case "LOW" -> aiSeverityPts = 8.0;
            }
        }

        // 2. Overflow Level Component (0-20 pts)
        double overflowPts = 10.0;
        if (aiAnalysis != null) {
            overflowPts = Math.min(20.0, aiAnalysis.getOverflowScore() * 20.0);
        }

        // 3. Hotspot Risk Component (0-20 pts)
        double hotspotPts = Math.min(20.0, (hotspotRiskScore / 100.0) * 20.0);

        // 4. Complaint Frequency Component (0-15 pts)
        double freqPts = Math.min(15.0, nearbyReportCount * 3.0);

        // 5. Collection Delay Component (0-10 pts)
        double delayPts = Math.min(10.0, hoursSinceReport * 0.5);

        // 6. Location Importance Component (0-5 pts)
        double locationPts = Math.min(5.0, locationImportanceScore * 1.0);

        // Total Score (0 - 100)
        double totalScoreDouble = aiSeverityPts + overflowPts + hotspotPts + freqPts + delayPts + locationPts;
        int totalScore = (int) Math.round(Math.min(100.0, Math.max(0.0, totalScoreDouble)));

        // Priority Level Mapping
        String level;
        if (totalScore >= 90) {
            level = "CRITICAL";
        } else if (totalScore >= 70) {
            level = "HIGH";
        } else if (totalScore >= 40) {
            level = "MEDIUM";
        } else {
            level = "LOW";
        }

        // Generate Human-Explainable Reasons
        List<String> reasons = new ArrayList<>();
        if (aiSeverityPts >= 24.0) {
            reasons.add("High AI-detected waste severity (" + (aiAnalysis != null ? aiAnalysis.getWasteType() : "waste") + ")");
        }
        if (overflowPts >= 15.0) {
            reasons.add("Severe waste overflow level detected (" + Math.round(overflowPts * 5) + "%)");
        }
        if (hotspotPts >= 14.0) {
            reasons.add("Located in high-risk predicted waste hotspot zone");
        }
        if (freqPts >= 9.0) {
            reasons.add("Multiple duplicate/nearby citizen reports (" + nearbyReportCount + " reports)");
        }
        if (delayPts >= 5.0) {
            reasons.add("Accumulated collection delay (" + hoursSinceReport + " hours pending)");
        }
        if (reasons.isEmpty()) {
            reasons.add("Standard priority report submitted");
        }

        PriorityBreakdown breakdown = PriorityBreakdown.builder()
                .aiSeverity(Math.round(aiSeverityPts * 10.0) / 10.0)
                .overflow(Math.round(overflowPts * 10.0) / 10.0)
                .hotspotRisk(Math.round(hotspotPts * 10.0) / 10.0)
                .complaintFrequency(Math.round(freqPts * 10.0) / 10.0)
                .collectionDelay(Math.round(delayPts * 10.0) / 10.0)
                .locationImportance(Math.round(locationPts * 10.0) / 10.0)
                .build();

        return PriorityResult.builder()
                .priorityScore(totalScore)
                .priorityLevel(level)
                .breakdown(breakdown)
                .reasons(reasons)
                .build();
    }
}
