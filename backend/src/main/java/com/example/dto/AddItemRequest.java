package com.example.dto;

import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;

public class AddItemRequest {
    private String name;
    private String description;
    private String category;
    private BigDecimal price;
    private Integer stock;
    private MultipartFile image;

    public AddItemRequest(){}

    public AddItemRequest(String name, String description, String category, BigDecimal price, MultipartFile image, Integer stock) {
        this.name = name;
        this.description = description;
        this.category = category;
        this.price = price;
        this.image = image;
        this.stock = stock;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public void setPrice(BigDecimal price) {
        this.price = price;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public MultipartFile getImage() {
        return image;
    }

    public void setImage(MultipartFile image) {
        this.image = image;
    }

    public Integer getStock() {
        return stock;
    }

    public void setStock(Integer stock) {
        this.stock = stock;
    }
}

