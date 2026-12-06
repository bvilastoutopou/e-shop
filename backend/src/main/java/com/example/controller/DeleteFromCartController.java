package com.example.controller;

import com.example.service.DeleteFromCartService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/cart")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class DeleteFromCartController {

    private final DeleteFromCartService deleteFromCartService;

    public DeleteFromCartController(DeleteFromCartService deleteFromCartService) {
        this.deleteFromCartService = deleteFromCartService;
    }

    @DeleteMapping("/delete/item")
    public ResponseEntity<?> deleteItem(
            @RequestParam Integer userId,
            @RequestParam String name
    ) {
        try {
            deleteFromCartService.removeFromCart(userId, name);
            return ResponseEntity.ok(Map.of("deleted", true, "name", name));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
        }
    }
}