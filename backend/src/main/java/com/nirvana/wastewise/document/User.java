package com.nirvana.wastewise.document;

import com.nirvana.wastewise.enums.UserRole;
import com.nirvana.wastewise.enums.UserStatus;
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
@Document(collection = "users")
public class User {

    @Id
    private String id;

    private String name;

    @Indexed(unique = true)
    private String email;

    private String passwordHash;

    private UserRole role;

    private String phone;

    @Builder.Default
    private UserStatus status = UserStatus.ACTIVE;

    private String assignedVehicleId;

    @Builder.Default
    private Instant createdAt = Instant.now();

    private Instant updatedAt;
}
