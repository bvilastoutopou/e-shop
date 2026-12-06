package com.example.dao;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.hibernate.Session;

public abstract class BaseDao<T> {
    @PersistenceContext
    protected EntityManager entityManager;

    protected Session getSession(){
        return entityManager.unwrap(Session.class);
    }

    public void save(T entity){
        getSession().persist(entity);
    }

    public void delete(T entity) {
        Session session = getSession();
        T managed = session.contains(entity) ? entity : session.merge(entity);
        session.remove(managed);
    }

    public EntityManager getEntityManager() {
        return entityManager;
    }
}
