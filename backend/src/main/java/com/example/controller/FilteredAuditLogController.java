package com.example.controller;

import com.example.entity.AuditLog;
import com.example.service.FilteredAuditLogService;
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
@RequestMapping("/api/audit-logs/filter")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class FilteredAuditLogController {

    private final FilteredAuditLogService filteredAuditLogService;

    public FilteredAuditLogController(FilteredAuditLogService filteredAuditLogService) {
        this.filteredAuditLogService = filteredAuditLogService;
    }

    @GetMapping
    public ResponseEntity<?> filterAuditLogs(
            @RequestParam(required = false) String tableName,
            @RequestParam(required = false) String actionType,
            @RequestParam(required = false) String description,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate
    ) {
        try {
            List<AuditLog> logs = filteredAuditLogService.findFiltered(
                    tableName,
                    actionType,
                    description,
                    fromDate,
                    toDate
            );

            List<?> response = logs.stream()
                    .map(log -> {
                        Map<String, Object> map = new HashMap<>();
                        map.put("id", log.getId());
                        map.put("tableName", log.getTableName());
                        map.put("actionType", log.getActionType());
                        map.put("description", log.getDescription());
                        map.put("createdAt", log.getCreatedAt());
                        return map;
                    })
                    .toList();

            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
        }
    }
}