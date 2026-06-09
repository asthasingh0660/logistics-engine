package com.logistics.engine.service;

import com.logistics.engine.entity.DeliveryOrder;
import com.logistics.engine.entity.Vehicle;
import com.logistics.engine.repository.DeliveryOrderRepository;
import com.logistics.engine.repository.VehicleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DispatchService {

    private final DeliveryOrderRepository orderRepository;
    private final VehicleRepository vehicleRepository;

    @Transactional
    public String runDispatch() {
        // Get all PENDING orders sorted by priority (HIGH first)
        List<DeliveryOrder> pendingOrders = orderRepository.findPendingOrdersByPriority();

        if (pendingOrders.isEmpty()) {
            return "No pending orders to dispatch.";
        }

        // Get all AVAILABLE vehicles
        List<Vehicle> availableVehicles = vehicleRepository.findByStatus(Vehicle.Status.AVAILABLE);

        if (availableVehicles.isEmpty()) {
            return "No available vehicles for dispatch.";
        }

        int assignedCount = 0;

        for (DeliveryOrder order : pendingOrders) {
            // Find vehicles that can carry this order's weight
            Vehicle best = availableVehicles.stream()
                .filter(v -> v.getRemainingCapacity() >= order.getWeight())
                .min(Comparator.comparingDouble(Vehicle::getUtilizationRate))
                .orElse(null);

            if (best != null) {
                // Assign order to vehicle
                order.setVehicle(best);
                order.setStatus(DeliveryOrder.Status.ASSIGNED);

                // Update vehicle load
                best.setCurrentLoad(best.getCurrentLoad() + order.getWeight());

                // Save both
                orderRepository.save(order);
                vehicleRepository.save(best);

                assignedCount++;
            }
        }

        return String.format("Dispatch complete. %d/%d orders assigned.",
                assignedCount, pendingOrders.size());
    }
}