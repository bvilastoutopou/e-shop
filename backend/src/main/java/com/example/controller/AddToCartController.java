package com.example.controller;
import com.example.dto.AddToCartRequest;
import com.example.service.AddToCartService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/cart")
@CrossOrigin(origins = "http://localhost:5173",allowCredentials = "true")
public class AddToCartController {
    private final AddToCartService addToCartService;

    public AddToCartController(AddToCartService addToCartService){
        this.addToCartService = addToCartService;
    }

    @PostMapping("/add/item")
    public ResponseEntity<?> addToCart(@RequestBody AddToCartRequest request){
        try {
            addToCartService.addToCart(request);
            return ResponseEntity.ok(Map.of("added", true));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
        }
    }
}
