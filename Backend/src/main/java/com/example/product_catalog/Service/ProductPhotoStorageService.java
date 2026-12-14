package com.example.product_catalog.Service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class ProductPhotoStorageService {

    private static final Map<String, String> IMAGE_EXTENSIONS = Map.of(
            "image/jpeg", ".jpg",
            "image/png", ".png",
            "image/gif", ".gif",
            "image/webp", ".webp"
    );

    private final Path uploadDirectory;

    public ProductPhotoStorageService(@Value("${app.upload-dir:uploads}") String uploadDirectory) {
        this.uploadDirectory = Paths.get(uploadDirectory).toAbsolutePath().normalize();
    }

    public List<String> store(List<MultipartFile> photos) {
        List<String> storedPhotoUrls = new ArrayList<>();

        for (MultipartFile photo : photos) {
            if (photo == null || photo.isEmpty()) {
                continue;
            }

            String extension = IMAGE_EXTENSIONS.get(photo.getContentType());
            if (extension == null) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Only JPEG, PNG, GIF, and WebP images are supported."
                );
            }

            String filename = UUID.randomUUID() + extension;
            Path destination = uploadDirectory.resolve(filename).normalize();

            try {
                Files.createDirectories(uploadDirectory);
                Files.copy(photo.getInputStream(), destination, StandardCopyOption.REPLACE_EXISTING);
                storedPhotoUrls.add("/uploads/" + filename);
            } catch (IOException exception) {
                throw new ResponseStatusException(
                        HttpStatus.INTERNAL_SERVER_ERROR,
                        "Could not save the uploaded product photo.",
                        exception
                );
            }
        }

        return storedPhotoUrls;
    }

    public Path getUploadDirectory() {
        return uploadDirectory;
    }

    public void delete(String photoUrl) {
        String uploadPrefix = "/uploads/";
        if (photoUrl == null || !photoUrl.startsWith(uploadPrefix)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid product photo path.");
        }

        Path photoPath = uploadDirectory.resolve(photoUrl.substring(uploadPrefix.length())).normalize();
        if (!photoPath.startsWith(uploadDirectory)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid product photo path.");
        }

        try {
            Files.deleteIfExists(photoPath);
        } catch (IOException exception) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Could not delete the product photo.",
                    exception
            );
        }
    }
}
