package com.example.dao;

import com.example.entity.Item;
import com.example.entity.OrderItem;
import com.example.enums.Status;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public class OrderItemDao extends BaseDao<OrderItem> {

    public Integer findQuantityInActiveCart(Integer userId, Integer itemId) {
       return getSession().createQuery(
                        "SELECT oi.quantity FROM OrderItem oi " +
                                "WHERE oi.order.user.id = :userId AND oi.order.status = :status AND oi.item.id = :itemId",
                        Integer.class
                )
                .setParameter("userId", userId)
                .setParameter("status", Status.CART)
                .setParameter("itemId", itemId)
               .uniqueResultOptional().orElse(null);

    }

    public OrderItem findActiveOrderItemByName(Integer userId, String name) {
        return getSession().createQuery(
                        "SELECT oi FROM OrderItem oi " +
                                "WHERE oi.item.name = :itemName " +
                                "AND oi.order.user.id = :userId " +
                                "AND oi.order.status = :status",
                        OrderItem.class
                )
                .setParameter("itemName", name)
                .setParameter("userId", userId)
                .setParameter("status",Status.CART )
                .uniqueResultOptional().orElse(null);


    }

    public List<OrderItem> findItemsInActiveCart(Integer userId) {
        return getSession()
                .createQuery(
                        "SELECT DISTINCT oi FROM OrderItem oi " +
                                "JOIN FETCH oi.item " +
                                "JOIN FETCH oi.order " +
                                "WHERE oi.order.user.id = :userId AND oi.order.status = :status",
                        OrderItem.class
                )
                .setParameter("userId", userId)
                .setParameter("status", Status.CART)
                .getResultList();
    }


}
