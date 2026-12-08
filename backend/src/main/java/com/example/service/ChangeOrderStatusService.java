package com.example.service;

import com.example.dao.OrderDao;
import com.example.entity.Order;
import com.example.enums.Status;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ChangeOrderStatusService {

    private final OrderDao orderDao;

    public ChangeOrderStatusService(OrderDao orderDao) {
        this.orderDao = orderDao;
    }

    @Transactional
    public Order changeOrderStatus(Integer orderId) {
        if (orderId == null) {
            throw new IllegalArgumentException("Order ID is required");
        }

        Order order = orderDao.findOrderById(orderId);
        if (order == null) {
            throw new IllegalArgumentException("Order not found: " + orderId);
        }

        

        if (order.getStatus() == Status.COMPLETED || order.getStatus() == Status.CANCELED) {
            throw new IllegalStateException("Cannot change status of a " + order.getStatus().name().toLowerCase() + " order");
        }

        if (order.getStatus() == Status.PENDING) {
            order.setStatus(Status.ACCEPTED);
        }else if(order.getStatus() == Status.ACCEPTED){
            order.setStatus(Status.SHIPPED);
        }else if(order.getStatus() == Status.SHIPPED){
            order.setStatus(Status.COMPLETED);
        }




        return order;
    }
}