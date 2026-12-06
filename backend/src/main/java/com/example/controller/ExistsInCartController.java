package com.example.controller;

import com.example.service.ExistsInCartService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/cart")
@CrossOrigin(origins = "http://localhost:5173",allowCredentials = "true")
public class ExistsInCartController {
    private final ExistsInCartService existsInCartService;

    public ExistsInCartController(ExistsInCartService existsInCartService){
        this.existsInCartService = existsInCartService;
    }

    @GetMapping("/exists/item")
    public ResponseEntity<?> existsInCart(
            @RequestParam Integer userId,
            @RequestParam Integer itemId) {
        try {


            Integer quantity = existsInCartService.findQuantity(userId,itemId);
            if(quantity==null)quantity = 0;
            return ResponseEntity.ok(Map.of("quantity", quantity));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
        }
    }
}
