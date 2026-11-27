package com.example.controller;

import com.example.dto.LoginRequest;
import com.example.entity.User;
import com.example.service.LoginService;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class LoginController {

    private final LoginService loginService;

    public LoginController(LoginService loginService) {
        this.loginService = loginService;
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
}