package com.nirvana.wastewise.service;

import com.nirvana.wastewise.document.GeoPoint;
import com.nirvana.wastewise.document.Incident;
import com.nirvana.wastewise.document.RouteStop;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class OptimizationServiceClient {

    @Value("${app.optimization-service.url:http://localhost:8002}")
    private String optimizationServiceUrl;

    private final RestTemplate restTemplate = new RestTemplate();

    @SuppressWarnings("unchecked")
    public List<RouteStop> optimizeRoute(String vehicleId, List<Incident> incidents) {
        try {
            List<Map<String, Object>> incidentPayloads = new ArrayList<>();
            for (Incident inc : incidents) {
                incidentPayloads.add(Map.of(
                        "incident_id", inc.getIncidentId(),
                        "location", Map.of(
                                "longitude", inc.getLocation() != null ? inc.getLocation().getLongitude() : 72.5714,
                                "latitude", inc.getLocation() != null ? inc.getLocation().getLatitude() : 23.0225,
                                "address", inc.getAddress() != null ? inc.getAddress() : "Collection Stop"
                        ),
                        "priority_score", inc.getPriorityScore()
                ));
            }

            Map<String, Object> request = Map.of(
                    "vehicle_id", vehicleId,
                    "depot", Map.of("longitude", 72.5600, "latitude", 23.0100, "address", "Central Depot"),
                    "incidents", incidentPayloads,
                    "vehicle_capacity", 5000
            );

            Map<String, Object> response = restTemplate.postForObject(optimizationServiceUrl + "/optimize", request, Map.class);
            if (response != null && response.containsKey("stops")) {
                List<Map<String, Object>> rawStops = (List<Map<String, Object>>) response.get("stops");
                List<RouteStop> stops = new ArrayList<>();

                for (Map<String, Object> s : rawStops) {
                    Map<String, Object> locMap = (Map<String, Object>) s.get("location");
                    double lng = ((Number) locMap.getOrDefault("longitude", 72.5714)).doubleValue();
                    double lat = ((Number) locMap.getOrDefault("latitude", 23.0225)).doubleValue();

                    stops.add(RouteStop.builder()
                            .sequence(((Number) s.getOrDefault("sequence", 1)).intValue())
                            .incidentId((String) s.get("incidentId"))
                            .location(GeoPoint.of(lng, lat))
                            .address((String) s.getOrDefault("address", "Stop Address"))
                            .priorityScore(((Number) s.getOrDefault("priorityScore", 50)).intValue())
                            .status((String) s.getOrDefault("status", "PENDING"))
                            .build());
                }
                return stops;
            }
        } catch (Exception e) {
            System.err.println("OR-Tools optimization service fallback: " + e.getMessage());
        }

        // Fallback: priority-sorted stops
        List<RouteStop> fallbackStops = new ArrayList<>();
        List<Incident> sorted = new ArrayList<>(incidents);
        sorted.sort((a, b) -> Integer.compare(b.getPriorityScore(), a.getPriorityScore()));

        for (int i = 0; i < sorted.size(); i++) {
            Incident inc = sorted.get(i);
            fallbackStops.add(RouteStop.builder()
                    .sequence(i + 1)
                    .incidentId(inc.getIncidentId())
                    .location(inc.getLocation())
                    .address(inc.getAddress())
                    .priorityScore(inc.getPriorityScore())
                    .status("PENDING")
                    .build());
        }
        return fallbackStops;
    }
}
