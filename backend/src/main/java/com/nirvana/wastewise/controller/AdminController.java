package com.nirvana.wastewise.controller;

import com.nirvana.wastewise.dto.response.ApiResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * Admin management endpoints — users, settings, audit logs, zones.
 * Implementation in Phase 15.
 */
@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @GetMapping("/users")
    public ResponseEntity<ApiResponse<?>> getUsers() {
        return ResponseEntity.status(501).body(ApiResponse.error("Not implemented — Phase 15"));
    }

    @PatchMapping("/users/{id}")
    public ResponseEntity<ApiResponse<?>> updateUser(@PathVariable String id) {
        return ResponseEntity.status(501).body(ApiResponse.error("Not implemented — Phase 15"));
    }

    @GetMapping("/audit-logs")
    public ResponseEntity<ApiResponse<?>> getAuditLogs() {
        return ResponseEntity.status(501).body(ApiResponse.error("Not implemented — Phase 15"));
    }

    @GetMapping("/settings")
    public ResponseEntity<ApiResponse<?>> getSettings() {
        return ResponseEntity.status(501).body(ApiResponse.error("Not implemented — Phase 15"));
    }

    @PatchMapping("/settings")
    public ResponseEntity<ApiResponse<?>> updateSettings() {
        return ResponseEntity.status(501).body(ApiResponse.error("Not implemented — Phase 15"));
    }

    @GetMapping("/zones")
    public ResponseEntity<ApiResponse<?>> getZones() {
        return ResponseEntity.status(501).body(ApiResponse.error("Not implemented — Phase 15"));
    }

    @PostMapping("/zones")
    public ResponseEntity<ApiResponse<?>> createZone() {
        return ResponseEntity.status(501).body(ApiResponse.error("Not implemented — Phase 15"));
    }
}
