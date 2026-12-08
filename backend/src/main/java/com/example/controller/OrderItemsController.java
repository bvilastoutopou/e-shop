package com.example.controller;

import com.example.entity.Item;
import com.example.entity.Order;
import com.example.service.OrderItemsService;
import com.stripe.exception.StripeException;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class OrderItemsController {

    private final OrderItemsService orderItemsService;

    public OrderItemsController(OrderItemsService orderItemsService) {
        this.orderItemsService = orderItemsService;
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getUserPastOrders(@PathVariable Integer userId) {
        try {
            List<?> orders = orderItemsService.findPastOrdersByUser(userId).stream()
                    .map(order -> {
                        Map<String, Object> map = new HashMap<>();
                        map.put("orderId", order.getId());
                        map.put("status", order.getStatus().name());
                        map.put("totalPrice", order.getTotalPrice());
                        map.put("createdAt", order.getCreatedAt());
                        map.put("stripeSessionId", order.getStripeSessionId());
                        return map;
                    })
                    .toList();

            return ResponseEntity.ok(orders);
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
        }
    }

    @GetMapping("/{orderId}")
    public ResponseEntity<?> getOrderDetails(@PathVariable Integer orderId) {
        try {
            OrderItemsService.OrderDetailsPayload payload = orderItemsService.getOrderDetails(orderId);
            Order order = payload.order();

            List<?> items = payload.items().stream()
                    .map(orderItem -> {
                        Item item = orderItem.getItem();
                        Map<String, Object> map = new HashMap<>();
                        map.put("orderItemId", orderItem.getId());
                        map.put("itemId", item.getId());
                        map.put("name", item.getName());
                        map.put("price", orderItem.getPriceAtPurchase());
                        map.put("priceAtPurchase", orderItem.getPriceAtPurchase());
                        map.put("quantity", orderItem.getQuantity());
                        map.put("stock", item.getStock());
                        map.put("imageUrl", item.getImageUrl());
                        return map;
                    })
                    .toList();

            Map<String, Object> response = new HashMap<>();
            response.put("orderId", order.getId());
            response.put("status", order.getStatus().name());
            response.put("totalPrice", order.getTotalPrice());
            response.put("createdAt", order.getCreatedAt());
            response.put("stripeSessionId", order.getStripeSessionId());
            response.put("items", items);
            response.put("contactInfo", payload.contactInfo());

            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException | IllegalStateException ex) {
            return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
        } catch (StripeException ex) {
            return ResponseEntity.internalServerError()
                    .body(Map.of("error", "Failed to load Stripe checkout details: " + ex.getMessage()));
        }
    }
}