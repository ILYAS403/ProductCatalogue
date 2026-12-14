import { Component, OnInit , ChangeDetectorRef} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Product } from '../../models/product';
import { ProductService } from '../../services/product-service';

@Component({
  selector: 'app-product-list',
  imports: [FormsModule],
  templateUrl: './product-list.html',
  styleUrl: './product-list.css'
})
export class ProductList implements OnInit {

  products: Product[] = [];
  searchQuery: string = '';
  selectedCategory = '';
  categories: string[] = [];
  readonly pageSize = 4;
  currentPage = 1;


  // Filter products based on the selected category
  get filteredProducts(): Product[] {
    if (!this.selectedCategory) {
      return this.products;
    }

    return this.products.filter(
      product => product.category === this.selectedCategory
    );
  }

  get totalPages(): number {
    return Math.ceil(this.filteredProducts.length / this.pageSize);
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, index) => index + 1);
  }

  get paginatedProducts(): Product[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredProducts.slice(start, start + this.pageSize);
  }

  constructor(
    private productService: ProductService,
    private changeDetectorRef: ChangeDetectorRef,
    private router: Router
  ) {}

  photoUrl(path: string): string {
    return this.productService.photoUrl(path);
  }

  changePage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  openProduct(productId: number): void {
    this.router.navigate(['/products', productId]);
  }

  openProductFromKeyboard(event: Event, productId: number): void {
    if (event.target === event.currentTarget) {
      this.openProduct(productId);
    }
  }

  ngOnInit(): void {
    this.loadProducts();
  }


// Load products from the service
  loadProducts(): void {
    this.productService.getProducts().subscribe({
      next: (data) => {
        this.products = data;
        this.currentPage = 1;
        const categories = data
          .map(product => product.category?.trim())
          .filter((category): category is string => Boolean(category));
        this.categories = [...new Set(categories)]
          .sort((a, b) => a.localeCompare(b));
        this.changeDetectorRef.detectChanges();
      },
      error: (error) => {
        console.error('Error loading products:', error);
      }
    });
  }

   // Search products based on the search query
  search(): void {
    if (!this.searchQuery.trim()) {
      this.loadProducts();
      return;
    }
    this.productService.searchProducts(this.searchQuery).subscribe({
      next: (data) => {
        this.products = data;
        this.currentPage = 1;
        this.changeDetectorRef.detectChanges();
      },
      error: (error) => {
        console.error('Error searching products:', error);
      }
    });
  }

  // Delete a product by ID
  deleteProduct(productId: number): void {
    if (confirm('Voulez-vous vraiment supprimer ce produit ?')) {
      this.productService.deleteProduct(productId).subscribe({
        next: () => {
          this.loadProducts();
        },
        error: (error) => {
          console.error('Error deleting product:', error);
        }
      });
    }
  }
}
