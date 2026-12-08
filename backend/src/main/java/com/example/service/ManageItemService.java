package com.example.service;

import com.example.dao.CategoryDao;
import com.example.dao.ItemDao;
import com.example.dto.AddItemRequest;
import com.example.entity.Category;
import com.example.entity.Item;
import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;
import jakarta.persistence.PersistenceContext;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.math.BigDecimal;

@Service
public class ManageItemService {

    private final ItemDao itemDao;
    private final CategoryDao categoryDao;
    private final AzureBlobService azureBlobService;

    @PersistenceContext
    private EntityManager entityManager;

    public ManageItemService(
            ItemDao itemDao,
            CategoryDao categoryDao,
            AzureBlobService azureBlobService
    ) {
        this.itemDao = itemDao;
        this.categoryDao = categoryDao;
        this.azureBlobService = azureBlobService;
    }

    @Transactional
    public Item addItem(AddItemRequest request, Long id, boolean isUpdate) {
        if (request == null) {
            throw new IllegalArgumentException("Add item data is required");
        }

        if (id == null && isUpdate) {
            throw new IllegalArgumentException("Id not provided");
        }

        Item item = null;

        if (isUpdate) {
            item = entityManager.find(Item.class, id, LockModeType.PESSIMISTIC_WRITE);
            if (item == null) {
                throw new IllegalArgumentException("Item not found");
            }
        }

        String name = request.getName() == null ? "" : request.getName().trim().toLowerCase();
        String description = request.getDescription() == null ? "" : request.getDescription().trim();
        String category = request.getCategory() == null ? "" : request.getCategory().trim().toLowerCase();
        BigDecimal price = request.getPrice() == null ? BigDecimal.valueOf(-1) : request.getPrice();
        Integer stock = request.getStock() == null ? Integer.valueOf(-1) : request.getStock();

        if (name.isEmpty()) {
            throw new IllegalArgumentException("name is required");
        }

        if (description.isEmpty()) {
            throw new IllegalArgumentException("description is required");
        }

        if (category.isEmpty()) {
            throw new IllegalArgumentException("category is required");
        }

        if (price.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Price must be larger than 0");
        }

        if (stock < 0) {
            throw new IllegalArgumentException("Stock must be 0 or larger");
        }

        if (!isUpdate && (request.getImage() == null || request.getImage().isEmpty())) {
            throw new IllegalArgumentException("Image is required");
        }

        if ((itemDao.existsByName(name) && !isUpdate)
                || (isUpdate && itemDao.existsByName(name) && !name.equals(item.getName()))) {
            throw new IllegalArgumentException("Item already exists");
        }

        Category categoryEntity = categoryDao.findByName(category);

        if (categoryEntity == null) {
            categoryEntity = new Category();
            categoryEntity.setName(category);
            categoryDao.save(categoryEntity);
        }

        boolean hasNewImage = request.getImage() != null && !request.getImage().isEmpty();
        String imageUrl = hasNewImage ? azureBlobService.uploadItemImage(request.getImage()) : null;

        try {
            String oldImageUrl = !isUpdate ? null : item.getImageUrl();

            if (!isUpdate) {
                item = new Item();
            }

            item.setName(name);
            item.setDescription(description);
            item.setCategory(categoryEntity);
            item.setPrice(price);
            item.setStock(stock);

            if (hasNewImage) {
                item.setImageUrl(imageUrl);
            }

            itemDao.save(item);

            if (isUpdate && hasNewImage) {
                if (TransactionSynchronizationManager.isSynchronizationActive()) {
                    TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                        @Override
                        public void afterCommit() {
                            azureBlobService.deleteIfExists(oldImageUrl);
                        }
                    });
                } else {
                    azureBlobService.deleteIfExists(oldImageUrl);
                }
            }

            return item;
        } catch (RuntimeException e) {
            if (imageUrl != null) {
                if (TransactionSynchronizationManager.isSynchronizationActive()) {
                    TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                        @Override
                        public void afterCompletion(int status) {
                            if (status != STATUS_COMMITTED) {
                                azureBlobService.deleteIfExists(imageUrl);
                            }
                        }
                    });
                } else {
                    azureBlobService.deleteIfExists(imageUrl);
                }
            }
            throw e;
        }
    }
}
