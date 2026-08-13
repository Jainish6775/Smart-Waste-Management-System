package com.nirvana.wastewise.repository;

import com.nirvana.wastewise.document.Complaint;
import com.nirvana.wastewise.enums.ComplaintStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface ComplaintRepository extends MongoRepository<Complaint, String> {

    Optional<Complaint> findByIncidentId(String incidentId);

    Page<Complaint> findByUserId(String userId, Pageable pageable);

    Page<Complaint> findByStatus(ComplaintStatus status, Pageable pageable);

    List<Complaint> findByStatusIn(List<ComplaintStatus> statuses);

    long countByStatus(ComplaintStatus status);
}
