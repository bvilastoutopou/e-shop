package com.example.controller;

import com.example.entity.Order;
import com.example.service.OrderViewService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/order")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class OrderViewController {

    private final OrderViewService orderViewService;

    public OrderViewController(OrderViewService orderViewService) {
        this.orderViewService = orderViewService;
    }

    @GetMapping("/get/all")
    public ResponseEntity<?> getAllOrders(@RequestParam Integer userId) {
        try {
            List<Order> allOrders = orderViewService.findAllOrders(userId);

            List<?> orders = allOrders.stream()
                    .map(order -> {
                        Map<String, Object> map = new HashMap<>();
                        map.put("id", order.getId());
                        map.put("totalPrice", order.getTotalPrice());
                        map.put("status", order.getStatus());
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