package com.example.dao;

import com.example.entity.User;
import org.springframework.stereotype.Repository;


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
}