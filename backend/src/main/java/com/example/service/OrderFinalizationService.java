package com.example.service;

import com.example.entity.Order;
import com.example.enums.Status;
import com.stripe.Stripe;
import com.stripe.exception.StripeException;
import com.stripe.model.Address;
import com.stripe.model.Refund;
import com.stripe.model.checkout.Session;
import com.stripe.param.RefundCreateParams;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class OrderFinalizationService {

    public record AddressInfo(
            String name,
            String phone,
            String line1,
            String line2,
            String city,
            String state,
            String postalCode,
            String country
    ) {}

    public record CheckoutContactInfo(
            String sessionId,
            String customerId,
            String customerEmail,
            AddressInfo billing,
            AddressInfo shipping
    ) {}

    public record FinalizeResult(
            Integer orderId,
            String status,
            boolean refunded,
            String message,
            CheckoutContactInfo contactInfo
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

    public CheckoutContactInfo getCheckoutInfoFromSession(String sessionId) throws StripeException {
        if (sessionId == null || sessionId.isBlank()) {
            throw new IllegalArgumentException("Missing session_id");
        }
        return extractCheckoutInfo(Session.retrieve(sessionId));
    }

    public CheckoutContactInfo getCheckoutInfoForOrder(Integer orderId) throws StripeException {
        Order order = orderInventoryService.getOrderSnapshot(orderId);
        if (order == null) {
            throw new IllegalStateException("Order not found: " + orderId);
        }
        if (order.getStripeSessionId() == null || order.getStripeSessionId().isBlank()) {
            return null;
        }
        return getCheckoutInfoFromSession(order.getStripeSessionId());
    }

    private AddressInfo toAddressInfo(String name, String phone, Address address) {
        if (name == null && phone == null && address == null) {
            return null;
        }
        return new AddressInfo(
                name,
                phone,
                address != null ? address.getLine1() : null,
                address != null ? address.getLine2() : null,
                address != null ? address.getCity() : null,
                address != null ? address.getState() : null,
                address != null ? address.getPostalCode() : null,
                address != null ? address.getCountry() : null
        );
    }

    private CheckoutContactInfo extractCheckoutInfo(Session session) {
        Session.CustomerDetails details = session.getCustomerDetails();
        Address billingAddr = details != null ? details.getAddress() : null;
        AddressInfo billing = details != null
                ? toAddressInfo(details.getName(), details.getPhone(), billingAddr)
                : null;

        Session.CollectedInformation collected = session.getCollectedInformation();
        Session.CollectedInformation.ShippingDetails shippingDetails =
                collected != null ? collected.getShippingDetails() : null;
        Address shippingAddr = shippingDetails != null ? shippingDetails.getAddress() : null;
        AddressInfo shipping = shippingDetails != null
                ? toAddressInfo(shippingDetails.getName(), null, shippingAddr)
                : null;

        String customerEmail = details != null && details.getEmail() != null
                ? details.getEmail()
                : session.getCustomerEmail();

        return new CheckoutContactInfo(
                session.getId(),
                session.getCustomer(),
                customerEmail,
                billing,
                shipping
        );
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
        CheckoutContactInfo contactInfo = extractCheckoutInfo(session);

        try {
            Order order = orderInventoryService.finalizeOrderInDb(orderId, session.getId());
            return new FinalizeResult(
                    order.getId(),
                    order.getStatus().name(),
                    false,
                    order.getStatus() == Status.PENDING
                            ? "Order finalized successfully."
                            : "Order already processed with status: " + order.getStatus(),
                    contactInfo
            );
        } catch (Exception ex) {
            Order current = orderInventoryService.getOrderSnapshot(orderId);
            if (current != null && current.getStatus() == Status.PENDING) {
                return new FinalizeResult(
                        orderId,
                        Status.PENDING.name(),
                        false,
                        "Order finalized successfully.",
                        contactInfo
                );
            }

            if (current != null && current.getStatus() == Status.CANCELED) {
                return new FinalizeResult(
                        orderId,
                        Status.CANCELED.name(),
                        false,
                        "Order was already canceled.",
                        contactInfo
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
                            : "Stock ran out during checkout; order was canceled.") + refundNote,
                    contactInfo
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
