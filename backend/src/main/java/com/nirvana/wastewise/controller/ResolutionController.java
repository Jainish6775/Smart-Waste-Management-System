package com.nirvana.wastewise.controller;

import com.nirvana.wastewise.document.Incident;
import com.nirvana.wastewise.document.ResolutionEvidence;
import com.nirvana.wastewise.dto.response.ApiResponse;
import com.nirvana.wastewise.service.ResolutionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api/resolution")
@RequiredArgsConstructor
public class ResolutionController {

    private final ResolutionService resolutionService;

    @PostMapping("/submit")
    public ResponseEntity<ApiResponse<ResolutionEvidence>> submitEvidence(
            @RequestParam("incidentId") String incidentId,
            @RequestPart(value = "beforeImage", required = false) MultipartFile beforeImage,
            @RequestPart(value = "afterImage", required = false) MultipartFile afterImage,
            @RequestParam(value = "notes", required = false) String notes,
            @AuthenticationPrincipal UserDetails userDetails) {

        String driverId = userDetails != null ? userDetails.getUsername() : "driver_t101";

        ResolutionEvidence evidence = resolutionService.submitEvidence(
                incidentId, beforeImage, afterImage, notes, driverId
        );

        return ResponseEntity.ok(ApiResponse.ok(evidence, "Resolution evidence submitted and verified"));
    }

    @PostMapping("/{incidentId}/verify")
    public ResponseEntity<ApiResponse<Incident>> verify(
            @PathVariable String incidentId,
            @RequestBody Map<String, Boolean> body,
            @AuthenticationPrincipal UserDetails userDetails) {

        boolean approved = body.getOrDefault("approved", true);
        String officerId = userDetails != null ? userDetails.getUsername() : "ADMIN_DEMO";

        Incident verified = resolutionService.verifyResolutionByOfficer(incidentId, officerId, approved);
        return ResponseEntity.ok(ApiResponse.ok(verified, approved ? "Incident verified and closed" : "Incident rejected for recollecting"));
    }
}
