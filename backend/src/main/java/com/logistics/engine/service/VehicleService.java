package com.logistics.engine.service;

import com.logistics.engine.entity.Vehicle;
import com.logistics.engine.repository.VehicleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class VehicleService {

    private final VehicleRepository vehicleRepository;

    public Vehicle create(Vehicle vehicle) {
        vehicle.setCurrentLoad(0.0);
        vehicle.setStatus(Vehicle.Status.AVAILABLE);
      
        return vehicleRepository.save(vehicle);
    }

    public List<Vehicle> getAll() {
        return vehicleRepository.findAll();
    }

    public Vehicle getById(Long id) {
        return vehicleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Vehicle not found"));
    }

    public Vehicle update(Long id, Vehicle updated) {
        Vehicle vehicle = getById(id);
        vehicle.setDriverName(updated.getDriverName());
        vehicle.setMaxWeightCapacity(updated.getMaxWeightCapacity());
        vehicle.setStatus(updated.getStatus());
        return vehicleRepository.save(vehicle);
    }

    public void delete(Long id) {
        vehicleRepository.deleteById(id);
    }
}