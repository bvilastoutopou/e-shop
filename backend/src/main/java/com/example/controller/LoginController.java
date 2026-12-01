package com.example.controller;

import com.example.dao.UserDao;
import com.example.dto.LoginRequest;
import com.example.entity.User;
import com.example.service.LoginService;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class LoginController {

    private final LoginService loginService;
    private final UserDao userDao;

    public LoginController(LoginService loginService, UserDao userDao) {
        this.loginService = loginService;
        this.userDao = userDao;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request, HttpSession session) {
        try {
            User loggedIn = loginService.login(request);
            session.setAttribute("userId", loggedIn.getId());
            session.setMaxInactiveInterval(request.getRememberMe() ? 7 * 24 * 60 * 60 : -1);
            return ResponseEntity.status(HttpStatus.OK).body(Map.of(
                    "id", loggedIn.getId(),
                    "username", loggedIn.getUsername(),
                    "email", loggedIn.getEmail(),
                    "role", loggedIn.getRole()
            ));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
        }
    }

    @GetMapping("/me")
    public ResponseEntity<?> me(HttpSession session) {
        Object userIdObj = session.getAttribute("userId");
        if (userIdObj == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Not logged in"));
        }

        Integer userId;
        if (userIdObj instanceof Integer i) {
            userId = i;
        } else if (userIdObj instanceof Number n) {
            userId = n.intValue();
        } else {
            userId = Integer.valueOf(userIdObj.toString());
        }

        User user = userDao.findById(userId);
        if (user == null) {
            session.invalidate();
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Session invalid"));
        }

        return ResponseEntity.ok(Map.of(
                "id", user.getId(),
                "username", user.getUsername(),
                "email", user.getEmail(),
                "role", user.getRole()
        ));
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpSession session) {
        if (session != null) {
            session.invalidate();
        }
        return ResponseEntity.ok(Map.of("loggedOut", true));
    }


}