package com.example.dao;

import com.example.entity.OrderItem;
import com.example.enums.Status;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public class OrderItemDao extends BaseDao<OrderItem> {

    public Optional<OrderItem> findInActiveCart(Integer userId, Integer itemId) {
        return getSession().createQuery(
                        "SELECT oi FROM OrderItem oi " +
                                "WHERE oi.order.user.id = :userId AND oi.order.status = :status AND oi.item.id = :itemId",
                        OrderItem.class
                )
                .setParameter("userId", userId)
                .setParameter("status", Status.CART)
                .setParameter("itemId", itemId)
                .uniqueResultOptional();
    }
}
