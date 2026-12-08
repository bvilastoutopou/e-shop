package com.example.controller;

import com.example.entity.User;
import com.example.service.FilteredUserService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/users/filter")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class FilteredUserController {

    private final FilteredUserService filteredUserService;

    public FilteredUserController(FilteredUserService filteredUserService) {
        this.filteredUserService = filteredUserService;
    }

    @GetMapping
    public ResponseEntity<?> filterUsers(
            @RequestParam(required = false) String username,
            @RequestParam(required = false) String email,
            @RequestParam(required = false) String role,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate
    ) {
        try {
            List<User> users = filteredUserService.findFiltered(
                    username,
                    email,
                    role,
                    fromDate,
                    toDate
            );

            List<?> response = users.stream()
                    .map(user -> {
                        Map<String, Object> map = new HashMap<>();
                        map.put("id", user.getId());
                        map.put("username", user.getUsername());
                        map.put("email", user.getEmail());
                        map.put("role", user.getRole());
                        map.put("createdAt", user.getCreatedAt());
                        return map;
                    })
                    .toList();

            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
        }
    }
}