package com.nirvana.wastewise.repository;

import com.nirvana.wastewise.document.Notification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface NotificationRepository extends MongoRepository<Notification, String> {

    Page<Notification> findByUserIdOrderByCreatedAtDesc(String userId, Pageable pageable);

    Page<Notification> findByUserIdInOrderByCreatedAtDesc(List<String> userIds, Pageable pageable);

    long countByUserIdAndReadFalse(String userId);

    long countByUserIdInAndReadFalse(List<String> userIds);
}

