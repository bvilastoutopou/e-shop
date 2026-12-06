package com.example.service;

import com.example.entity.Order;
import com.example.enums.Status;
import com.stripe.Stripe;
import com.stripe.exception.StripeException;
import com.stripe.model.Refund;
import com.stripe.model.checkout.Session;
import com.stripe.param.RefundCreateParams;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class OrderFinalizationService {

    public record FinalizeResult(
            Integer orderId,
            String status,
            boolean refunded,
            String message
    ) {}

    @Value("${stripe.secret-key}")
    private String secretKey;

    private final OrderInventoryService orderInventoryService;

    public OrderFinalizationService(OrderInventoryService orderInventoryService) {
        this.orderInventoryService = orderInventoryService;
    }

    @PostConstruct
    public void init() {
        Stripe.apiKey = secretKey;
    }

    public FinalizeResult finalizeFromCheckoutSession(String sessionId) throws StripeException {
        if (sessionId == null || sessionId.isBlank()) {
            throw new IllegalArgumentException("Missing session_id");
        }

        Session session = Session.retrieve(sessionId);
        if (!"paid".equalsIgnoreCase(session.getPaymentStatus())) {
            throw new IllegalStateException("Payment not completed");
        }

        String orderIdRaw = session.getMetadata() != null ? session.getMetadata().get("order_id") : null;
        if (orderIdRaw == null || orderIdRaw.isBlank()) {
            throw new IllegalStateException("Missing order_id in session metadata");
        }

        Integer orderId = Integer.valueOf(orderIdRaw);

        try {
            Order order = orderInventoryService.finalizeOrderInDb(orderId);
            return new FinalizeResult(
                    order.getId(),
                    order.getStatus().name(),
                    false,
                    order.getStatus() == Status.PENDING
                            ? "Order finalized successfully."
                            : "Order already processed with status: " + order.getStatus()
            );
        } catch (Exception ex) {
            Order current = orderInventoryService.getOrderSnapshot(orderId);
            if (current != null && current.getStatus() == Status.PENDING) {
                return new FinalizeResult(
                        orderId,
                        Status.PENDING.name(),
                        false,
                        "Order finalized successfully."
                );
            }

            if (current != null && current.getStatus() == Status.CANCELED) {
                return new FinalizeResult(
                        orderId,
                        Status.CANCELED.name(),
                        false,
                        "Order was already canceled."
                );
            }

            boolean refunded = false;
            String refundNote = "";
            try {
                refunded = refundIfPossible(session.getPaymentIntent());
            } catch (StripeException refundEx) {
                refundNote = " (Refund needs manual review: " + refundEx.getMessage() + ")";
            }

            orderInventoryService.cancelOrderAfterRefund(orderId);

            return new FinalizeResult(
                    orderId,
                    Status.CANCELED.name(),
                    refunded,
                    (refunded
                            ? "Stock ran out during checkout; your payment has been refunded."
                            : "Stock ran out during checkout; order was canceled.") + refundNote
            );
        }
    }

    private boolean refundIfPossible(String paymentIntentId) throws StripeException {
        if (paymentIntentId == null || paymentIntentId.isBlank()) {
            return false;
        }

        Refund.create(
                RefundCreateParams.builder()
                        .setPaymentIntent(paymentIntentId)
                        .setReason(RefundCreateParams.Reason.REQUESTED_BY_CUSTOMER)
                        .build()
        );
        return true;
    }
}