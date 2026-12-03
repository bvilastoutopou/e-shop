package com.example.dao;

import com.example.entity.Order;
import com.example.enums.Status;
import org.springframework.stereotype.Repository;

import java.util.List;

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

    public void addToCart(Integer userId, Integer itemId, Integer quantity) {
        getSession().createNativeMutationQuery("CALL add_to_cart(:userId, :itemId, :qty)")
                .setParameter("userId", userId)
                .setParameter("itemId", itemId)
                .setParameter("qty", quantity)
                .executeUpdate();
    }
}
