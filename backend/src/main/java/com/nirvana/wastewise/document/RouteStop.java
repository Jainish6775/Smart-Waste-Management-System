package com.nirvana.wastewise.document;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

/**
 * Embedded document within Route representing a single collection stop.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RouteStop {

    private int sequence;
    private String incidentId;
    private GeoPoint location;
    private String address;
    private int priorityScore;

    @Builder.Default
    private String status = "PENDING";

    private Instant eta;
    private Instant arrivedAt;
    private Instant completedAt;
}
