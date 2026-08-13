package com.nirvana.wastewise.controller;

import com.nirvana.wastewise.document.Incident;
import com.nirvana.wastewise.dto.request.ComplaintRequest;
import com.nirvana.wastewise.dto.response.ApiResponse;
import com.nirvana.wastewise.service.IncidentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api/incidents")
@RequiredArgsConstructor
public class IncidentController {

    private final IncidentService incidentService;

    @PostMapping(consumes = {"multipart/form-data"})
    public ResponseEntity<ApiResponse<Incident>> createIncidentMultipart(
            @RequestParam(value = "description", required = false) String description,
            @RequestParam(value = "wasteCategory", required = false) String wasteCategory,
            @RequestParam(value = "longitude", defaultValue = "72.5714") double longitude,
            @RequestParam(value = "latitude", defaultValue = "23.0225") double latitude,
            @RequestParam(value = "address", required = false) String address,
            @RequestPart(value = "image", required = false) MultipartFile image,
            @AuthenticationPrincipal UserDetails userDetails) {

        String userId = userDetails != null ? userDetails.getUsername() : "CITIZEN_DEMO";

        Incident incident = incidentService.createIncident(
                userId,
                description,
                wasteCategory,
                longitude,
                latitude,
                address,
                image
        );

        return ResponseEntity.ok(ApiResponse.ok(incident, "Incident reported and analyzed successfully"));
    }

    @PostMapping(consumes = {"application/json"})
    public ResponseEntity<ApiResponse<Incident>> createIncidentJson(
            @Valid @RequestBody ComplaintRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {

        String userId = userDetails != null ? userDetails.getUsername() : "CITIZEN_DEMO";

        Incident incident = incidentService.createIncident(
                userId,
                request.getDescription(),
                request.getWasteCategory(),
                request.getLongitude(),
                request.getLatitude(),
                request.getAddress(),
                null
        );

        return ResponseEntity.ok(ApiResponse.ok(incident, "Incident reported and analyzed successfully"));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<Page<Incident>>> getIncidents(
            @RequestParam(value = "status", required = false) String status,
            @RequestParam(value = "page", defaultValue = "0") int page,
            @RequestParam(value = "size", defaultValue = "20") int size) {

        Page<Incident> incidents = incidentService.getAllIncidents(
                status,
                PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "priorityScore"))
        );

        return ResponseEntity.ok(ApiResponse.ok(incidents));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Incident>> getIncident(@PathVariable String id) {
        Incident incident = incidentService.getIncidentById(id);
        return ResponseEntity.ok(ApiResponse.ok(incident));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<ApiResponse<Incident>> updateStatus(
            @PathVariable String id,
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal UserDetails userDetails) {

        String status = body.get("status");
        String userId = userDetails != null ? userDetails.getUsername() : "SYSTEM";

        Incident updated = incidentService.updateStatus(id, status, userId);
        return ResponseEntity.ok(ApiResponse.ok(updated, "Status updated to " + status));
    }

    @PostMapping("/{id}/assign")
    public ResponseEntity<ApiResponse<Incident>> assignVehicle(
            @PathVariable String id,
            @RequestBody Map<String, String> body) {

        String vehicleId = body.get("vehicleId");
        String driverId = body.get("driverId");
        String routeId = body.get("routeId");

        Incident updated = incidentService.assignVehicle(id, vehicleId, driverId, routeId);
        return ResponseEntity.ok(ApiResponse.ok(updated, "Vehicle assigned successfully"));
    }
}
