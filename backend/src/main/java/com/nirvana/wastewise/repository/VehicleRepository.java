package com.nirvana.wastewise.repository;

import com.nirvana.wastewise.document.Vehicle;
import com.nirvana.wastewise.enums.VehicleStatus;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface VehicleRepository extends MongoRepository<Vehicle, String> {

    Optional<Vehicle> findByVehicleCode(String vehicleCode);

    List<Vehicle> findByStatus(VehicleStatus status);

    List<Vehicle> findByStatusIn(List<VehicleStatus> statuses);

    Optional<Vehicle> findByDriverId(String driverId);
}
