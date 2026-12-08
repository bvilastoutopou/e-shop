package com.example.service;

import com.example.dao.ItemDao;
import com.example.entity.Item;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class FilteredItemService {

    private final ItemDao itemDao;

    public FilteredItemService(ItemDao itemDao) {
        this.itemDao = itemDao;
    }

    @Transactional(readOnly = true)
    public List<Item> findFiltered(
            String search,
            String category,
            Integer minStock,
            BigDecimal minPrice,
            BigDecimal maxPrice
    ) {
        String cleanSearch = (search == null || search.isBlank()) ? null : search.trim();
        String cleanCategory = (category == null || category.isBlank()) ? null : category.trim();

        return itemDao.findFiltered(
                cleanSearch,
                cleanCategory,
                minStock,
                minPrice,
                maxPrice
        );
    }
}