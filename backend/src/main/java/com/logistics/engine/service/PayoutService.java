package com.logistics.engine.service;

import com.logistics.engine.entity.DeliveryOrder;
import com.logistics.engine.repository.DeliveryOrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;

@Service
@RequiredArgsConstructor
public class PayoutService {

    private final DeliveryOrderRepository orderRepository;

    @Transactional
    public DeliveryOrder calculatePayout(Long orderId) {
        DeliveryOrder order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found: " + orderId));

        if (order.getStatus() == DeliveryOrder.Status.DELIVERED) {
            throw new RuntimeException("Payout already calculated for this order");
        }

        // Step 1: Weight Multiplier
        double weightMultiplier;
        if (order.getWeight() > 100) {
            weightMultiplier = 2.0;
        } else if (order.getWeight() > 50) {
            weightMultiplier = 1.5;
        } else {
            weightMultiplier = 1.0;
        }

        // Step 2: Distance cost
        double distanceCost = order.getDistanceKm() * weightMultiplier;

        // Step 3: Base + distance fare
        double baseAndDistance = order.getBaseFare() + distanceCost;

        // Step 4: SLA Penalty
        double penalty = 0.0;
        if (order.getActualDelivery() != null && order.getExpectedDelivery() != null) {
            long minutesLate = Duration.between(
                order.getExpectedDelivery(),
                order.getActualDelivery()
            ).toMinutes();

            if (minutesLate > 0) {
                long thirtyMinBlocks = minutesLate / 30;
                double penaltyRate = thirtyMinBlocks * 0.10;
                // Cap at 50%
                penaltyRate = Math.min(penaltyRate, 0.50);
                penalty = baseAndDistance * penaltyRate;
            }
        }

        // Step 5: Final payout
        double finalPayout = baseAndDistance - penalty;

        order.setFinalPayout(finalPayout);
        order.setStatus(DeliveryOrder.Status.DELIVERED);
        return orderRepository.save(order);
    }
}