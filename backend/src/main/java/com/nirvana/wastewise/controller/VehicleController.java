package com.nirvana.wastewise.controller;

import com.nirvana.wastewise.document.Vehicle;
import com.nirvana.wastewise.dto.response.ApiResponse;
import com.nirvana.wastewise.service.VehicleService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/vehicles")
@RequiredArgsConstructor
public class VehicleController {

    private final VehicleService vehicleService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<Vehicle>>> getVehicles() {
        List<Vehicle> list = vehicleService.getAllVehicles();
        return ResponseEntity.ok(ApiResponse.ok(list));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Vehicle>> getVehicle(@PathVariable String id) {
        Vehicle vehicle = vehicleService.getVehicleById(id);
        return ResponseEntity.ok(ApiResponse.ok(vehicle));
    }

    @PostMapping("/{id}/location")
    public ResponseEntity<ApiResponse<Vehicle>> updateLocation(
            @PathVariable String id,
            @RequestBody Map<String, Double> location) {

        double lng = location.getOrDefault("longitude", 72.5714);
        double lat = location.getOrDefault("latitude", 23.0225);

        Vehicle updated = vehicleService.updateLocation(id, lng, lat);
        return ResponseEntity.ok(ApiResponse.ok(updated, "Simulated GPS location updated"));
    }
}
