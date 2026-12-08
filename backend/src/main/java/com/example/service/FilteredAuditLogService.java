package com.example.service;

import com.example.dao.AuditLogDao;
import com.example.entity.AuditLog;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Service
public class FilteredAuditLogService {

    private final AuditLogDao auditLogDao;

    public FilteredAuditLogService(AuditLogDao auditLogDao) {
        this.auditLogDao = auditLogDao;
    }

    @Transactional
    public List<AuditLog> findFiltered(
            String tableName,
            String actionType,
            String description,
            LocalDate fromDate,
            LocalDate toDate
    ) {
        String cleanTable = (tableName == null || tableName.isBlank()) ? null : tableName.trim();
        String cleanAction = (actionType == null || actionType.isBlank()) ? null : actionType.trim();
        String cleanDescription = (description == null || description.isBlank()) ? null : description.trim();

        LocalDateTime fromDateTime = (fromDate != null) ? fromDate.atStartOfDay() : null;
        LocalDateTime toDateTime = (toDate != null) ? toDate.atTime(LocalTime.MAX) : null;

        return auditLogDao.findFiltered(
                cleanTable,
                cleanAction,
                cleanDescription,
                fromDateTime,
                toDateTime
        );
    }
}