package com.example.service;

import com.example.dao.OrderItemDao;


import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ExistsInCartService {

    private final OrderItemDao orderItemDao;

    public ExistsInCartService(OrderItemDao orderItemDao) {
        this.orderItemDao = orderItemDao;
    }

    @Transactional
    public Integer findQuantity(Integer userId,Integer itemId) {


        if (userId == null) {
            throw new IllegalArgumentException("User ID is required");
        }
        if (itemId == null) {
            throw new IllegalArgumentException("Item ID is required");
        }


        return orderItemDao.findQuantityInActiveCart(userId,itemId);
    }


}
