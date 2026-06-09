package com.logistics.engine.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "users")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    @Column(unique = true, nullable = false)
    private String email;

    private String password;

    @Enumerated(EnumType.STRING)
    private Role role;

    private String oauthProvider;
    private String oauthId;

    private LocalDateTime createdAt;

    public enum Role {
        ADMIN, USER
    }
    @PrePersist
protected void onCreate() {
    createdAt = LocalDateTime.now();
}
}
