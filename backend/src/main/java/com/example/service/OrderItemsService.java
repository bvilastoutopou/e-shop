package com.example.service;

import com.example.dao.OrderDao;
import com.example.dao.OrderItemDao;
import com.example.entity.Order;
import com.example.entity.OrderItem;
import com.example.enums.Status;
import com.stripe.exception.StripeException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class OrderItemsService {

    public record OrderDetailsPayload(
            Order order,
            List<OrderItem> items,
            OrderFinalizationService.CheckoutContactInfo contactInfo
    ) {}

    private final OrderDao orderDao;
    private final OrderItemDao orderItemDao;
    private final OrderFinalizationService orderFinalizationService;

    public OrderItemsService(
            OrderDao orderDao,
            OrderItemDao orderItemDao,
            OrderFinalizationService orderFinalizationService
    ) {
        this.orderDao = orderDao;
        this.orderItemDao = orderItemDao;
        this.orderFinalizationService = orderFinalizationService;
    }

    @Transactional(readOnly = true)
    public List<Order> findPastOrdersByUser(Integer userId) {
        if (userId == null) {
            throw new IllegalArgumentException("User ID is required");
        }
        return orderDao.findOrdersByUserId(userId);
    }

    @Transactional(readOnly = true)
    public OrderDetailsPayload getOrderDetails(Integer orderId) throws StripeException {
        if (orderId == null) {
            throw new IllegalArgumentException("Order ID is required");
        }

        Order order = orderDao.findOrderById(orderId);
        if (order == null) {
            throw new IllegalArgumentException("Order not found: " + orderId);
        }
        if (order.getStatus() == Status.CART) {
            throw new IllegalStateException("Order is still an active cart: " + orderId);
        }

        List<OrderItem> items = orderItemDao.findItemsByOrderId(orderId);

        OrderFinalizationService.CheckoutContactInfo contactInfo = null;
        String sessionId = order.getStripeSessionId();
        if (sessionId != null && !sessionId.isBlank()) {
            contactInfo = orderFinalizationService.getCheckoutInfoFromSession(sessionId);
        }

        return new OrderDetailsPayload(order, items, contactInfo);
    }
}