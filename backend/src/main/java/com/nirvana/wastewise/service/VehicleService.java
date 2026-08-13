package com.nirvana.wastewise.service;

import com.nirvana.wastewise.document.GeoPoint;
import com.nirvana.wastewise.document.Vehicle;
import com.nirvana.wastewise.enums.VehicleStatus;
import com.nirvana.wastewise.exception.ResourceNotFoundException;
import com.nirvana.wastewise.repository.VehicleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
public class VehicleService {

    private final VehicleRepository vehicleRepository;
    private final AuditService auditService;

    public List<Vehicle> getAllVehicles() {
        List<Vehicle> list = vehicleRepository.findAll();
        if (list.isEmpty()) {
            return seedDemoVehicles();
        }
        return list;
    }

    public Vehicle getVehicleById(String id) {
        return vehicleRepository.findByVehicleCode(id)
                .or(() -> vehicleRepository.findById(id))
                .orElseGet(() -> {
                    List<Vehicle> list = getAllVehicles();
                    return list.isEmpty() ? null : list.get(0);
                });
    }

    public Vehicle updateLocation(String id, double longitude, double latitude) {
        Vehicle vehicle = getVehicleById(id);
        vehicle.setCurrentLocation(GeoPoint.of(longitude, latitude));
        vehicle.setLastLocationUpdate(Instant.now());

        return vehicleRepository.save(vehicle);
    }

    public Vehicle updateLoad(String id, int loadKg) {
        Vehicle vehicle = getVehicleById(id);
        if (loadKg > vehicle.getCapacity()) {
            vehicle.setStatus(VehicleStatus.FULL);
        }
        vehicle.setCurrentLoad(loadKg);
        return vehicleRepository.save(vehicle);
    }

    public boolean canAcceptAdditionalLoad(Vehicle vehicle, int estimatedWasteKg) {
        return (vehicle.getCurrentLoad() + estimatedWasteKg) <= vehicle.getCapacity();
    }

    private List<Vehicle> seedDemoVehicles() {
        List<Vehicle> demo = List.of(
                Vehicle.builder()
                        .vehicleCode("T101")
                        .registrationNumber("GJ-01-AB-1234")
                        .type("TRUCK")
                        .capacity(5000)
                        .currentLoad(1200)
                        .currentLocation(GeoPoint.of(72.5700, 23.0200))
                        .depotLocation(GeoPoint.of(72.5600, 23.0100))
                        .status(VehicleStatus.AVAILABLE)
                        .driverId("driver_t101")
                        .isSimulated(true)
                        .createdAt(Instant.now())
                        .build(),
                Vehicle.builder()
                        .vehicleCode("T102")
                        .registrationNumber("GJ-01-CD-5678")
                        .type("COMPACTOR")
                        .capacity(8000)
                        .currentLoad(3100)
                        .currentLocation(GeoPoint.of(72.5800, 23.0300))
                        .depotLocation(GeoPoint.of(72.5600, 23.0100))
                        .status(VehicleStatus.EN_ROUTE)
                        .driverId("driver_t102")
                        .isSimulated(true)
                        .createdAt(Instant.now())
                        .build(),
                Vehicle.builder()
                        .vehicleCode("T103")
                        .registrationNumber("GJ-01-EF-9012")
                        .type("MINI_TRUCK")
                        .capacity(3000)
                        .currentLoad(0)
                        .currentLocation(GeoPoint.of(72.5650, 23.0150))
                        .depotLocation(GeoPoint.of(72.5600, 23.0100))
                        .status(VehicleStatus.AVAILABLE)
                        .driverId("driver_t103")
                        .isSimulated(true)
                        .createdAt(Instant.now())
                        .build()
        );

        return vehicleRepository.saveAll(demo);
    }
}
