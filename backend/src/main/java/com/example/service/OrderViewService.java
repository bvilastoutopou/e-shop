package com.example.service;

import com.example.dao.OrderDao;
import com.example.entity.Order;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;


@Service
public class OrderViewService {

    private final OrderDao orderDao;

    public OrderViewService(OrderDao orderDao) {
        this.orderDao = orderDao;
    }

    @Transactional
    public List<Order> findAllOrders(Integer userId) {


        if (userId == null) {
            throw new IllegalArgumentException("User ID is required");
        }

        return orderDao.findOrdersByUserId(userId);
    }
}
