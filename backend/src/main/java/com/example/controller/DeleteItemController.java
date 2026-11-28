package com.example.controller;

import com.example.service.DeleteItemService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/items")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class DeleteItemController {

    private final DeleteItemService deleteItemService;

    public DeleteItemController(DeleteItemService deleteItemService) {
        this.deleteItemService = deleteItemService;
    }

    @DeleteMapping(value = "/deleteItem/{id}")
    public ResponseEntity<?> deleteItem(
            @PathVariable Long id
    ) {
        try {
            deleteItemService.deleteItem(id);
            return ResponseEntity.ok(Map.of("deleted", true, "id", id));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
        }
    }
}