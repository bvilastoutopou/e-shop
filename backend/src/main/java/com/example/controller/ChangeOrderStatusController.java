package com.example.controller;

import com.example.service.ChangeOrderStatusService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/orders/admin")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class ChangeOrderStatusController {

    private final ChangeOrderStatusService changeOrderStatusService;

    public ChangeOrderStatusController(ChangeOrderStatusService changeOrderStatusService) {
        this.changeOrderStatusService = changeOrderStatusService;
    }

    @PostMapping("/{orderId}/status")
    public ResponseEntity<?> changeOrderStatus(@PathVariable Integer orderId) {
        try {
            changeOrderStatusService.changeOrderStatus(orderId);
            return ResponseEntity.ok().build();
        } catch (IllegalArgumentException | IllegalStateException ex) {
            return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
        }
    }
}