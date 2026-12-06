package com.example.controller;

import com.example.entity.Item;
import com.example.entity.OrderItem;
import com.example.service.CartViewService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/cart")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class CartViewController {

    private final CartViewService cartViewService;

    public CartViewController(CartViewService cartViewService) {
        this.cartViewService = cartViewService;
    }

    @GetMapping("/get/all/item")
    public ResponseEntity<?> getAllCartItems(
            @RequestParam Integer userId) {
        try {
            List<OrderItem> allItems = cartViewService.findAllItems(userId);

            List<?> items = allItems.stream()
                    .map(orderItem -> {
                        Item item = orderItem.getItem();
                        Map<String, Object> map = new HashMap<>();
                        map.put("orderItemId", orderItem.getId());
                        map.put("name", item.getName());
                        map.put("priceAtPurchase", orderItem.getPriceAtPurchase());
                        map.put("quantity", orderItem.getQuantity());
                        map.put("stock", item.getStock());
                        map.put("imageUrl", item.getImageUrl());
                        return map;
                    })
                    .toList();

            return ResponseEntity.ok(items);

        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
        }
    }
}