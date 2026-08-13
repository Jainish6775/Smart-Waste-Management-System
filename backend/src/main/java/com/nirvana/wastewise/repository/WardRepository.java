package com.nirvana.wastewise.repository;

import com.nirvana.wastewise.document.Ward;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface WardRepository extends MongoRepository<Ward, String> {
    Optional<Ward> findByWardId(String wardId);
}
