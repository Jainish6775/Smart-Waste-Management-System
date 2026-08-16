package com.nirvana.wastewise.document;

import com.nirvana.wastewise.enums.VehicleStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.GeoSpatialIndexType;
import org.springframework.data.mongodb.core.index.GeoSpatialIndexed;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "vehicles")
public class Vehicle {

    @Id
    private String id;

    @Indexed(unique = true)
    private String vehicleCode;

    private String registrationNumber;

    private String type;

    @Builder.Default
    private Integer capacity = 5000;

    @Builder.Default
    private Integer currentLoad = 0;

    @GeoSpatialIndexed(type = GeoSpatialIndexType.GEO_2DSPHERE)
    private GeoPoint currentLocation;

    private GeoPoint depotLocation;

    @Indexed
    @Builder.Default
    private VehicleStatus status = VehicleStatus.AVAILABLE;

    private String driverId;

    private String activeRouteId;

    private Instant lastLocationUpdate;

    @Builder.Default
    private Boolean isSimulated = true;

    @Builder.Default
    private Instant createdAt = Instant.now();
}
