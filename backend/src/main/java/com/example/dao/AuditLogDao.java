package com.example.dao;

import com.example.entity.AuditLog;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public class AuditLogDao extends BaseDao<AuditLog> {

    public List<AuditLog> findAll() {
        return getSession()
                .createQuery(
                        "SELECT al FROM AuditLog al ORDER BY al.createdAt DESC, al.id DESC",
                        AuditLog.class
                )
                .getResultList();
    }
}