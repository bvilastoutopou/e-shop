package com.example.dao;

import com.example.entity.User;
import com.example.enums.Role;
import org.hibernate.query.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;


@Repository
public class UserDao extends BaseDao<User> {


    public boolean existsByEmail(String email) {
        Long count = getSession()
                .createQuery("SELECT count(u) FROM User u WHERE u.email = :email", Long.class)
                .setParameter("email", email)
                .uniqueResult();
        return count != null && count > 0;
    }

    public boolean existsByUsername(String username) {
        Long count = getSession()
                .createQuery("SELECT count(u) FROM User u WHERE u.username = :username", Long.class)
                .setParameter("username", username)
                .uniqueResult();
        return count != null && count > 0;
    }

    public User findUserByUsername(String username){
        return getSession()
                .createQuery("SELECT u FROM User u WHERE u.username = :username",User.class)
                .setParameter("username",username).
                uniqueResult();
    }

    public User findById(Integer id) {
        if (id == null) {
            return null;
        }
        return getSession()
                .createQuery("SELECT u FROM User u WHERE u.id = :id", User.class)
                .setParameter("id", id)
                .uniqueResult();
    }

    public List<User> getAll(){
        return getSession().createQuery(
        "SELECT u FROM User u",User.class).
                   getResultList();
    }

    public List<User> findFiltered(
            String username,
            String email,
            Role role,
            LocalDateTime fromDateTime,
            LocalDateTime toDateTime
    ) {
        StringBuilder hql = new StringBuilder("SELECT u FROM User u WHERE 1=1");
        Map<String, Object> params = new HashMap<>();

        if (username != null) {
            hql.append(" AND LOWER(u.username) LIKE :username");
            params.put("username", "%" + username.toLowerCase() + "%");
        }

        if (email != null) {
            hql.append(" AND LOWER(u.email) LIKE :email");
            params.put("email", "%" + email.toLowerCase() + "%");
        }

        if (role != null) {
            hql.append(" AND u.role = :role");
            params.put("role", role);
        }

        if (fromDateTime != null) {
            hql.append(" AND u.createdAt >= :fromDateTime");
            params.put("fromDateTime", fromDateTime);
        }

        if (toDateTime != null) {
            hql.append(" AND u.createdAt <= :toDateTime");
            params.put("toDateTime", toDateTime);
        }

        hql.append(" ORDER BY u.id ASC");

        Query<User> query = getSession().createQuery(hql.toString(), User.class);
        for (Map.Entry<String, Object> entry : params.entrySet()) {
            query.setParameter(entry.getKey(), entry.getValue());
        }

        return query.getResultList();
    }
}