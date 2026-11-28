package com.example.controller;

import com.example.dto.AddItemRequest;
import com.example.entity.Item;
import com.example.service.ManageItemService;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/items")
@CrossOrigin(origins = "http://localhost:5173",allowCredentials = "true")
public class AddItemController {

    private final ManageItemService manageItemService;

    public AddItemController(ManageItemService manageItemService) {
        this.manageItemService = manageItemService;
    }

    @PostMapping(value = "/addItem", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> addItem(@ModelAttribute AddItemRequest request) {
        try {
            Item created = manageItemService.addItem(request,null,false);
            return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                    "id", created.getId(),
                    "name", created.getName(),
                    "description", created.getDescription(),
                    "category", created.getCategory().getName(),
                    "price", created.getPrice(),
                    "stock", created.getStock(),
                    "imageUrl",created.getImageUrl()
            ));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
        }
    }
}