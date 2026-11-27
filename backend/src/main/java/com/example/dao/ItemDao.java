package com.example.dao;


import com.example.entity.Item;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public class ItemDao extends BaseDao<Item>{

    public List<Item> findByNameLike(String name) {
        return getSession()
                .createQuery("SELECT DIStiNCT i FROM Item i WHERE lower(i.name) LIKE lower(:name)", Item.class)
                .setParameter("name", "%" + name.trim() + "%")
                .getResultList();
    }

    public boolean existsByName(String name){
        Long count = getSession().createQuery("SELECT count(i) FROM Item i WHERE i.name = :name", Long.class).
                setParameter("name",name)
                .uniqueResult();
        return count != null && count > 0;
    }
}
