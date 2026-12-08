package com.example.service;

import com.example.dao.OrderDao;
import com.example.entity.Order;
import com.example.enums.Status;
import jakarta.persistence.EntityManager;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OrderInventoryService {

    private final OrderDao orderDao;

    public OrderInventoryService(OrderDao orderDao) {
        this.orderDao = orderDao;
    }

    @Transactional(
            isolation = Isolation.REPEATABLE_READ,
            propagation = Propagation.REQUIRED,
            rollbackFor = Exception.class
    )
    public Order finalizeOrderInDb(Integer orderId, String stripeSessionId) {
        if (orderId == null) {
            throw new IllegalArgumentException("Order ID must not be null");
        }

        Order order = orderDao.findOrderById(orderId);
        if (order == null) {
            throw new IllegalStateException("Order not found: " + orderId);
        }

        if (stripeSessionId != null && !stripeSessionId.isBlank()) {
            order.setStripeSessionId(stripeSessionId);
        }

        if (order.getStatus() != Status.CART) {
            orderDao.getEntityManager().flush();
            return order;
        }

        EntityManager em = orderDao.getEntityManager();
        em.flush();
        orderDao.finalizeOrder(orderId);

        if (em.contains(order)) {
            em.refresh(order);
            return order;
        }

        Order refreshed = orderDao.findOrderById(orderId);
        return refreshed != null ? refreshed : order;
    }

    @Transactional
    public Order getOrderSnapshot(Integer orderId) {
        if (orderId == null) {
            return null;
        }
        return orderDao.findOrderById(orderId);
    }

    @Transactional(
            isolation = Isolation.REPEATABLE_READ,
            propagation = Propagation.REQUIRES_NEW,
            rollbackFor = Exception.class
    )
    public void cancelOrderAfterRefund(Integer orderId) {
        if (orderId == null) {
            return;
        }
        Order order = orderDao.findOrderById(orderId);
        if (order != null && order.getStatus() == Status.CART) {
            order.setStatus(Status.CANCELED);
            orderDao.getEntityManager().flush();
        }
    }
}