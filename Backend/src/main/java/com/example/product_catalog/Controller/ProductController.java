package com.example.product_catalog.Controller;

import com.example.product_catalog.Entity.Product;
import com.example.product_catalog.Service.ProductService;
import org.springframework.http.MediaType;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@CrossOrigin(origins = "http://localhost:4200")
@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    // GET /api/products
    @GetMapping
    public List<Product> getAllProducts() {
        return productService.getAllProducts();
    }

    @GetMapping("/{id}")
    public Product getProduct(@PathVariable Long id) {
        return productService.getProduct(id);
    }

    // GET /api/products/search?query=laptop or
    // GET /api/products/search?query=5
    @GetMapping("/search")
    public List<Product> searchProducts(@RequestParam String query) {
        return productService.searchProducts(query);
    }

    // POST /api/products
    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public Product addProduct(@RequestBody Product product) {
        return productService.addProduct(product);
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Product addProductWithPhotos(
            @RequestPart("product") Product product,
            @RequestPart(value = "photos", required = false) List<MultipartFile> photos) {
        return productService.addProduct(product, photos);
    }

    @PutMapping("/{id}")
    public Product updateProduct(@PathVariable Long id, @RequestBody Product updates) {
        return productService.updateProduct(id, updates);
    }

    @PutMapping(path = "/{id}/photos", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Product updateProductPhotos(
            @PathVariable Long id,
            @RequestParam(value = "keepPhotoUrls", required = false) List<String> keepPhotoUrls,
            @RequestPart(value = "photos", required = false) List<MultipartFile> photos) {
        return productService.updateProductPhotos(id, keepPhotoUrls, photos);
    }

    //DELETE /api/products/{id}
    @DeleteMapping("/{id}")
    public void deleteProduct(@PathVariable Long id) {
        productService.deleteProduct(id);
    }
}
