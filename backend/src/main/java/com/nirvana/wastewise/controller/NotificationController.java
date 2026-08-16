package com.nirvana.wastewise.controller;

import com.nirvana.wastewise.document.Notification;
import com.nirvana.wastewise.dto.response.ApiResponse;
import com.nirvana.wastewise.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    @GetMapping(value = "/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter streamNotifications() {
        return notificationService.subscribe();
    }

    @GetMapping
    public ResponseEntity<ApiResponse<Page<Notification>>> getNotifications(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String userId,
            @AuthenticationPrincipal UserDetails userDetails) {
        String effectiveUserId = (userId != null && !userId.isBlank()) ? userId : (userDetails != null ? userDetails.getUsername() : "driver_t101");
        Page<Notification> result = notificationService.getNotificationsForUser(effectiveUserId, PageRequest.of(page, size));
        return ResponseEntity.ok(ApiResponse.ok(result));
    }

    @RequestMapping(value = "/{id}/read", method = {RequestMethod.PATCH, RequestMethod.PUT, RequestMethod.POST})
    public ResponseEntity<ApiResponse<Map<String, Object>>> markAsRead(@PathVariable String id) {
        notificationService.markAsRead(id);
        return ResponseEntity.ok(ApiResponse.ok(Map.of("id", id, "read", true), "Notification marked as read"));
    }

    @RequestMapping(value = "/read-all", method = {RequestMethod.PATCH, RequestMethod.PUT, RequestMethod.POST})
    public ResponseEntity<ApiResponse<Map<String, Object>>> markAllRead(
            @RequestParam(required = false) String userId,
            @AuthenticationPrincipal UserDetails userDetails) {
        String effectiveUserId = (userId != null && !userId.isBlank()) ? userId : (userDetails != null ? userDetails.getUsername() : "driver_t101");
        notificationService.markAllAsRead(effectiveUserId);
        return ResponseEntity.ok(ApiResponse.ok(Map.of("readAll", true), "All notifications marked as read"));
    }

    @GetMapping("/unread-count")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getUnreadCount(
            @RequestParam(required = false) String userId,
            @AuthenticationPrincipal UserDetails userDetails) {
        String effectiveUserId = (userId != null && !userId.isBlank()) ? userId : (userDetails != null ? userDetails.getUsername() : "driver_t101");
        long count = notificationService.getUnreadCount(effectiveUserId);
        return ResponseEntity.ok(ApiResponse.ok(Map.of("unreadCount", count)));
    }
}
