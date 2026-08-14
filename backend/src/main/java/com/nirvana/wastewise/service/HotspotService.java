package com.nirvana.wastewise.service;

import com.nirvana.wastewise.document.GeoPoint;
import com.nirvana.wastewise.document.HotspotPrediction;
import com.nirvana.wastewise.repository.HotspotPredictionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class HotspotService {

    private final HotspotPredictionRepository hotspotRepository;

    @Value("${app.ai-service.url:http://localhost:8001}")
    private String aiServiceUrl;

    private final RestTemplate restTemplate = new RestTemplate();

    public List<HotspotPrediction> getActiveHotspots() {
        List<HotspotPrediction> hotspots = hotspotRepository.findAll();
        if (hotspots.isEmpty()) {
            return generateDefaultHotspots();
        }
        return hotspots;
    }

    @SuppressWarnings("unchecked")
    public List<HotspotPrediction> refreshPredictions() {
        try {
            Map<String, Object> response = restTemplate.postForObject(aiServiceUrl + "/predict-hotspots", Map.of(), Map.class);
            if (response != null && response.containsKey("predictions")) {
                List<Map<String, Object>> predictionsList = (List<Map<String, Object>>) response.get("predictions");
                List<HotspotPrediction> newHotspots = new ArrayList<>();

                for (Map<String, Object> p : predictionsList) {
                    String zoneId = (String) p.getOrDefault("zoneId", "W1");
                    int riskScore = ((Number) p.getOrDefault("riskScore", 85)).intValue();
                    double prob = ((Number) p.getOrDefault("probability", 0.85)).doubleValue();

                    HotspotPrediction hp = HotspotPrediction.builder()
                            .zoneId(zoneId)
                            .location(GeoPoint.of(72.5714 + (Math.random() - 0.5) * 0.04, 23.0225 + (Math.random() - 0.5) * 0.04))
                            .riskScore(riskScore)
                            .probability(prob)
                            .forecastWindow("12_HOURS")
                            .model("xgboost")
                            .modelVersion("v1.2-prototype")
                            .isDemo(true)
                            .predictionTime(Instant.now())
                            .build();

                    newHotspots.add(hp);
                }

                if (!newHotspots.isEmpty()) {
                    hotspotRepository.deleteAll();
                    return hotspotRepository.saveAll(newHotspots);
                }
            }
        } catch (Exception e) {
            System.err.println("AI service hotspot prediction fallback: " + e.getMessage());
        }

        return generateDefaultHotspots();
    }

    private List<HotspotPrediction> generateDefaultHotspots() {
        List<HotspotPrediction> demo = List.of(
                HotspotPrediction.builder()
                        .zoneId("W1")
                        .location(GeoPoint.of(72.5714, 23.0225))
                        .riskScore(91)
                        .probability(0.91)
                        .forecastWindow("12_HOURS")
                        .model("xgboost")
                        .modelVersion("prototype-v1")
                        .features(Map.of("historicalComplaints", 82, "recentOverflow", 76))
                        .isDemo(true)
                        .predictionTime(Instant.now())
                        .build(),
                HotspotPrediction.builder()
                        .zoneId("W7")
                        .location(GeoPoint.of(72.5814, 23.0325))
                        .riskScore(78)
                        .probability(0.78)
                        .forecastWindow("12_HOURS")
                        .model("xgboost")
                        .modelVersion("prototype-v1")
                        .features(Map.of("historicalComplaints", 65, "recentOverflow", 72))
                        .isDemo(true)
                        .predictionTime(Instant.now())
                        .build(),
                HotspotPrediction.builder()
                        .zoneId("W3")
                        .location(GeoPoint.of(72.5614, 23.0125))
                        .riskScore(84)
                        .probability(0.84)
                        .forecastWindow("12_HOURS")
                        .model("xgboost")
                        .modelVersion("prototype-v1")
                        .features(Map.of("historicalComplaints", 74, "recentOverflow", 80))
                        .isDemo(true)
                        .predictionTime(Instant.now())
                        .build()
        );

        hotspotRepository.deleteAll();
        return hotspotRepository.saveAll(demo);
    }
}
