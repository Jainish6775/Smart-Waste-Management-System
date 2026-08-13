package com.nirvana.wastewise.document;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.GeoSpatialIndexType;
import org.springframework.data.mongodb.core.index.GeoSpatialIndexed;
import org.springframework.data.mongodb.core.index.IndexDirection;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "hotspot_predictions")
public class HotspotPrediction {

    @Id
    private String id;

    @Indexed
    private String zoneId;

    @GeoSpatialIndexed(type = GeoSpatialIndexType.GEO_2DSPHERE)
    private GeoPoint location;

    private int riskScore;

    private double probability;

    private String forecastWindow;

    @Builder.Default
    private String model = "xgboost";

    private String modelVersion;

    private Map<String, Object> features;

    @Builder.Default
    private boolean isDemo = true;

    @Indexed(direction = IndexDirection.DESCENDING)
    @Builder.Default
    private Instant predictionTime = Instant.now();

    private Instant expiresAt;
}
