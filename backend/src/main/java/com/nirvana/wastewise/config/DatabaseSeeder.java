package com.nirvana.wastewise.config;

import com.nirvana.wastewise.document.*;
import com.nirvana.wastewise.enums.UserRole;
import com.nirvana.wastewise.enums.UserStatus;
import com.nirvana.wastewise.enums.VehicleStatus;
import org.springframework.boot.CommandLineRunner;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@Component
public class DatabaseSeeder implements CommandLineRunner {

    private final MongoTemplate mongoTemplate;
    private final PasswordEncoder passwordEncoder;

    public DatabaseSeeder(MongoTemplate mongoTemplate, PasswordEncoder passwordEncoder) {
        this.mongoTemplate = mongoTemplate;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        seedDatabaseIfEmpty();
    }

    public synchronized void seedDatabaseIfEmpty() {
        if (mongoTemplate.count(new org.springframework.data.mongodb.core.query.Query(), User.class) == 0) {
            seedUsers();
        }
        if (mongoTemplate.count(new org.springframework.data.mongodb.core.query.Query(), Zone.class) == 0) {
            seedZones();
        }
        if (mongoTemplate.count(new org.springframework.data.mongodb.core.query.Query(), Vehicle.class) == 0) {
            seedVehicles();
        }
        if (mongoTemplate.count(new org.springframework.data.mongodb.core.query.Query(), HotspotPrediction.class) == 0) {
            seedHotspots();
        }
    }

    public synchronized void resetAndSeedAll() {
        mongoTemplate.dropCollection(Incident.class);
        mongoTemplate.dropCollection(HotspotPrediction.class);
        mongoTemplate.dropCollection(Vehicle.class);
        mongoTemplate.dropCollection(Zone.class);
        mongoTemplate.dropCollection(User.class);

        seedUsers();
        seedZones();
        seedVehicles();
        seedHotspots();
    }

    private void seedUsers() {
        String hash = passwordEncoder.encode("password123");

        User citizen = User.builder()
                .name("SIH Citizen User")
                .email("citizen@nirvana.demo")
                .passwordHash(hash)
                .role(UserRole.CITIZEN)
                .phone("+91-9876543210")
                .status(UserStatus.ACTIVE)
                .createdAt(Instant.now())
                .build();

        User admin = User.builder()
                .name("Municipal Command Admin")
                .email("admin@nirvana.demo")
                .passwordHash(hash)
                .role(UserRole.ADMIN)
                .phone("+91-9876543211")
                .status(UserStatus.ACTIVE)
                .createdAt(Instant.now())
                .build();

        User driver = User.builder()
                .name("Fleet Driver T101")
                .email("driver@nirvana.demo")
                .passwordHash(hash)
                .role(UserRole.DRIVER)
                .phone("+91-9876543212")
                .status(UserStatus.ACTIVE)
                .createdAt(Instant.now())
                .build();

        mongoTemplate.insertAll(List.of(citizen, admin, driver));
        System.out.println("✅ Seeded 3 Core Users into MongoDB (citizen, admin, driver)");
    }

    private void seedZones() {
        Zone z1 = Zone.builder()
                .code("W1")
                .name("Market Square Ward 1")
                .center(GeoPoint.of(72.5714, 23.0225))
                .importance(5)
                .status("ACTIVE")
                .build();

        Zone z3 = Zone.builder()
                .code("W3")
                .name("Station Square Ward 3")
                .center(GeoPoint.of(72.5814, 23.0325))
                .importance(4)
                .status("ACTIVE")
                .build();

        Zone z7 = Zone.builder()
                .code("W7")
                .name("Industrial Ward 7")
                .center(GeoPoint.of(72.6014, 23.0525))
                .importance(5)
                .status("ACTIVE")
                .build();

        mongoTemplate.insertAll(List.of(z1, z3, z7));
        System.out.println("✅ Seeded 3 City Zones/Wards into MongoDB (W1, W3, W7)");
    }

    private void seedVehicles() {
        Vehicle v1 = Vehicle.builder()
                .vehicleCode("T101")
                .registrationNumber("GJ-01-NW-1001")
                .type("COMPACTOR_TRUCK")
                .driverId("driver@nirvana.demo")
                .capacity(5000)
                .currentLoad(0)
                .status(VehicleStatus.AVAILABLE)
                .currentLocation(GeoPoint.of(72.5700, 23.0200))
                .depotLocation(GeoPoint.of(72.5700, 23.0200))
                .activeRouteId(null)
                .lastLocationUpdate(Instant.now())
                .isSimulated(true)
                .build();

        Vehicle v2 = Vehicle.builder()
                .vehicleCode("T102")
                .registrationNumber("GJ-01-NW-1002")
                .type("COMPACTOR_TRUCK")
                .driverId("driver2@nirvana.demo")
                .capacity(5000)
                .currentLoad(0)
                .status(VehicleStatus.AVAILABLE)
                .currentLocation(GeoPoint.of(72.5800, 23.0300))
                .depotLocation(GeoPoint.of(72.5700, 23.0200))
                .activeRouteId(null)
                .lastLocationUpdate(Instant.now())
                .isSimulated(true)
                .build();

        Vehicle v3 = Vehicle.builder()
                .vehicleCode("T103")
                .registrationNumber("GJ-01-NW-1003")
                .type("HEAVY_TRUCK")
                .driverId("driver3@nirvana.demo")
                .capacity(8000)
                .currentLoad(0)
                .status(VehicleStatus.AVAILABLE)
                .currentLocation(GeoPoint.of(72.6000, 23.0500))
                .depotLocation(GeoPoint.of(72.5700, 23.0200))
                .activeRouteId(null)
                .lastLocationUpdate(Instant.now())
                .isSimulated(true)
                .build();

        mongoTemplate.insertAll(List.of(v1, v2, v3));
        System.out.println("✅ Seeded 3 Fleet Vehicles into MongoDB (T101, T102, T103)");
    }

    private void seedHotspots() {
        HotspotPrediction h1 = HotspotPrediction.builder()
                .zoneId("W1")
                .location(GeoPoint.of(72.5714, 23.0225))
                .riskScore(91)
                .probability(0.91)
                .forecastWindow("12_HOURS")
                .model("xgboost")
                .modelVersion("v1.2")
                .features(Map.of("populationDensity", "HIGH", "overflowRecurrence", 0.88))
                .isDemo(true)
                .predictionTime(Instant.now())
                .build();

        HotspotPrediction h2 = HotspotPrediction.builder()
                .zoneId("W7")
                .location(GeoPoint.of(72.6014, 23.0525))
                .riskScore(78)
                .probability(0.78)
                .forecastWindow("12_HOURS")
                .model("xgboost")
                .modelVersion("v1.2")
                .features(Map.of("dumpingHistory", "HIGH", "roadsideRisk", 0.75))
                .isDemo(true)
                .predictionTime(Instant.now())
                .build();

        HotspotPrediction h3 = HotspotPrediction.builder()
                .zoneId("W3")
                .location(GeoPoint.of(72.5814, 23.0325))
                .riskScore(64)
                .probability(0.64)
                .forecastWindow("12_HOURS")
                .model("xgboost")
                .modelVersion("v1.2")
                .features(Map.of("stationCrowd", "MEDIUM"))
                .isDemo(true)
                .predictionTime(Instant.now())
                .build();

        mongoTemplate.insertAll(List.of(h1, h2, h3));
        System.out.println("✅ Seeded 3 XGBoost Hotspot Risk Zones into MongoDB (W1, W7, W3)");
    }
}
