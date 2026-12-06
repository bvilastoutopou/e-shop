package com.example.service;

import com.example.dao.OrderItemDao;
import com.example.entity.Item;
import com.example.entity.OrderItem;
import com.stripe.Stripe;
import com.stripe.exception.StripeException;
import com.stripe.model.checkout.Session;
import com.stripe.param.checkout.SessionCreateParams;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Autowired;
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

    @Autowired
    private OrderItemDao orderItemDao;

    @PostConstruct
    public void init() {
        Stripe.apiKey = secretKey;
    }

    public record LineItemInput(String name, BigDecimal unitPrice, long quantity) {}

    @Transactional
    public Session createCheckoutSessionFromCart(Integer userId) throws StripeException {
        List<OrderItem> cartItems = orderItemDao.findItemsInActiveCart(userId);
        if (cartItems == null || cartItems.isEmpty()) {
            throw new IllegalStateException("Cart is empty.");
        }

        Integer orderId = cartItems.get(0).getOrder().getId();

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
                .setClientReferenceId(String.valueOf(userId))
                .putMetadata("order_id", String.valueOf(orderId))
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
                                .addAllAllowedCountry(List.of(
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
                                ))
                                .build()
                )
                .addAllLineItem(lineItems)
                .build();

        return Session.create(params);
    }

    public Session createCheckoutSession(Integer userId, List<LineItemInput> cartItems)
            throws StripeException {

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
                .setClientReferenceId(String.valueOf(userId))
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
                                .addAllAllowedCountry(List.of(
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
                                ))
                                .build()
                )
                .addAllLineItem(lineItems)
                .build();

        return Session.create(params);
    }
}