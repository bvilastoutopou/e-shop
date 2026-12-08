package com.example.service;

import com.example.dao.OrderDao;
import com.example.entity.Order;
import com.example.enums.Status;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Service
public class FilteredOrderService {

    private final OrderDao orderDao;

    public FilteredOrderService(OrderDao orderDao) {
        this.orderDao = orderDao;
    }

    @Transactional(readOnly = true)
    public List<Order> findFiltered(
            String status,
            String username,
            BigDecimal minTotal,
            BigDecimal maxTotal,
            LocalDate fromDate,
            LocalDate toDate
    ) {
        Status cleanStatus = null;
        if (status != null && !status.isBlank()) {
            cleanStatus = Status.valueOf(status.trim().toUpperCase());
        }

        String cleanUsername = (username == null || username.isBlank()) ? null : username.trim();

        LocalDateTime fromDateTime = (fromDate != null) ? fromDate.atStartOfDay() : null;
        LocalDateTime toDateTime = (toDate != null) ? toDate.atTime(LocalTime.MAX) : null;

        return orderDao.findFiltered(
                cleanStatus,
                cleanUsername,
                minTotal,
                maxTotal,
                fromDateTime,
                toDateTime
        );
    }
}