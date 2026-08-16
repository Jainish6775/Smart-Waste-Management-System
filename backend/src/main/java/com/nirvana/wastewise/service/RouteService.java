package com.nirvana.wastewise.service;

import com.nirvana.wastewise.document.Incident;
import com.nirvana.wastewise.document.Route;
import com.nirvana.wastewise.document.RouteStop;
import com.nirvana.wastewise.document.Vehicle;
import com.nirvana.wastewise.enums.RouteStatus;
import com.nirvana.wastewise.enums.VehicleStatus;
import com.nirvana.wastewise.exception.ResourceNotFoundException;
import com.nirvana.wastewise.repository.IncidentRepository;
import com.nirvana.wastewise.repository.RouteRepository;
import com.nirvana.wastewise.repository.VehicleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.*;

@Service
@RequiredArgsConstructor
public class RouteService {

    private final RouteRepository routeRepository;
    private final IncidentRepository incidentRepository;
    private final VehicleRepository vehicleRepository;
    private final OptimizationServiceClient optimizationClient;
    private final AuditService auditService;
    private final NotificationService notificationService;

    public Route optimizeRouteForVehicle(String vehicleId) {
        Vehicle vehicle = vehicleRepository.findByVehicleCode(vehicleId)
                .or(() -> vehicleRepository.findById(vehicleId))
                .orElseGet(() -> {
                    List<Vehicle> list = vehicleRepository.findAll();
                    return list.isEmpty() ? Vehicle.builder().vehicleCode("T101").capacity(5000).build() : list.get(0);
                });

        List<Incident> openIncidents = incidentRepository.findByStatusIn(List.of("REPORTED", "AI_ANALYZED", "PRIORITIZED"));
        if (openIncidents.isEmpty()) {
            openIncidents = incidentRepository.findAll().stream().limit(5).toList();
        }

        List<RouteStop> stops = optimizationClient.optimizeRoute(vehicle.getVehicleCode(), openIncidents);

        String routeCode = "R-" + (1000 + new Random().nextInt(9000));
        Route route = Route.builder()
                .routeCode(routeCode)
                .vehicleId(vehicle.getId())
                .driverId(vehicle.getDriverId() != null ? vehicle.getDriverId() : "driver_t101")
                .stops(stops)
                .totalDistanceKm(Math.round(stops.size() * 3.4 * 10.0) / 10.0)
                .estimatedDurationMinutes(stops.size() * 14)
                .optimizationMethod("OR_TOOLS_VRP")
                .status(RouteStatus.PLANNED)
                .createdAt(Instant.now())
                .build();

        Route savedRoute = routeRepository.save(route);

        // Update vehicle status
        vehicle.setStatus(VehicleStatus.ASSIGNED);
        vehicle.setActiveRouteId(savedRoute.getId());
        vehicleRepository.save(vehicle);

        // Update incidents to ASSIGNED
        for (RouteStop stop : stops) {
            incidentRepository.findByIncidentId(stop.getIncidentId()).ifPresent(inc -> {
                inc.setStatus("ASSIGNED");
                inc.setAssignedVehicleId(vehicle.getId());
                inc.setAssignedDriverId(vehicle.getDriverId());
                inc.setRouteId(savedRoute.getId());
                incidentRepository.save(inc);
            });
        }

        auditService.logAction(
                "SYSTEM",
                "ROUTE_OPTIMIZED",
                "Route",
                savedRoute.getRouteCode(),
                Map.of("vehicleId", vehicleId, "stopCount", stops.size(), "method", "OR_TOOLS_VRP")
        );

        // Notify Driver
        String targetDriver = vehicle.getDriverId();
        if (targetDriver == null || targetDriver.isEmpty()) {
            targetDriver = "driver_t101";
        }

        notificationService.sendNotification(
                targetDriver,
                com.nirvana.wastewise.enums.NotificationType.ROUTE_OPTIMIZED,
                "🚦 New Route Dispatched: " + savedRoute.getRouteCode(),
                "Admin dispatched an optimized route with " + stops.size() + " stops. Total distance: " + savedRoute.getTotalDistanceKm() + " km.",
                savedRoute.getId(),
                "Route"
        );
        notificationService.broadcastEvent("ROUTE_DISPATCHED", savedRoute);

        return savedRoute;
    }

    public Route reoptimizeRouteForCriticalIncident(String routeId, String criticalIncidentId) {
        Route route = routeRepository.findById(routeId)
                .orElseThrow(() -> new ResourceNotFoundException("Route", "id", routeId));

        Incident criticalIncident = incidentRepository.findByIncidentId(criticalIncidentId)
                .orElseThrow(() -> new ResourceNotFoundException("Incident", "incidentId", criticalIncidentId));

        // Capacity Check
        Vehicle vehicle = vehicleRepository.findById(route.getVehicleId()).orElse(null);
        int estimatedNewWasteKg = 800; // estimated waste for critical incident

        if (vehicle != null && (vehicle.getCurrentLoad() + estimatedNewWasteKg > vehicle.getCapacity())) {
            throw new IllegalArgumentException("Capacity constraint exceeded for vehicle " + vehicle.getVehicleCode() + ". Fleet escalation required.");
        }

        List<RouteStop> existingStops = new ArrayList<>(route.getStops());
        RouteStop newStop = RouteStop.builder()
                .sequence(1) // Insert at top of sequence
                .incidentId(criticalIncident.getIncidentId())
                .location(criticalIncident.getLocation())
                .address(criticalIncident.getAddress())
                .priorityScore(criticalIncident.getPriorityScore())
                .status("PENDING")
                .build();

        existingStops.add(0, newStop);

        // Re-sequence
        for (int i = 0; i < existingStops.size(); i++) {
            existingStops.get(i).setSequence(i + 1);
        }

        route.setStops(existingStops);
        route.setReoptimized(true);
        route.setReoptimizationReason("Critical incident " + criticalIncidentId + " dynamically inserted into active route");

        Route saved = routeRepository.save(route);

        auditService.logAction(
                "SYSTEM",
                "ROUTE_REOPTIMIZED",
                "Route",
                saved.getRouteCode(),
                Map.of("criticalIncidentId", criticalIncidentId, "insertedAt", 1)
        );

        // Urgent Alert to Driver
        String targetDriver = route.getDriverId();
        if (targetDriver == null || targetDriver.isEmpty()) {
            targetDriver = "driver_t101";
        }

        notificationService.sendNotification(
                targetDriver,
                com.nirvana.wastewise.enums.NotificationType.ROUTE_REOPTIMIZED,
                "🚨 URGENT: Critical Incident Inserted (" + criticalIncidentId + ")",
                "Critical report " + criticalIncidentId + " has been dynamically assigned as Stop #1 on your route. Address: " + criticalIncident.getAddress() + ".",
                saved.getId(),
                "Route"
        );
        notificationService.broadcastEvent("ROUTE_REOPTIMIZED", saved);

        return saved;
    }

    public Route getActiveRouteForDriver(String driverId) {
        return routeRepository.findByDriverIdAndStatus(driverId, RouteStatus.PLANNED)
                .or(() -> routeRepository.findByDriverIdAndStatus(driverId, RouteStatus.ACTIVE))
                .orElseGet(() -> {
                    List<Route> list = routeRepository.findAll();
                    return list.isEmpty() ? null : list.get(0);
                });
    }

    public Route getRouteById(String id) {
        return routeRepository.findById(id)
                .orElseGet(() -> routeRepository.findByRouteCode(id)
                        .orElseThrow(() -> new ResourceNotFoundException("Route", "id", id)));
    }
}
