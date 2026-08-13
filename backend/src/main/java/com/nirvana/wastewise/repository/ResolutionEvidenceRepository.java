package com.nirvana.wastewise.repository;

import com.nirvana.wastewise.document.ResolutionEvidence;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface ResolutionEvidenceRepository extends MongoRepository<ResolutionEvidence, String> {

    Optional<ResolutionEvidence> findByComplaintId(String complaintId);
}
