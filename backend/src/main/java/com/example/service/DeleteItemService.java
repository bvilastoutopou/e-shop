package com.example.service;

import com.example.dao.ItemDao;
import com.example.entity.Item;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

@Service
public class DeleteItemService {

    private final ItemDao itemDao;
    private final AzureBlobService azureBlobService;

    public DeleteItemService(ItemDao itemDao,AzureBlobService azureBlobService){
        this.itemDao = itemDao;
        this.azureBlobService = azureBlobService;
    }

    @Transactional
    public void deleteItem(Long id){
        if(id==null){
            throw new IllegalArgumentException("Id not provided");
        }

        Item item = itemDao.findById(id);

        if(item==null){
            throw new IllegalArgumentException("Item not found");
        }
        String imageUrl = item.getImageUrl();
        itemDao.delete(item);

        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    azureBlobService.deleteIfExists(imageUrl);
                }
            });
        } else {
            azureBlobService.deleteIfExists(imageUrl);
        }


    }
}
