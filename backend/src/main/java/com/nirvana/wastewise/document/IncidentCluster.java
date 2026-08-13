package com.nirvana.wastewise.document;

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
import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "incident_clusters")
public class IncidentCluster {

    @Id
    private String id;

    private String clusterCode;

    @GeoSpatialIndexed(type = GeoSpatialIndexType.GEO_2DSPHERE)
    private GeoPoint location;

    private double radius;

    @Builder.Default
    private List<String> complaintIds = new ArrayList<>();

    @Builder.Default
    private int reportCount = 0;

    private String severity;

    private int priorityScore;

    @Indexed
    @Builder.Default
    private String status = "OPEN";

    private String zoneId;

    @Builder.Default
    private Instant createdAt = Instant.now();

    private Instant updatedAt;
}
