package com.nirvana.wastewise.service;

import com.nirvana.wastewise.document.AuditLog;
import com.nirvana.wastewise.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AuditService {

    private final AuditLogRepository auditLogRepository;

    public void logAction(String userId, String action, String entityType, String entityId, Map<String, Object> details) {
        try {
            AuditLog auditLog = AuditLog.builder()
                    .userId(userId != null ? userId : "SYSTEM")
                    .action(action)
                    .entityType(entityType)
                    .entityId(entityId)
                    .details(details)
                    .timestamp(Instant.now())
                    .build();
            auditLogRepository.save(auditLog);
        } catch (Exception e) {
            // Log audit failure quietly without blocking main flow
            System.err.println("Audit log recording failed: " + e.getMessage());
        }
    }
}
