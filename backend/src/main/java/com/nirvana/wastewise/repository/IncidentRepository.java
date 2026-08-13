package com.nirvana.wastewise.repository;

import com.nirvana.wastewise.document.Incident;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.geo.Distance;
import org.springframework.data.geo.GeoResults;
import org.springframework.data.geo.Point;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface IncidentRepository extends MongoRepository<Incident, String> {

    Optional<Incident> findByIncidentId(String incidentId);

    Page<Incident> findByReportedByOrderByCreatedAtDesc(String reportedBy, Pageable pageable);

    List<Incident> findByReportedBy(String reportedBy);

    Page<Incident> findByStatus(String status, Pageable pageable);

    List<Incident> findByStatusIn(List<String> statuses);

    List<Incident> findByAssignedVehicleId(String vehicleId);

    List<Incident> findByAssignedDriverId(String driverId);

    long countByStatus(String status);

    // Geospatial search: find incidents within distance radius (e.g. 500m or 1km)
    GeoResults<Incident> findByLocationNear(Point location, Distance distance);
}
