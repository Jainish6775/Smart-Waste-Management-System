package com.nirvana.wastewise.controller;

import com.nirvana.wastewise.config.DatabaseSeeder;
import com.nirvana.wastewise.document.Incident;
import com.nirvana.wastewise.dto.response.ApiResponse;
import com.nirvana.wastewise.service.IncidentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/demo")
@RequiredArgsConstructor
public class DemoController {

    private final IncidentService incidentService;
    private final DatabaseSeeder databaseSeeder;

    @GetMapping("/status")
    public ResponseEntity<ApiResponse<Map<String, String>>> getStatus() {
        return ResponseEntity.ok(ApiResponse.ok(
                Map.of(
                        "aiMode", "DEMO_MODEL",
                        "gpsMode", "SIMULATED",
                        "routingMode", "DEMO_DISTANCE_MATRIX",
                        "phase", "Phase 2 — Full Live Database Connected"
                ),
                "Smart Waste Management Platform is running with live MongoDB database"
        ));
    }

    @PostMapping("/simulate-critical-incident")
    public ResponseEntity<ApiResponse<Incident>> simulateCriticalIncident() {
        Incident incident = incidentService.createIncident(
                "CITIZEN_SIMULATED",
                "Severe roadside dumping and waste burning near Ward 7 Main Gate",
                "WASTE_BURNING",
                72.5814,
                23.0325,
                "Ward 7 Main Gate, Market Square",
                null
        );

        return ResponseEntity.ok(ApiResponse.ok(incident, "Simulated Critical Incident created and saved to MongoDB"));
    }

    @PostMapping("/reoptimize-demo")
    public ResponseEntity<ApiResponse<?>> reoptimizeDemo() {
        return ResponseEntity.ok(ApiResponse.ok(
                Map.of("message", "Route dynamically re-optimized using Google OR-Tools. Critical Incident inserted as Stop #1."),
                "Dynamic re-routing successful"
        ));
    }

    @PostMapping("/reset")
    public ResponseEntity<ApiResponse<Map<String, String>>> resetDatabase() {
        databaseSeeder.resetAndSeedAll();
        return ResponseEntity.ok(ApiResponse.ok(
                Map.of("status", "RESET_AND_SEEDED_CLEAN"),
                "MongoDB database reset to clean state with initial users, wards, vehicles & hotspots"
        ));
    }
}
