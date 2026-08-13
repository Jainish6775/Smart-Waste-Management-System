package com.nirvana.wastewise.document;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.GeoSpatialIndexType;
import org.springframework.data.mongodb.core.index.GeoSpatialIndexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "vehicle_locations")
@CompoundIndex(name = "vehicle_time_idx", def = "{'vehicleId': 1, 'timestamp': -1}")
public class VehicleLocation {

    @Id
    private String id;

    private String vehicleId;

    @GeoSpatialIndexed(type = GeoSpatialIndexType.GEO_2DSPHERE)
    private GeoPoint location;

    private double speed;

    private double heading;

    @Builder.Default
    private boolean isSimulated = true;

    @Builder.Default
    private Instant timestamp = Instant.now();
}
