package com.example.service;

import com.example.dao.OrderDao;
import com.example.dto.AddToCartRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AddToCartService {

    private final OrderDao orderDao;

    public AddToCartService(OrderDao orderDao) {
        this.orderDao = orderDao;
    }

    @Transactional
    public void addToCart(AddToCartRequest request) {
        if (request == null) {
            throw new IllegalArgumentException("Add to cart request is required");
        }

        Integer userId = request.getUserId();
        Integer itemId = request.getItemId();
        Integer quantity = request.getQuantity() == null ? 1 : request.getQuantity();

        if (userId == null) {
            throw new IllegalArgumentException("User ID is required");
        }
        if (itemId == null) {
            throw new IllegalArgumentException("Item ID is required");
        }
        if (quantity <= 0) {
            throw new IllegalArgumentException("Quantity must be greater than 0");
        }

        orderDao.addToCart(userId, itemId, quantity);
    }
}