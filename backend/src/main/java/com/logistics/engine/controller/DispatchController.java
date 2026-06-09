package com.logistics.engine.controller;

import com.logistics.engine.entity.DeliveryOrder;
import com.logistics.engine.service.DispatchService;
import com.logistics.engine.service.PayoutService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/dispatch")
@RequiredArgsConstructor
public class DispatchController {

    private final DispatchService dispatchService;
    private final PayoutService payoutService;

    @PostMapping("/run")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, String>> runDispatch() {
        String result = dispatchService.runDispatch();
        return ResponseEntity.ok(Map.of("message", result));
    }

    @PostMapping("/payout/{orderId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<DeliveryOrder> calculatePayout(@PathVariable Long orderId) {
        return ResponseEntity.ok(payoutService.calculatePayout(orderId));
    }
}