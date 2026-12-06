package com.example.controller;

import com.example.service.OrderFinalizationService;
import com.example.service.OrderFinalizationService.FinalizeResult;
import com.stripe.exception.StripeException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/stripe")
public class OrderFinalizationController {

    private final OrderFinalizationService orderFinalizationService;

    public OrderFinalizationController(OrderFinalizationService orderFinalizationService) {
        this.orderFinalizationService = orderFinalizationService;
    }

    @PostMapping("/finalize-order")
    public ResponseEntity<?> finalizeOrder(@RequestParam("sessionId") String sessionId) {
        try {
            FinalizeResult result = orderFinalizationService.finalizeFromCheckoutSession(sessionId);
            return ResponseEntity.ok(result);
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
        } catch (IllegalStateException ex) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error", ex.getMessage()));
        } catch (StripeException ex) {
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                    .body(Map.of("error", "Stripe verification or refund failed: " + ex.getMessage()));
        }
    }
}