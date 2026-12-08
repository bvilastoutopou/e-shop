package com.example.service;

import com.example.dao.OrderItemDao;
import com.example.entity.OrderItem;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class FilteredOrderItemService {

    private final OrderItemDao orderItemDao;

    public FilteredOrderItemService(OrderItemDao orderItemDao) {
        this.orderItemDao = orderItemDao;
    }

    @Transactional(readOnly = true)
    public List<OrderItem> findFiltered(
            Integer orderId,
            String itemName,
            Integer minQuantity,
            BigDecimal minLineTotal,
            BigDecimal maxLineTotal
    ) {
        if (orderId == null) {
            throw new IllegalArgumentException("Order ID is required");
        }

        String cleanName = (itemName == null || itemName.isBlank()) ? null : itemName.trim();

        return orderItemDao.findFilteredByOrderId(
                orderId,
                cleanName,
                minQuantity,
                minLineTotal,
                maxLineTotal
        );
    }
}