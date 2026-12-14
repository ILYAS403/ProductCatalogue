import { ChangeDetectorRef, Component, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ProductService } from '../../services/product-service';

@Component({
  selector: 'app-product-form',
  imports: [FormsModule, RouterLink],
  templateUrl: './product-form.html',
  styleUrl: './product-form.css'
})
export class ProductForm implements OnDestroy {
  product = {
    name: '',
    category: '',
    description: '',
    price: 0,
    stock: 0
  };

  errorMessage = '';
  isAuthenticated = !!localStorage.getItem('token');
  selectedPhotos: File[] = [];
  photoPreviews: string[] = [];
  isSaving = false;

  constructor(
    private productService: ProductService,
    private changeDetectorRef: ChangeDetectorRef,
    private router: Router
  ) {}

  onPhotosSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.clearPhotoPreviews();
    this.selectedPhotos = Array.from(input.files ?? []);
    this.photoPreviews = this.selectedPhotos.map(photo => URL.createObjectURL(photo));
    this.errorMessage = '';
  }

  ngOnDestroy(): void {
    this.clearPhotoPreviews();
  }

  private clearPhotoPreviews(): void {
    this.photoPreviews.forEach(preview => URL.revokeObjectURL(preview));
    this.photoPreviews = [];
  }

  addProduct(): void {
    if (
      !this.product.name.trim() ||
      !this.product.category.trim() ||
      this.product.price <= 0 ||
      !Number.isInteger(this.product.stock) ||
      this.product.stock < 0
    ) {
      this.errorMessage = 'Veuillez remplir correctement tous les champs.';
      return;
    }

    this.isSaving = true;
    this.productService.addProduct(this.product, this.selectedPhotos).subscribe({
      next: () => {
        this.isSaving = false;
        this.router.navigate(['/products']);
      },
      error: (error) => {
        console.error('Error adding product:', error);
        this.errorMessage = 'Impossible d’ajouter le produit. Connectez-vous puis réessayez.';
        this.isSaving = false;
        this.changeDetectorRef.detectChanges();
      }
    });
  }
}
