package com.example.service;

import com.example.dao.OrderItemDao;
import com.example.entity.OrderItem;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;


@Service
public class CartViewService {

    private final OrderItemDao orderItemDao;

    public CartViewService(OrderItemDao orderItemDao) {
        this.orderItemDao = orderItemDao;
    }

    @Transactional
    public List<OrderItem> findAllItems(Integer userId) {


        if (userId == null) {
            throw new IllegalArgumentException("User ID is required");
        }

        return orderItemDao.findItemsInActiveCart(userId);
    }
}
