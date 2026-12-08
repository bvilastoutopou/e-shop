package com.example.controller;

import com.example.entity.Order;
import com.example.service.AdminOrderViewService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/orders/admin")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class AdminOrderViewController {

    private final AdminOrderViewService adminOrderViewService;

    public AdminOrderViewController(AdminOrderViewService adminOrderViewService) {
        this.adminOrderViewService = adminOrderViewService;
    }

    @GetMapping("/all")
    public ResponseEntity<?> getAllOrders() {
        try {
            List<Order> allOrders = adminOrderViewService.findAllOrders();

            List<?> orders = allOrders.stream()
                    .map(order -> {
                        Map<String, Object> map = new HashMap<>();
                        map.put("id", order.getId());
                        map.put("userId", order.getUser().getId());
                        map.put("username", order.getUser().getUsername());
                        map.put("email", order.getUser().getEmail());
                        map.put("status", order.getStatus().name());
                        map.put("totalPrice", order.getTotalPrice());
                        map.put("createdAt", order.getCreatedAt());
                        return map;
                    })
                    .toList();

            return ResponseEntity.ok(orders);
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
        }
    }
}