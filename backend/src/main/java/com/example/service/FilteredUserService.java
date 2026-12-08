package com.example.service;

import com.example.dao.UserDao;
import com.example.entity.User;
import com.example.enums.Role;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Service
public class FilteredUserService {

    private final UserDao userDao;

    public FilteredUserService(UserDao userDao) {
        this.userDao = userDao;
    }

    @Transactional(readOnly = true)
    public List<User> findFiltered(
            String username,
            String email,
            String role,
            LocalDate fromDate,
            LocalDate toDate
    ) {
        String cleanUsername = (username == null || username.isBlank()) ? null : username.trim();
        String cleanEmail = (email == null || email.isBlank()) ? null : email.trim();

        Role cleanRole = null;
        if (role != null && !role.isBlank()) {
            cleanRole = Role.valueOf(role.trim().toUpperCase());
        }

        LocalDateTime fromDateTime = (fromDate != null) ? fromDate.atStartOfDay() : null;
        LocalDateTime toDateTime = (toDate != null) ? toDate.atTime(LocalTime.MAX) : null;

        return userDao.findFiltered(
                cleanUsername,
                cleanEmail,
                cleanRole,
                fromDateTime,
                toDateTime
        );
    }
}