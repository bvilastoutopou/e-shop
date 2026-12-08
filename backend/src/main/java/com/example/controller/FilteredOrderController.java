package com.example.controller;

import com.example.entity.Order;
import com.example.service.FilteredOrderService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/orders/admin/filter")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class FilteredOrderController {

    private final FilteredOrderService filteredOrderService;

    public FilteredOrderController(FilteredOrderService filteredOrderService) {
        this.filteredOrderService = filteredOrderService;
    }

    @GetMapping
    public ResponseEntity<?> filterAdminOrders(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String username,
            @RequestParam(required = false) BigDecimal minTotal,
            @RequestParam(required = false) BigDecimal maxTotal,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate
    ) {
        try {
            List<Order> orders = filteredOrderService.findFiltered(
                    status,
                    username,
                    minTotal,
                    maxTotal,
                    fromDate,
                    toDate
            );

            List<?> response = orders.stream()
                    .map(order -> {
                        Map<String, Object> map = new HashMap<>();
                        map.put("id", order.getId());
                        map.put("totalPrice", order.getTotalPrice());
                        map.put("status", order.getStatus());
                        map.put("createdAt", order.getCreatedAt());
                        map.put("username", order.getUser() != null ? order.getUser().getUsername() : "");
                        return map;
                    })
                    .toList();

            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
        }
    }
}