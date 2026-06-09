package com.logistics.engine.repository;

import com.logistics.engine.entity.DeliveryOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface DeliveryOrderRepository extends JpaRepository<DeliveryOrder, Long> {

    List<DeliveryOrder> findByStatus(DeliveryOrder.Status status);

    @Query("SELECT o FROM DeliveryOrder o WHERE o.status = 'PENDING' " +
           "ORDER BY CASE o.priority " +
           "WHEN 'HIGH' THEN 1 WHEN 'MEDIUM' THEN 2 WHEN 'LOW' THEN 3 END")
    List<DeliveryOrder> findPendingOrdersByPriority();
}