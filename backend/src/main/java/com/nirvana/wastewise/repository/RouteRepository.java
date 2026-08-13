package com.nirvana.wastewise.repository;

import com.nirvana.wastewise.document.Route;
import com.nirvana.wastewise.enums.RouteStatus;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface RouteRepository extends MongoRepository<Route, String> {

    Optional<Route> findByRouteCode(String routeCode);

    List<Route> findByVehicleId(String vehicleId);

    List<Route> findByDriverId(String driverId);

    List<Route> findByStatus(RouteStatus status);

    Optional<Route> findByDriverIdAndStatus(String driverId, RouteStatus status);
}
