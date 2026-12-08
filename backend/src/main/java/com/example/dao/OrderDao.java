package com.example.dao;

import com.example.entity.Order;
import com.example.enums.Status;
import org.springframework.stereotype.Repository;
import org.hibernate.query.Query;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Repository
public class OrderDao extends BaseDao<Order>{

    public List<Order> findOrdersByUserId(Integer userId) {
        return getSession().createQuery(
                        "SELECT o FROM Order o WHERE o.user.id = :userId AND o.status <> :cartStatus ORDER BY o.createdAt DESC",
                        Order.class
                )
                .setParameter("userId", userId)
                .setParameter("cartStatus",Status.CART)
                .getResultList();
    }

    public List<Order> getAllOrders() {
        return getSession().createQuery(
                        "SELECT o FROM Order o " +
                                "JOIN FETCH o.user " +
                                "WHERE o.status <> :cartStatus " +
                                "ORDER BY o.createdAt DESC, o.id DESC",
                        Order.class
                )
                .setParameter("cartStatus", Status.CART)
                .getResultList();
    }


    public Order findOrderById(Integer orderId){
        return getSession().createQuery(
                "SELECT o FROM Order o where o.id = :id",Order.class
        ).setParameter("id",orderId)
        .uniqueResult();
    }

    public Order findUserCart(Integer userId){
        return getSession().createQuery(
                        "SELECT o FROM Order o WHERE o.user.id = :userId AND o.status = :cartStatus",
                        Order.class
                )
                .setParameter("userId", userId)
                .setParameter("cartStatus",Status.CART)
                .uniqueResult();
    }

    public void addToCart(Integer userId, Integer itemId, Integer quantity) {
        getSession().createNativeMutationQuery("CALL add_to_cart(:userId, :itemId, :qty)")
                .setParameter("userId", userId)
                .setParameter("itemId", itemId)
                .setParameter("qty", quantity)
                .executeUpdate();
    }

    public void finalizeOrder(Integer orderId) {
        getSession().createNativeMutationQuery("CALL finalize_order_from_cart(:orderId)")
                .setParameter("orderId", orderId)
                .executeUpdate();
    }

    public void cancelOrder(Integer orderId,Integer userId) {
        getSession().createNativeMutationQuery("CALL cancel_order_and_restock(:orderId, :userId)")
                .setParameter("orderId", orderId)
                .setParameter("userId", userId)
                .executeUpdate();
    }



    public List<Order> findFiltered(
            Status status,
            String username,
            BigDecimal minTotal,
            BigDecimal maxTotal,
            LocalDateTime fromDateTime,
            LocalDateTime toDateTime
    ) {
        StringBuilder hql = new StringBuilder(
                "SELECT o FROM Order o JOIN o.user u WHERE o.status <> :cartStatus"
        );
        Map<String, Object> params = new HashMap<>();
        params.put("cartStatus", Status.CART);

        if (status != null) {
            hql.append(" AND o.status = :status");
            params.put("status", status);
        }

        if (username != null) {
            hql.append(" AND LOWER(u.username) LIKE :username");
            params.put("username", "%" + username.toLowerCase() + "%");
        }

        if (minTotal != null) {
            hql.append(" AND o.totalPrice >= :minTotal");
            params.put("minTotal", minTotal);
        }

        if (maxTotal != null) {
            hql.append(" AND o.totalPrice <= :maxTotal");
            params.put("maxTotal", maxTotal);
        }

        if (fromDateTime != null) {
            hql.append(" AND o.createdAt >= :fromDateTime");
            params.put("fromDateTime", fromDateTime);
        }

        if (toDateTime != null) {
            hql.append(" AND o.createdAt <= :toDateTime");
            params.put("toDateTime", toDateTime);
        }

        hql.append(" ORDER BY o.createdAt DESC, o.id DESC");

        Query<Order> query = getSession().createQuery(hql.toString(), Order.class);
        for (Map.Entry<String, Object> entry : params.entrySet()) {
            query.setParameter(entry.getKey(), entry.getValue());
        }

        return query.getResultList();
    }
}
