package com.example.controller;

import com.example.dao.ItemDao;
import com.example.entity.Item;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/items")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
@Transactional(readOnly = true)
public class SearchController {

    private final ItemDao itemDao;

    public SearchController(ItemDao itemDao) {
        this.itemDao = itemDao;
    }

    @GetMapping("/search")
    public ResponseEntity<?> getItemsFromSearch(@RequestParam(required = false) String search) {


        List<Item> sourceItems = (search != null && !search.isBlank())
                ? itemDao.findByNameLike(search)
                : itemDao.findAll();

        List<?> items = sourceItems.stream()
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