package com.logistics.engine.service;

import com.logistics.engine.entity.DeliveryOrder;
import com.logistics.engine.repository.DeliveryOrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final DeliveryOrderRepository orderRepository;

    public DeliveryOrder create(DeliveryOrder order) {
        order.setTrackingNumber("TRK-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        order.setStatus(DeliveryOrder.Status.PENDING);
        
        return orderRepository.save(order);
    }

    public List<DeliveryOrder> getAll() {
        return orderRepository.findAll();
    }

    public DeliveryOrder getById(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found"));
    }

    public DeliveryOrder update(Long id, DeliveryOrder updated) {
        DeliveryOrder order = getById(id);
        order.setCustomerName(updated.getCustomerName());
        order.setPickupLocation(updated.getPickupLocation());
        order.setDeliveryLocation(updated.getDeliveryLocation());
        order.setWeight(updated.getWeight());
        order.setDistanceKm(updated.getDistanceKm());
        order.setBaseFare(updated.getBaseFare());
        order.setPriority(updated.getPriority());
        order.setExpectedDelivery(updated.getExpectedDelivery());
        order.setActualDelivery(updated.getActualDelivery()); // ADD THIS
        return orderRepository.save(order);
    }

    public void delete(Long id) {
        orderRepository.deleteById(id);
    }
}