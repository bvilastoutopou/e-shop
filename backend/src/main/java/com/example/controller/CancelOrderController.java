package com.example.controller;

import com.example.entity.Order;
import com.example.service.CancelOrderService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class CancelOrderController {

    private final CancelOrderService cancelOrderService;

    public CancelOrderController(CancelOrderService cancelOrderService) {
        this.cancelOrderService = cancelOrderService;
    }

    @PostMapping("/{orderId}/cancel")
    public ResponseEntity<?> cancelOrder(
            @PathVariable Integer orderId,
            @RequestParam Integer userId) {
        try {
            Order canceledOrder = cancelOrderService.cancelOrder(orderId, userId);

            Map<String, Object> response = new HashMap<>();
            response.put("orderId", canceledOrder.getId());
            response.put("status", canceledOrder.getStatus().name());
            response.put("totalPrice", canceledOrder.getTotalPrice());

            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
        } catch (IllegalStateException ex) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error", ex.getMessage()));
        }
    }
}