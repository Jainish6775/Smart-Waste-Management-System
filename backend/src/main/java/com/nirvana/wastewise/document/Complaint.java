package com.nirvana.wastewise.document;

import com.nirvana.wastewise.enums.ComplaintStatus;
import com.nirvana.wastewise.enums.PriorityLevel;
import com.nirvana.wastewise.enums.WasteCategory;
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

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "complaints")
public class Complaint {

    @Id
    private String id;

    @Indexed(unique = true)
    private String incidentId;

    @Indexed
    private String userId;

    private String description;

    private WasteCategory wasteCategory;

    @GeoSpatialIndexed(type = GeoSpatialIndexType.GEO_2DSPHERE)
    private GeoPoint location;

    private String address;

    private String imageUrl;

    private AiAnalysis aiAnalysis;

    @Indexed(direction = IndexDirection.DESCENDING)
    private int priorityScore;

    private PriorityLevel priorityLevel;

    private PriorityBreakdown priorityBreakdown;

    private String clusterId;

    private String assignedVehicleId;

    private String assignedRouteId;

    @Indexed
    @Builder.Default
    private ComplaintStatus status = ComplaintStatus.REPORTED;

    private String zoneId;

    @Builder.Default
    private Instant createdAt = Instant.now();

    private Instant updatedAt;

    private Instant resolvedAt;
}
