package com.nirvana.wastewise.service;

import com.nirvana.wastewise.document.Notification;
import com.nirvana.wastewise.enums.NotificationType;
import com.nirvana.wastewise.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CopyOnWriteArrayList;

@Slf4j
@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final List<SseEmitter> emitters = new CopyOnWriteArrayList<>();

    public SseEmitter subscribe() {
        SseEmitter emitter = new SseEmitter(180_000L); // 3 minute timeout
        emitters.add(emitter);

        emitter.onCompletion(() -> emitters.remove(emitter));
        emitter.onTimeout(() -> emitters.remove(emitter));
        emitter.onError((e) -> emitters.remove(emitter));

        try {
            emitter.send(SseEmitter.event()
                    .name("CONNECTED")
                    .data(Map.of("message", "Connected to Smart Waste Live Stream", "timestamp", Instant.now().toString())));
        } catch (IOException e) {
            emitters.remove(emitter);
        }

        return emitter;
    }

    public void broadcastEvent(String eventName, Object data) {
        for (SseEmitter emitter : emitters) {
            try {
                emitter.send(SseEmitter.event()
                        .name(eventName)
                        .data(data));
            } catch (Exception e) {
                emitters.remove(emitter);
            }
        }
    }

    public Notification sendNotification(String userId, NotificationType type, String title, String message, String relatedId, String relatedType) {
        Notification notification = Notification.builder()
                .userId(userId)
                .type(type)
                .title(title)
                .message(message)
                .relatedId(relatedId)
                .relatedType(relatedType)
                .read(false)
                .createdAt(Instant.now())
                .build();

        Notification saved = notificationRepository.save(notification);

        // Broadcast to live stream
        broadcastEvent("NOTIFICATION", saved);

        return saved;
    }

    public Page<Notification> getNotificationsForUser(String userId, Pageable pageable) {
        List<String> targetIds = resolveTargetIds(userId);
        Page<Notification> page = notificationRepository.findByUserIdInOrderByCreatedAtDesc(targetIds, pageable);
        if (page.isEmpty() && targetIds.contains("driver_t101")) {
            // Seed a welcome assignment notification for Driver
            sendNotification(
                    "driver_t101",
                    NotificationType.ROUTE_OPTIMIZED,
                    "🚦 Dispatch Ready: Route R-1001 Assigned",
                    "Welcome to Driver Operations. Vehicle T101 has 5 optimized stops assigned in Central Zone.",
                    "R-1001",
                    "Route"
            );
            return notificationRepository.findByUserIdInOrderByCreatedAtDesc(targetIds, pageable);
        }
        return page;
    }

    public long getUnreadCount(String userId) {
        List<String> targetIds = resolveTargetIds(userId);
        return notificationRepository.countByUserIdInAndReadFalse(targetIds);
    }

    public void markAsRead(String notificationId) {
        notificationRepository.findById(notificationId).ifPresent(n -> {
            n.setRead(true);
            notificationRepository.save(n);
        });
    }

    public void markAllAsRead(String userId) {
        List<String> targetIds = resolveTargetIds(userId);
        Page<Notification> unread = notificationRepository.findByUserIdInOrderByCreatedAtDesc(targetIds, Pageable.unpaged());
        unread.forEach(n -> {
            if (!n.isRead()) {
                n.setRead(true);
                notificationRepository.save(n);
            }
        });
    }

    private List<String> resolveTargetIds(String userId) {
        if (userId == null || userId.isBlank()) {
            return List.of("driver_t101", "CITIZEN_DEMO");
        }
        if (userId.toLowerCase().contains("driver") || userId.equalsIgnoreCase("driver_t101")) {
            return List.of(userId, "driver_t101", "DRIVER", "driver@wastewise.com", "driver@nirvana.com");
        }
        return List.of(userId);
    }
}
