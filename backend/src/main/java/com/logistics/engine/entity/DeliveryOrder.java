package com.logistics.engine.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Table(name = "delivery_orders")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class DeliveryOrder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String trackingNumber;

    private String customerName;
    private String pickupLocation;
    private String deliveryLocation;

    private Double weight;
    private Double distanceKm;
    private Double baseFare;

    @Enumerated(EnumType.STRING)
    private Priority priority;

    @Enumerated(EnumType.STRING)
    private Status status;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "vehicle_id")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Vehicle vehicle;

    private LocalDateTime expectedDelivery;
    private LocalDateTime actualDelivery;
    private Double finalPayout;

    private LocalDateTime createdAt;

    public enum Priority {
        HIGH, MEDIUM, LOW
    }

    public enum Status {
        PENDING, ASSIGNED, IN_TRANSIT, DELIVERED, CANCELLED
    }
    @PrePersist
protected void onCreate() {
    createdAt = LocalDateTime.now();
}
}