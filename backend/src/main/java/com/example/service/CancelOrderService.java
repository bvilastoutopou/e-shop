package com.example.service;

import com.example.dao.OrderDao;


import com.example.entity.Order;

import com.example.entity.User;

import com.stripe.Stripe;
import com.stripe.exception.StripeException;
import com.stripe.model.Refund;
import com.stripe.model.checkout.Session;
import com.stripe.param.RefundCreateParams;
import jakarta.annotation.PostConstruct;
import jakarta.persistence.EntityManager;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;


@Service
public class CancelOrderService {

    @Value("${stripe.secret-key}")
    private String secretKey;

    private final OrderDao orderDao;


    public CancelOrderService(OrderDao orderDao) {
        this.orderDao = orderDao;
    }

    @PostConstruct
    public void init() {
        Stripe.apiKey = secretKey;
    }

    @Transactional
    public Order cancelOrder(Integer orderId, Integer actorUserId) {
        if (orderId == null) {
            throw new IllegalArgumentException("Order ID is required");
        }
        if (actorUserId == null) {
            throw new IllegalArgumentException("User ID is required");
        }

        Order order = orderDao.findOrderById(orderId);

        if(order==null){
            throw new IllegalArgumentException("Order not found");
        }


        EntityManager em = orderDao.getEntityManager();

        User actor = em.find(User.class, actorUserId);
        if (actor == null) {
            throw new IllegalArgumentException("User not found: " + actorUserId);
        }

        em.flush();
        orderDao.cancelOrder(orderId,actorUserId);
        em.refresh(order);


        if (order.getStripeSessionId() != null && !order.getStripeSessionId().isBlank()) {
            issueStripeRefund(order.getStripeSessionId());
        }
        return order;
    }

    private void issueStripeRefund(String stripeSessionId) {
        try {
            Session session = Session.retrieve(stripeSessionId);
            String paymentIntentId = session.getPaymentIntent();
            if (paymentIntentId != null && !paymentIntentId.isBlank()) {
                Refund.create(
                        RefundCreateParams.builder()
                                .setPaymentIntent(paymentIntentId)
                                .setReason(RefundCreateParams.Reason.REQUESTED_BY_CUSTOMER)
                                .build()
                );
            }
        } catch (StripeException ex) {
            throw new IllegalStateException("Failed to issue Stripe refund: " + ex.getMessage(), ex);
        }
    }
}