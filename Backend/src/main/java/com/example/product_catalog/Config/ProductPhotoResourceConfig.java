package com.example.product_catalog.Config;

import com.example.product_catalog.Service.ProductPhotoStorageService;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class ProductPhotoResourceConfig implements WebMvcConfigurer {

    private final ProductPhotoStorageService photoStorageService;

    public ProductPhotoResourceConfig(ProductPhotoStorageService photoStorageService) {
        this.photoStorageService = photoStorageService;
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        String uploadLocation = photoStorageService.getUploadDirectory().toUri().toString();
        if (!uploadLocation.endsWith("/")) {
            uploadLocation += "/";
        }

        registry.addResourceHandler("/uploads/**")
                .addResourceLocations(uploadLocation);
    }
}
