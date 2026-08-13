package com.nirvana.wastewise.document;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * GeoJSON Point for MongoDB geospatial queries.
 * Coordinates MUST be [longitude, latitude] per MongoDB spec.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class GeoPoint {

    private String type = "Point";

    /**
     * [longitude, latitude] — MongoDB requires this order.
     */
    private double[] coordinates;

    public static GeoPoint of(double longitude, double latitude) {
        GeoPoint point = new GeoPoint();
        point.setCoordinates(new double[]{longitude, latitude});
        return point;
    }

    public double getLongitude() {
        return coordinates != null && coordinates.length > 0 ? coordinates[0] : 0;
    }

    public double getLatitude() {
        return coordinates != null && coordinates.length > 1 ? coordinates[1] : 0;
    }
}
