package com.example.service;

import com.azure.storage.blob.BlobClient;
import com.azure.storage.blob.BlobContainerClient;
import com.azure.storage.blob.BlobServiceClientBuilder;
import com.azure.storage.blob.models.BlobHttpHeaders;
import com.example.config.AzureStorageProperties;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@Service
public class AzureBlobService {

    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "image/jpeg",
            "image/png",
            "image/webp"
    );

    private final BlobContainerClient containerClient;

    public AzureBlobService(AzureStorageProperties properties) {
        if (properties == null || properties.connectionString() == null || properties.connectionString().isBlank()) {
            throw new IllegalStateException("Azure storage connection string is not configured");
        }
        if (properties.containerName() == null || properties.containerName().isBlank()) {
            throw new IllegalStateException("Azure storage container name is not configured");
        }

        this.containerClient = new BlobServiceClientBuilder()
                .connectionString(properties.connectionString())
                .buildClient()
                .getBlobContainerClient(properties.containerName().trim());
    }

    public String uploadItemImage(MultipartFile image) {
        if (image == null || image.isEmpty()) {
            throw new IllegalArgumentException("Image is required");
        }

        String contentType = image.getContentType();
        if (contentType == null) {
            throw new IllegalArgumentException("Image content type is required");
        }

        String normalizedContentType = contentType.toLowerCase(Locale.ROOT);
        if (!ALLOWED_CONTENT_TYPES.contains(normalizedContentType)) {
            throw new IllegalArgumentException("Unsupported image format. Allowed: JPEG, PNG, WebP");
        }

        String blobName = UUID.randomUUID() + resolveExtension(normalizedContentType, image.getOriginalFilename());
        BlobClient blobClient = containerClient.getBlobClient(blobName);

        try (InputStream inputStream = image.getInputStream()) {
            blobClient.upload(inputStream, image.getSize(), true);
            blobClient.setHttpHeaders(new BlobHttpHeaders().setContentType(normalizedContentType));
            return blobClient.getBlobUrl();
        } catch (IOException e) {
            throw new IllegalStateException("Failed to read uploaded image", e);
        }
    }

    public void deleteIfExists(String blobUrl) {
        if (blobUrl == null || blobUrl.isBlank()) {
            return;
        }
        int lastSlash = blobUrl.lastIndexOf('/');
        if (lastSlash < 0 || lastSlash == blobUrl.length() - 1) {
            return;
        }
        String blobName = blobUrl.substring(lastSlash + 1);
        containerClient.getBlobClient(blobName).deleteIfExists();
    }

    private String resolveExtension(String normalizedContentType, String originalFilename) {
        return switch (normalizedContentType) {
            case "image/jpeg" -> ".jpg";
            case "image/png" -> ".png";
            case "image/webp" -> ".webp";
            default -> {
                if (originalFilename != null && originalFilename.contains(".")) {
                    yield originalFilename.substring(originalFilename.lastIndexOf('.'));
                }
                yield "";
            }
        };
    }
}