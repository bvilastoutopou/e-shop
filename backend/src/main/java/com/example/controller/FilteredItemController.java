package com.example.controller;

import com.example.entity.Item;
import com.example.service.FilteredItemService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/items/filter")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class FilteredItemController {

    private final FilteredItemService filteredItemService;

    public FilteredItemController(FilteredItemService filteredItemService) {
        this.filteredItemService = filteredItemService;
    }

    @GetMapping
    public ResponseEntity<?> filterItems(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) Integer minStock,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice
    ) {
        try {
            List<Item> items = filteredItemService.findFiltered(
                    search,
                    category,
                    minStock,
                    minPrice,
                    maxPrice
            );

            List<?> response = items.stream()
                    .map(item -> {
                        Map<String, Object> map = new HashMap<>();
                        map.put("id", item.getId());
                        map.put("name", item.getName());
                        map.put("description", item.getDescription());
                        map.put("price", item.getPrice());
                        map.put("stock", item.getStock());
                        map.put("imageUrl", item.getImageUrl());
                        map.put("categoryName", item.getCategory() != null ? item.getCategory().getName() : null);
                        return map;
                    })
                    .toList();

            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
        }
    }
}