package com.example.controller;

import com.example.entity.OrderItem;
import com.example.service.FilteredOrderItemService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/orders/{orderId}/items/filter")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class FilteredOrderItemController {

    private final FilteredOrderItemService filteredOrderItemService;

    public FilteredOrderItemController(FilteredOrderItemService filteredOrderItemService) {
        this.filteredOrderItemService = filteredOrderItemService;
    }

    @GetMapping
    public ResponseEntity<?> filterOrderItems(
            @PathVariable Integer orderId,
            @RequestParam(required = false) String itemName,
            @RequestParam(required = false) Integer minQuantity,
            @RequestParam(required = false) BigDecimal minLineTotal,
            @RequestParam(required = false) BigDecimal maxLineTotal
    ) {
        try {
            List<OrderItem> orderItems = filteredOrderItemService.findFiltered(
                    orderId,
                    itemName,
                    minQuantity,
                    minLineTotal,
                    maxLineTotal
            );

            List<?> response = orderItems.stream()
                    .map(oi -> {
                        Map<String, Object> map = new HashMap<>();
                        map.put("id", oi.getId());
                        map.put("quantity", oi.getQuantity());
                        map.put("priceAtPurchase", oi.getPriceAtPurchase());
                        map.put("name", oi.getItem() != null ? oi.getItem().getName() : "");
                        map.put("imageUrl", oi.getItem() != null ? oi.getItem().getImageUrl() : null);
                        return map;
                    })
                    .toList();

            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
        }
    }
}