package com.example.service;

import com.example.dao.UserDao;

import com.example.entity.User;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class AdminUserViewService {
    private final UserDao userDao;

    public AdminUserViewService(UserDao userDao) {
        this.userDao = userDao;
    }

    @Transactional
    public List<User> findAllUsers() {
        return userDao.getAll();
    }

}
