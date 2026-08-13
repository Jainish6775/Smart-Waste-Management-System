package com.nirvana.wastewise.controller;

import com.nirvana.wastewise.document.Route;
import com.nirvana.wastewise.dto.response.ApiResponse;
import com.nirvana.wastewise.service.RouteService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/routes")
@RequiredArgsConstructor
public class RouteController {

    private final RouteService routeService;

    @PostMapping("/optimize")
    public ResponseEntity<ApiResponse<Route>> optimizeRoute(@RequestBody Map<String, String> body) {
        String vehicleId = body.getOrDefault("vehicleId", "T101");
        Route route = routeService.optimizeRouteForVehicle(vehicleId);
        return ResponseEntity.ok(ApiResponse.ok(route, "Collection route optimized using Google OR-Tools VRP Solver"));
    }

    @PostMapping("/{id}/reoptimize")
    public ResponseEntity<ApiResponse<Route>> reoptimizeRoute(
            @PathVariable String id,
            @RequestBody Map<String, String> body) {

        String criticalIncidentId = body.get("incidentId");
        Route route = routeService.reoptimizeRouteForCriticalIncident(id, criticalIncidentId);
        return ResponseEntity.ok(ApiResponse.ok(route, "Critical incident inserted and route dynamically re-optimized"));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Route>> getRoute(@PathVariable String id) {
        Route route = routeService.getRouteById(id);
        return ResponseEntity.ok(ApiResponse.ok(route));
    }

    @GetMapping("/active")
    public ResponseEntity<ApiResponse<Route>> getActiveRoute(
            @RequestParam(value = "driverId", defaultValue = "driver_t101") String driverId) {

        Route route = routeService.getActiveRouteForDriver(driverId);
        return ResponseEntity.ok(ApiResponse.ok(route));
    }
}
