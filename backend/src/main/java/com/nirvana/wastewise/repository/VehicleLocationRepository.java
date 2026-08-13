package com.nirvana.wastewise.repository;

import com.nirvana.wastewise.document.VehicleLocation;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface VehicleLocationRepository extends MongoRepository<VehicleLocation, String> {

    List<VehicleLocation> findByVehicleIdOrderByTimestampDesc(String vehicleId, Pageable pageable);
}
