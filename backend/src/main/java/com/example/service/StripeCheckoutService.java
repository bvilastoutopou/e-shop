package com.example.service;

import com.example.dao.OrderItemDao;
import com.example.entity.Item;
import com.example.entity.Order;
import com.example.entity.OrderItem;
import com.example.entity.User;
import com.stripe.Stripe;
import com.stripe.exception.StripeException;
import com.stripe.model.Customer;
import com.stripe.model.checkout.Session;
import com.stripe.param.CustomerCreateParams;
import com.stripe.param.checkout.SessionCreateParams;
import jakarta.annotation.PostConstruct;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class StripeCheckoutService {

    @Value("${stripe.secret-key}")
    private String secretKey;

    @Value("${app.frontend-url}")
    private String frontendUrl;

    private final OrderItemDao orderItemDao;

    @PersistenceContext
    private EntityManager entityManager;

    public StripeCheckoutService(OrderItemDao orderItemDao) {
        this.orderItemDao = orderItemDao;
    }

    @PostConstruct
    public void init() {
        Stripe.apiKey = secretKey;
    }

    public record LineItemInput(String name, BigDecimal unitPrice, long quantity) {}

    private String getOrCreateStripeCustomerId(User user) throws StripeException {
        String existingCustomerId = user.getStripeCustomerId();
        if (existingCustomerId != null && !existingCustomerId.isBlank()) {
            return existingCustomerId;
        }

        CustomerCreateParams customerParams = CustomerCreateParams.builder()
                .setEmail(user.getEmail())
                .setName(user.getUsername())
                .putMetadata("user_id", String.valueOf(user.getId()))
                .build();

        Customer customer = Customer.create(customerParams);
        user.setStripeCustomerId(customer.getId());
        entityManager.merge(user);
        return customer.getId();
    }

    private List<SessionCreateParams.ShippingAddressCollection.AllowedCountry> allowedCountries() {
        return List.of(
                SessionCreateParams.ShippingAddressCollection.AllowedCountry.GR,
                SessionCreateParams.ShippingAddressCollection.AllowedCountry.US,
                SessionCreateParams.ShippingAddressCollection.AllowedCountry.GB,
                SessionCreateParams.ShippingAddressCollection.AllowedCountry.DE,
                SessionCreateParams.ShippingAddressCollection.AllowedCountry.FR,
                SessionCreateParams.ShippingAddressCollection.AllowedCountry.IT,
                SessionCreateParams.ShippingAddressCollection.AllowedCountry.ES,
                SessionCreateParams.ShippingAddressCollection.AllowedCountry.NL,
                SessionCreateParams.ShippingAddressCollection.AllowedCountry.CA,
                SessionCreateParams.ShippingAddressCollection.AllowedCountry.AU,
                SessionCreateParams.ShippingAddressCollection.AllowedCountry.JP
        );
    }

    @Transactional
    public Session createCheckoutSessionFromCart(Integer userId) throws StripeException {
        if (userId == null) {
            throw new IllegalArgumentException("User ID must not be null.");
        }

        User user = entityManager.find(User.class, userId);
        if (user == null) {
            throw new IllegalArgumentException("User not found: " + userId);
        }

        List<OrderItem> cartItems = orderItemDao.findItemsInActiveCart(userId);
        if (cartItems == null || cartItems.isEmpty()) {
            throw new IllegalStateException("Cart is empty.");
        }

        Order order = cartItems.get(0).getOrder();
        Integer orderId = order.getId();
        String stripeCustomerId = getOrCreateStripeCustomerId(user);

        List<SessionCreateParams.LineItem> lineItems = cartItems.stream()
                .map(oi -> {
                    Item item = oi.getItem();
                    int qty = oi.getQuantity();
                    if (qty <= 0 || item.getStock() < qty) {
                        throw new IllegalStateException("Insufficient stock for item: " + item.getName());
                    }

                    return SessionCreateParams.LineItem.builder()
                            .setQuantity((long) qty)
                            .setPriceData(
                                    SessionCreateParams.LineItem.PriceData.builder()
                                            .setCurrency("usd")
                                            .setUnitAmount(oi.getPriceAtPurchase().movePointRight(2).longValueExact())
                                            .setProductData(
                                                    SessionCreateParams.LineItem.PriceData.ProductData.builder()
                                                            .setName(item.getName())
                                                            .build()
                                            )
                                            .build()
                            )
                            .build();
                })
                .toList();

        SessionCreateParams params = SessionCreateParams.builder()
                .setMode(SessionCreateParams.Mode.PAYMENT)
                .setCustomer(stripeCustomerId)
                .setClientReferenceId(String.valueOf(userId))
                .putMetadata("order_id", String.valueOf(orderId))
                .putMetadata("user_id", String.valueOf(userId))
                .setAllowPromotionCodes(true)
                .setSuccessUrl(frontendUrl + "/checkout/success?session_id={CHECKOUT_SESSION_ID}")
                .setCancelUrl(frontendUrl + "/cart")
                .setBillingAddressCollection(SessionCreateParams.BillingAddressCollection.REQUIRED)
                .setPhoneNumberCollection(
                        SessionCreateParams.PhoneNumberCollection.builder()
                                .setEnabled(true)
                                .build()
                )
                .setShippingAddressCollection(
                        SessionCreateParams.ShippingAddressCollection.builder()
                                .addAllAllowedCountry(allowedCountries())
                                .build()
                )
                .addAllLineItem(lineItems)
                .build();

        Session session = Session.create(params);

        Order managedOrder = entityManager.find(Order.class, orderId);
        if (managedOrder != null) {
            managedOrder.setStripeSessionId(session.getId());
        }

        return session;
    }

    @Transactional
    public Session createCheckoutSession(Integer userId, List<LineItemInput> cartItems)
            throws StripeException {
        if (userId == null) {
            throw new IllegalArgumentException("User ID must not be null.");
        }
        if (cartItems == null || cartItems.isEmpty()) {
            throw new IllegalArgumentException("Cart items must not be empty.");
        }

        User user = entityManager.find(User.class, userId);
        if (user == null) {
            throw new IllegalArgumentException("User not found: " + userId);
        }

        String stripeCustomerId = getOrCreateStripeCustomerId(user);

        List<SessionCreateParams.LineItem> lineItems = cartItems.stream()
                .map(item -> SessionCreateParams.LineItem.builder()
                        .setQuantity(item.quantity())
                        .setPriceData(
                                SessionCreateParams.LineItem.PriceData.builder()
                                        .setCurrency("usd")
                                        .setUnitAmount(item.unitPrice().movePointRight(2).longValueExact())
                                        .setProductData(
                                                SessionCreateParams.LineItem.PriceData.ProductData.builder()
                                                        .setName(item.name())
                                                        .build()
                                        )
                                        .build()
                        )
                        .build())
                .toList();

        SessionCreateParams params = SessionCreateParams.builder()
                .setMode(SessionCreateParams.Mode.PAYMENT)
                .setCustomer(stripeCustomerId)
                .setClientReferenceId(String.valueOf(userId))
                .putMetadata("user_id", String.valueOf(userId))
                .setSuccessUrl(frontendUrl + "/checkout/success?session_id={CHECKOUT_SESSION_ID}")
                .setCancelUrl(frontendUrl + "/cart")
                .setBillingAddressCollection(SessionCreateParams.BillingAddressCollection.REQUIRED)
                .setPhoneNumberCollection(
                        SessionCreateParams.PhoneNumberCollection.builder()
                                .setEnabled(true)
                                .build()
                )
                .setShippingAddressCollection(
                        SessionCreateParams.ShippingAddressCollection.builder()
                                .addAllAllowedCountry(allowedCountries())
                                .build()
                )
                .addAllLineItem(lineItems)
                .build();

        return Session.create(params);
    }
}