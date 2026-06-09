package com.logistics.engine.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Table(name = "vehicles")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Vehicle {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String registrationNumber;

    @Enumerated(EnumType.STRING)
    private VehicleType vehicleType;

    private String driverName;

    private Double maxWeightCapacity;

    private Double currentLoad;

    @Enumerated(EnumType.STRING)
    private Status status;

    private LocalDateTime createdAt;

    public enum Status {
        AVAILABLE, ON_DELIVERY, INACTIVE
    }

    public enum VehicleType {
        TWO_WHEELER,   // Bike — up to 20kg
        THREE_WHEELER, // Auto — up to 150kg
        MINI_TRUCK     // Mini truck — up to 500kg
    }

    public double getUtilizationRate() {
        if (maxWeightCapacity == 0) return 100.0;
        return (currentLoad / maxWeightCapacity) * 100.0;
    }

    public double getRemainingCapacity() {
        return maxWeightCapacity - currentLoad;
    }
    @PrePersist
protected void onCreate() {
    createdAt = LocalDateTime.now();
}
}