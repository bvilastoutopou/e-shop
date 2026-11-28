package com.example.controller;

import com.example.dao.ItemDao;
import com.example.entity.Item;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/items")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class ItemController {

    private final ItemDao itemDao;

    public ItemController(ItemDao itemDao) {
        this.itemDao = itemDao;
    }

    @GetMapping
    public ResponseEntity<?> getAllItems() {
        List<Item> allItems = itemDao.findAll();

        List<?> items = allItems.stream()
                .map(item -> {
                    Map<String, Object> map = new HashMap<>();
                    map.put("id", item.getId());
                    map.put("name", item.getName());
                    map.put("description", item.getDescription());
                    map.put("category", item.getCategory() != null ? item.getCategory().getName() : "Random");
                    map.put("price", item.getPrice());
                    map.put("stock", item.getStock());
                    map.put("imageUrl", item.getImageUrl());
                    return map;
                })
                .toList();

        return ResponseEntity.ok(items);
    }
}