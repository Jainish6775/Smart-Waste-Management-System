package com.nirvana.wastewise.document;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "zones")
public class Zone {

    @Id
    private String id;

    private String name;

    @Indexed(unique = true)
    private String code;

    private GeoPoint center;

    private int importance;

    @Builder.Default
    private String status = "ACTIVE";

    @Builder.Default
    private Instant createdAt = Instant.now();
}
