package com.example.service;

import com.example.dao.OrderDao;
import com.example.entity.Order;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class AdminOrderViewService {
    private final OrderDao orderDao;

    public AdminOrderViewService(OrderDao orderDao) {
        this.orderDao = orderDao;
    }

    @Transactional(readOnly = true)
    public List<Order> findAllOrders() {
        return orderDao.getAllOrders();
    }

}
