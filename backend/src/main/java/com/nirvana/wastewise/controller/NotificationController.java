package com.nirvana.wastewise.controller;

import com.nirvana.wastewise.dto.response.ApiResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * Notification endpoints.
 * Implementation in Phase 13.
 */
@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    @GetMapping
    public ResponseEntity<ApiResponse<?>> getNotifications() {
        return ResponseEntity.status(501).body(ApiResponse.error("Not implemented — Phase 13"));
    }

    @PatchMapping("/{id}/read")
    public ResponseEntity<ApiResponse<?>> markAsRead(@PathVariable String id) {
        return ResponseEntity.status(501).body(ApiResponse.error("Not implemented — Phase 13"));
    }

    @PatchMapping("/read-all")
    public ResponseEntity<ApiResponse<?>> markAllRead() {
        return ResponseEntity.status(501).body(ApiResponse.error("Not implemented — Phase 13"));
    }

    @GetMapping("/unread-count")
    public ResponseEntity<ApiResponse<?>> getUnreadCount() {
        return ResponseEntity.status(501).body(ApiResponse.error("Not implemented — Phase 13"));
    }
}
