package com.example.dao;

import com.example.entity.Item;
import com.example.entity.OrderItem;
import com.example.enums.Status;
import org.hibernate.query.Query;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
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

    public List<OrderItem> findItemsByOrderId(Integer orderId) {
        return getSession()
                .createQuery(
                        "SELECT DISTINCT oi FROM OrderItem oi " +
                                "JOIN FETCH oi.item " +
                                "JOIN FETCH oi.order " +
                                "WHERE oi.order.id = :orderId AND oi.order.status <> :cartStatus " +
                                "ORDER BY oi.id ASC",
                        OrderItem.class
                )
                .setParameter("orderId", orderId)
                .setParameter("cartStatus", Status.CART)
                .getResultList();
    }

    public List<OrderItem> findFilteredByOrderId(
            Integer orderId,
            String itemName,
            Integer minQuantity,
            BigDecimal minLineTotal,
            BigDecimal maxLineTotal
    ) {
        StringBuilder hql = new StringBuilder(
                "SELECT oi FROM OrderItem oi JOIN oi.order o JOIN oi.item i WHERE o.id = :orderId"
        );
        Map<String, Object> params = new HashMap<>();
        params.put("orderId", orderId);

        if (itemName != null) {
            hql.append(" AND LOWER(i.name) LIKE :itemName");
            params.put("itemName", "%" + itemName.toLowerCase() + "%");
        }

        if (minQuantity != null) {
            hql.append(" AND oi.quantity >= :minQuantity");
            params.put("minQuantity", minQuantity);
        }

        if (minLineTotal != null) {
            hql.append(" AND (oi.priceAtPurchase * oi.quantity) >= :minLineTotal");
            params.put("minLineTotal", minLineTotal);
        }

        if (maxLineTotal != null) {
            hql.append(" AND (oi.priceAtPurchase * oi.quantity) <= :maxLineTotal");
            params.put("maxLineTotal", maxLineTotal);
        }

        hql.append(" ORDER BY oi.id ASC");

        Query<OrderItem> query = getSession().createQuery(hql.toString(), OrderItem.class);
        for (Map.Entry<String, Object> entry : params.entrySet()) {
            query.setParameter(entry.getKey(), entry.getValue());
        }

        return query.getResultList();
    }


}
