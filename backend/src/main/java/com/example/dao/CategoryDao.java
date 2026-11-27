package com.example.dao;

import com.example.entity.Category;
import org.springframework.stereotype.Repository;

@Repository
public class CategoryDao extends BaseDao<Category> {


    public boolean existsByName(String name){
        Long count = getSession().createQuery("SELECT count(c) FROM Category c WHERE c.name = :name", Long.class).
                setParameter("name",name)
                .uniqueResult();
                return count != null && count > 0;
    }

    public Category findByName(String name){
        return getSession()
                .createQuery("SELECT c FROM Category c WHERE c.name = :name", Category.class)
                .setParameter("name",name).
                uniqueResult();
    }
}
