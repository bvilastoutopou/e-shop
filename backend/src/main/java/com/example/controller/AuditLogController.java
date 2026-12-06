package com.example.controller;

import com.example.entity.AuditLog;
import com.example.service.AuditLogService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/audit-logs")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class AuditLogController {

    private final AuditLogService auditLogService;

    public AuditLogController(AuditLogService auditLogService) {
        this.auditLogService = auditLogService;
    }

    @GetMapping
    public ResponseEntity<?> getAllAuditLogs() {
        try {
            List<AuditLog> logs = auditLogService.getAll();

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