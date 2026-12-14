package com.example.product_catalog.Service;

import com.example.product_catalog.Entity.Product;
import com.example.product_catalog.Entity.Category;
import com.example.product_catalog.Repository.CategoryRepository;
import com.example.product_catalog.Repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.ArrayList;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final ProductPhotoStorageService photoStorageService;

    public ProductService(
            ProductRepository productRepository,
            CategoryRepository categoryRepository,
            ProductPhotoStorageService photoStorageService) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.photoStorageService = photoStorageService;
    }

    // Lister tous les produits
    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    public Product getProduct(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));
    }

    // Rechercher par nom ou par ID
    public List<Product> searchProducts(String query) {

        try {
            // Si query est un nombre, on considère que c'est un ID
            Long id = Long.parseLong(query);

            return productRepository.findById(id)
                    .map(List::of)
                    .orElseGet(() ->
                            productRepository.findByNameContainingIgnoreCase(query)
                    );

        } catch (NumberFormatException e) {
            // Si ce n'est pas un nombre, on recherche par son nom
            return productRepository.findByNameContainingIgnoreCase(query);
        }
    }

    // Ajouter un produit
    public Product addProduct(Product product) {
        assignCategory(product);
        return productRepository.save(product);
    }

    public Product addProduct(Product product, List<MultipartFile> photos) {
        Product savedProduct = addProduct(product);
        if (photos != null && !photos.isEmpty()) {
            savedProduct.getPhotoUrls().addAll(photoStorageService.store(photos));
            return productRepository.save(savedProduct);
        }
        return savedProduct;
    }

    public Product updateProduct(Long id, Product updates) {
        Product product = getProduct(id);
        product.setName(updates.getName());
        if (updates.getCategory() != null) {
            product.setCategory(updates.getCategory());
            assignCategory(product);
        }
        product.setPrice(updates.getPrice());
        product.setDescription(updates.getDescription());
        product.setCreatedAt(updates.getCreatedAt());
        if (updates.getStock() != null) {
            product.setStock(updates.getStock());
        }
        if (updates.getCategory() == null && updates.getCategoryId() != null) {
            product.setCategoryId(updates.getCategoryId());
        }
        return productRepository.save(product);
    }

    private void assignCategory(Product product) {
        String categoryName = product.getCategory() == null ? "" : product.getCategory().trim();
        if (categoryName.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A product category is required.");
        }

        Category category = categoryRepository.findFirstByNameIgnoreCase(categoryName)
                .orElseGet(() -> categoryRepository.save(new Category(categoryName)));
        product.setCategory(category.getName());
        product.setCategoryId(category.getId());
    }

    public Product updateProductPhotos(Long id, List<String> retainedPhotoUrls, List<MultipartFile> newPhotos) {
        Product product = getProduct(id);
        List<String> existingPhotoUrls = new ArrayList<>(product.getPhotoUrls());
        List<String> retained = retainedPhotoUrls == null ? List.of() : retainedPhotoUrls;

        if (!existingPhotoUrls.containsAll(retained)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A selected photo does not belong to this product.");
        }

        List<String> removedPhotoUrls = existingPhotoUrls.stream()
                .filter(photoUrl -> !retained.contains(photoUrl))
                .toList();
        List<String> uploadedPhotoUrls = newPhotos == null
                ? List.of()
                : photoStorageService.store(newPhotos);

        product.getPhotoUrls().clear();
        product.getPhotoUrls().addAll(retained);
        product.getPhotoUrls().addAll(uploadedPhotoUrls);
        Product savedProduct = productRepository.save(product);

        removedPhotoUrls.forEach(photoStorageService::delete);
        return savedProduct;
    }

    // Supprimer un produit par ID
    public void deleteProduct(Long id) {
        productRepository.deleteById(id);
    }
}
