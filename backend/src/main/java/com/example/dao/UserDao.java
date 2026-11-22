package com.example.dao;

import com.example.entity.User;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.hibernate.Session;
import org.springframework.stereotype.Repository;

@Repository
public class UserDao {

    @PersistenceContext
    private EntityManager entityManager;

    private Session getSession() {
        return entityManager.unwrap(Session.class);
    }

    public void save(User user) {
        getSession().persist(user);
    }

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
}