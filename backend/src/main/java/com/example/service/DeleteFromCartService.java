package com.example.service;

import com.example.dao.OrderItemDao;
import com.example.entity.OrderItem;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DeleteFromCartService {

    private final OrderItemDao orderItemDao;

    public DeleteFromCartService(OrderItemDao orderItemDao) {
        this.orderItemDao = orderItemDao;
    }

    @Transactional
    public void removeFromCart(Integer userId, String name) {
        if (userId == null) {
            throw new IllegalArgumentException("User not provided");
        }

        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException("Name not provided");
        }

        OrderItem orderItem = orderItemDao.findActiveOrderItemByName(userId, name);

        if (orderItem == null) {
            throw new IllegalArgumentException("Item not found");
        }

        orderItemDao.delete(orderItem);
    }
}