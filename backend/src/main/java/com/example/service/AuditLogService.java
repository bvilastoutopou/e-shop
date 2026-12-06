package com.example.service;

import com.example.dao.AuditLogDao;
import com.example.entity.AuditLog;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AuditLogService {

    private final AuditLogDao auditLogDao;

    public AuditLogService(AuditLogDao auditLogDao) {
        this.auditLogDao = auditLogDao;
    }

    @Transactional
    public List<AuditLog> getAll(){
        return auditLogDao.findAll();
    }
}
