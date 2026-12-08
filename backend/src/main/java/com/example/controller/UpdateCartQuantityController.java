package com.example.controller;

import com.example.service.UpdateCartQuantityService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/cart")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class UpdateCartQuantityController {

    private final UpdateCartQuantityService updateCartQuantityService;

    public UpdateCartQuantityController(UpdateCartQuantityService updateCartQuantityService) {
        this.updateCartQuantityService = updateCartQuantityService;
    }

    @PutMapping("/update/item")
    public ResponseEntity<?> updateItemQuantity(
            @RequestParam Integer userId,
            @RequestParam String name,
            @RequestParam Integer quantity
    ) {
        try {
            updateCartQuantityService.updateCartQuantity(userId, name, quantity);
            return ResponseEntity.ok(Map.of(
                    "updated", true,
                    "name", name,
                    "quantity", quantity
            ));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
        }
    }
}


