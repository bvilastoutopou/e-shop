package com.example.dao;


import com.example.entity.Item;
import org.hibernate.query.Query;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Repository
public class ItemDao extends BaseDao<Item>{

    public List<Item> findByNameLike(String name) {
        return getSession()
                .createQuery("SELECT DIStiNCT i FROM Item i WHERE lower(i.name) LIKE lower(:name)", Item.class)
                .setParameter("name", "%" + name.trim() + "%")
                .getResultList();
    }

    public List<Item> findAll() {
        return getSession()
                .createQuery("SELECT i from Item i LEFT JOIN FETCH i.category", Item.class)
                .getResultList();
    }

    public boolean existsByName(String name){
        Long count = getSession().createQuery("SELECT count(i) FROM Item i WHERE i.name = :name", Long.class).
                setParameter("name",name)
                .uniqueResult();
        return count != null && count > 0;
    }

    public Item findById(Long id){
        return getSession().
                createQuery("SELECT i from Item i where i.id= :id",Item.class).
                setParameter("id",id).
                uniqueResult();
    }

    public List<Item> findFiltered(
            String search,
            String categoryName,
            Integer minStock,
            BigDecimal minPrice,
            BigDecimal maxPrice
    ) {
        StringBuilder hql = new StringBuilder(
                "SELECT i FROM Item i LEFT JOIN i.category c WHERE 1=1"
        );
        Map<String, Object> params = new HashMap<>();

        if (search != null) {
            hql.append(" AND LOWER(i.name) LIKE :search");
            params.put("search", "%" + search.toLowerCase() + "%");
        }

        if (categoryName != null) {
            hql.append(" AND LOWER(c.name) = :categoryName");
            params.put("categoryName", categoryName.toLowerCase());
        }

        if (minStock != null) {
            hql.append(" AND i.stock >= :minStock");
            params.put("minStock", minStock);
        }

        if (minPrice != null) {
            hql.append(" AND i.price >= :minPrice");
            params.put("minPrice", minPrice);
        }

        if (maxPrice != null) {
            hql.append(" AND i.price <= :maxPrice");
            params.put("maxPrice", maxPrice);
        }

        hql.append(" ORDER BY i.id ASC");

        Query<Item> query = getSession().createQuery(hql.toString(), Item.class);
        for (Map.Entry<String, Object> entry : params.entrySet()) {
            query.setParameter(entry.getKey(), entry.getValue());
        }

        return query.getResultList();
    }
}
