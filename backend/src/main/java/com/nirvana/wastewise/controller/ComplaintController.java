package com.nirvana.wastewise.controller;

import com.nirvana.wastewise.document.Incident;
import com.nirvana.wastewise.dto.response.ApiResponse;
import com.nirvana.wastewise.service.IncidentService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/complaints")
@RequiredArgsConstructor
public class ComplaintController {

    private final IncidentService incidentService;

    @GetMapping
    public ResponseEntity<ApiResponse<Page<Incident>>> getComplaints(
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
    public ResponseEntity<ApiResponse<Incident>> getComplaint(@PathVariable String id) {
        Incident incident = incidentService.getIncidentById(id);
        return ResponseEntity.ok(ApiResponse.ok(incident));
    }

    @GetMapping("/my")
    public ResponseEntity<ApiResponse<Page<Incident>>> getMyComplaints(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(value = "page", defaultValue = "0") int page,
            @RequestParam(value = "size", defaultValue = "20") int size) {

        String userId = userDetails != null ? userDetails.getUsername() : "CITIZEN_DEMO";
        Page<Incident> incidents = incidentService.getUserIncidents(userId, PageRequest.of(page, size));
        return ResponseEntity.ok(ApiResponse.ok(incidents));
    }
}
