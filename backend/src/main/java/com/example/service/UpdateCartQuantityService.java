package com.example.service;

import com.example.dao.OrderItemDao;
import com.example.entity.OrderItem;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UpdateCartQuantityService {

    private final OrderItemDao orderItemDao;

    public UpdateCartQuantityService(OrderItemDao orderItemDao) {
        this.orderItemDao = orderItemDao;
    }

    @Transactional
    public void updateCartQuantity(Integer userId, String name, Integer quantity) {
        if (userId == null) {
            throw new IllegalArgumentException("User id not provided");
        }

        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException("Item name not provided");
        }

        if (quantity == null) {
            throw new IllegalArgumentException("Quantity not provided");
        }

        if (quantity <= 0) {
            throw new IllegalArgumentException("Quantity cannot be less than or equal to 0");
        }

        OrderItem item = orderItemDao.findActiveOrderItemByName(userId, name);

        if (item == null) {
            throw new IllegalArgumentException("Item in cart does not exist");
        }

        if (item.getItem() != null && quantity > item.getItem().getStock()) {
            throw new IllegalArgumentException(
                    "Insufficient stock. Available: " + item.getItem().getStock()
            );
        }

        item.setQuantity(quantity);
    }
}