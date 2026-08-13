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
@Document(collection = "system_settings")
public class SystemSetting {

    @Id
    private String id;

    @Indexed(unique = true)
    private String key;

    private Object value;

    private String category;

    private String description;

    private String updatedBy;

    @Builder.Default
    private Instant updatedAt = Instant.now();
}
