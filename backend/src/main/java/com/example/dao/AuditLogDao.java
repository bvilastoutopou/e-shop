package com.example.dao;

import com.example.entity.AuditLog;
import org.hibernate.query.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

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

    public List<AuditLog> findFiltered(
            String tableName,
            String actionType,
            String description,
            LocalDateTime fromDateTime,
            LocalDateTime toDateTime
    ) {
        StringBuilder hql = new StringBuilder("SELECT al FROM AuditLog al WHERE 1=1");
        Map<String, Object> params = new HashMap<>();

        if (tableName != null) {
            hql.append(" AND al.tableName = :tableName");
            params.put("tableName", tableName);
        }

        if (actionType != null) {
            hql.append(" AND al.actionType = :actionType");
            params.put("actionType", actionType);
        }

        if (description != null) {
            hql.append(" AND LOWER(al.description) LIKE :description");
            params.put("description", "%" + description.toLowerCase() + "%");
        }

        if (fromDateTime != null) {
            hql.append(" AND al.createdAt >= :fromDateTime");
            params.put("fromDateTime", fromDateTime);
        }

        if (toDateTime != null) {
            hql.append(" AND al.createdAt <= :toDateTime");
            params.put("toDateTime", toDateTime);
        }

        hql.append(" ORDER BY al.createdAt DESC, al.id DESC");

        Query<AuditLog> query = getSession().createQuery(hql.toString(), AuditLog.class);
        for (Map.Entry<String, Object> entry : params.entrySet()) {
            query.setParameter(entry.getKey(), entry.getValue());
        }

        return query.getResultList();
    }
}