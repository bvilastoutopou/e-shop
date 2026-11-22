package com.example.service;

import com.example.dao.UserDao;
import com.example.dto.LoginRequest;
import com.example.entity.User;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class LoginService {

    private final UserDao userDao;
    private final PasswordEncoder passwordEncoder;

    public LoginService(UserDao userDao) {
        this.userDao = userDao;
        this.passwordEncoder = new BCryptPasswordEncoder();
    }

    @Transactional
    public User login(LoginRequest request){
        if (request == null) {
            throw new IllegalArgumentException("Login data is required");
        }

        String username = request.getUsername() == null ? "" : request.getUsername().trim();

        String password = request.getPassword();


        if (username.isEmpty()) {
            throw new IllegalArgumentException("Username is required");
        }

        if (password == null || password.isEmpty()) {
            throw new IllegalArgumentException("Password is required");
        }

        User user = userDao.findUserByUsername(username);

        if (user == null) {
            throw new IllegalArgumentException("User does not exist");
        }

        if(!passwordEncoder.matches(password,user.getPasswordHash())){
            throw new IllegalArgumentException("The password is incorrect");
        }

        return user;
    }
}
