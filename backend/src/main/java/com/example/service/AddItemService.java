package com.example.service;


import com.example.dao.CategoryDao;
import com.example.dao.ItemDao;
import com.example.dto.AddItemRequest;
import com.example.entity.Category;
import com.example.entity.Item;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Service
public class AddItemService {

    private final ItemDao itemDao;
    private final CategoryDao categoryDao;
    private final AzureBlobService azureBlobService;

    public AddItemService(ItemDao itemDao,CategoryDao categoryDao,AzureBlobService azureBlobService){
        this.itemDao = itemDao;
        this.categoryDao = categoryDao;
        this.azureBlobService = azureBlobService;
    }

    @Transactional
    public Item addItem(AddItemRequest request){
        if (request == null) {
            throw new IllegalArgumentException("Add item data is required");
        }

        String name = request.getName() == null ? "" : request.getName().trim().toLowerCase();
        String description = request.getDescription() == null ? "" : request.getDescription().trim();
        String category = request.getCategory() == null ? "" : request.getCategory().trim().toLowerCase();
        BigDecimal price = request.getPrice() == null ? BigDecimal.valueOf(-1) : request.getPrice();
        Integer stock = request.getStock() == null ? Integer.valueOf(-1) : request.getStock();

        if (name.isEmpty()) {
            throw new IllegalArgumentException("name is required");
        }

        if(description.isEmpty()){
            throw new IllegalArgumentException("description is required");
        }


        if(category.isEmpty()){
            throw new IllegalArgumentException("category is required");
        }

        if(price.compareTo(BigDecimal.ZERO) <= 0){
            throw new IllegalArgumentException("Price must be larger than 0");
        }

        if(stock<=0){
            throw new IllegalArgumentException("Stock must be larger than 0");
        }

        if (request.getImage() == null || request.getImage().isEmpty()) {
            throw new IllegalArgumentException("Image is required");
        }

        if(itemDao.existsByName(name)){
            throw new IllegalArgumentException("Item already exists");
        }

        Category categoryEntity = categoryDao.findByName(category);

        if(categoryEntity==null){
            categoryEntity = new Category();
            categoryEntity.setName(category);
            categoryDao.save(categoryEntity);
        }

        String imageUrl = azureBlobService.uploadItemImage(request.getImage());

        try{
            Item item = new Item();
            item.setName(name);
            item.setDescription(description);
            item.setCategory(categoryEntity);
            item.setPrice(price);
            item.setStock(stock);
            item.setImageUrl(imageUrl);

            itemDao.save(item);

            return item;
        }catch (RuntimeException e){
            azureBlobService.deleteIfExists(imageUrl);
            throw e;
        }


    }
}
