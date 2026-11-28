package com.example.controller;

import com.example.dto.AddItemRequest;
import com.example.entity.Item;
import com.example.service.ManageItemService;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/items")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class UpdateItemController {

    private final ManageItemService manageItemService;

    public UpdateItemController(ManageItemService manageItemService) {
        this.manageItemService = manageItemService;
    }

    @PutMapping(value = "/updateItem/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> updateItem(
            @PathVariable Long id,
            @ModelAttribute AddItemRequest request
    ) {
        try {
            Item updated = manageItemService.addItem(request, id, true);
            return ResponseEntity.ok(Map.of(
                    "id", updated.getId(),
                    "name", updated.getName(),
                    "description", updated.getDescription(),
                    "category", updated.getCategory().getName(),
                    "price", updated.getPrice(),
                    "stock", updated.getStock(),
                    "imageUrl", updated.getImageUrl()
            ));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
        }
    }
}