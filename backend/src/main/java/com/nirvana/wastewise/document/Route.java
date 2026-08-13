package com.nirvana.wastewise.document;

import com.nirvana.wastewise.enums.RouteStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "routes")
public class Route {

    @Id
    private String id;

    @Indexed(unique = true)
    private String routeCode;

    @Indexed
    private String vehicleId;

    private String driverId;

    @Builder.Default
    private List<RouteStop> stops = new ArrayList<>();

    private double totalDistanceKm;

    private int estimatedDurationMinutes;

    @Builder.Default
    private String optimizationMethod = "OR_TOOLS";

    @Builder.Default
    private boolean isReoptimized = false;

    private String reoptimizationReason;

    private String previousRouteId;

    @Indexed
    @Builder.Default
    private RouteStatus status = RouteStatus.PLANNED;

    @Builder.Default
    private Instant createdAt = Instant.now();

    private Instant startedAt;

    private Instant completedAt;
}
