package com.nirvana.wastewise.repository;

import com.nirvana.wastewise.document.IncidentCluster;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface IncidentClusterRepository extends MongoRepository<IncidentCluster, String> {

    List<IncidentCluster> findByStatus(String status);
}
