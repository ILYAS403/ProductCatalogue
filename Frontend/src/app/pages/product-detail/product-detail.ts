import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Product } from '../../models/product';
import { ProductService } from '../../services/product-service';

@Component({
  selector: 'app-product-detail',
  imports: [FormsModule, RouterLink],
  templateUrl: './product-detail.html',
  styleUrl: './product-detail.css'
})
export class ProductDetail implements OnInit, OnDestroy {
  private readonly editableFields = ['name', 'category', 'price', 'createdAt', 'description'] as const;
  editingField: (typeof this.editableFields)[number] | null = null;
  editValue: string | number = '';
  savingEdit = false;
  editingPhotos = false;
  savingPhotos = false;
  photosToKeep: string[] = [];
  newPhotos: File[] = [];
  newPhotoPreviews: string[] = [];
  product: Product | null = null;
  errorMessage = '';
  loading = true;

  constructor(
    private route: ActivatedRoute,
    private productService: ProductService,
    private changeDetectorRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const productId = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isInteger(productId) || productId < 1) {
      this.errorMessage = 'Produit introuvable.';
      this.loading = false;
      return;
    }

    this.productService.getProduct(productId).subscribe({
      next: product => {
        this.product = product;
        this.loading = false;
        this.changeDetectorRef.detectChanges();
      },
      error: error => {
        console.error('Error loading product details:', error);
        this.errorMessage = 'Impossible de charger ce produit.';
        this.loading = false;
        this.changeDetectorRef.detectChanges();
      }
    });
  }

  photoUrl(path: string): string {
    return this.productService.photoUrl(path);
  }

  ngOnDestroy(): void {
    this.clearNewPhotoPreviews();
  }

  startPhotoEdit(): void {
    if (!this.product) {
      return;
    }
    this.photosToKeep = [...(this.product.photoUrls ?? [])];
    this.editingPhotos = true;
    this.errorMessage = '';
  }

  removeExistingPhoto(photoUrl: string): void {
    this.photosToKeep = this.photosToKeep.filter(url => url !== photoUrl);
  }

  onNewPhotosSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const selected = Array.from(input.files ?? []);
    this.newPhotos.push(...selected);
    this.newPhotoPreviews.push(...selected.map(photo => URL.createObjectURL(photo)));
    input.value = '';
  }

  removeNewPhoto(index: number): void {
    const preview = this.newPhotoPreviews[index];
    if (preview) {
      URL.revokeObjectURL(preview);
    }
    this.newPhotos.splice(index, 1);
    this.newPhotoPreviews.splice(index, 1);
  }

  cancelPhotoEdit(): void {
    this.editingPhotos = false;
    this.photosToKeep = [];
    this.newPhotos = [];
    this.clearNewPhotoPreviews();
  }

  savePhotoChanges(): void {
    if (!this.product || this.savingPhotos) {
      return;
    }

    this.savingPhotos = true;
    this.productService.updateProductPhotos(
      this.product.id,
      this.photosToKeep,
      this.newPhotos
    ).subscribe({
      next: product => {
        this.product = product;
        this.savingPhotos = false;
        this.editingPhotos = false;
        this.photosToKeep = [];
        this.newPhotos = [];
        this.clearNewPhotoPreviews();
        this.changeDetectorRef.detectChanges();
      },
      error: error => {
        console.error('Error updating product photos:', error);
        this.errorMessage = 'Impossible d’enregistrer les modifications des photos. Connectez-vous puis réessayez.';
        this.savingPhotos = false;
        this.changeDetectorRef.detectChanges();
      }
    });
  }

  private clearNewPhotoPreviews(): void {
    this.newPhotoPreviews.forEach(preview => URL.revokeObjectURL(preview));
    this.newPhotoPreviews = [];
  }

  startEdit(field: (typeof this.editableFields)[number], value: string | number | null | undefined): void {
    this.editingField = field;
    this.editValue = field === 'createdAt' && typeof value === 'string'
      ? value.slice(0, 16)
      : value ?? '';
    this.errorMessage = '';
  }

  cancelEdit(): void {
    this.editingField = null;
    this.editValue = '';
  }

  saveEdit(): void {
    if (!this.product || !this.editingField || this.savingEdit) {
      return;
    }

    const updatedProduct: Product = { ...this.product };
    switch (this.editingField) {
      case 'name':
        updatedProduct.name = String(this.editValue).trim();
        break;
      case 'category':
        updatedProduct.category = String(this.editValue).trim();
        break;
      case 'price':
        updatedProduct.price = Number(this.editValue);
        break;
      case 'createdAt':
        updatedProduct.createdAt = String(this.editValue);
        break;
      case 'description':
        updatedProduct.description = String(this.editValue).trim();
        break;
    }

    if (!updatedProduct.name || !updatedProduct.category || updatedProduct.price <= 0) {
      this.errorMessage = 'Le nom, la catégorie et un prix supérieur à zéro sont obligatoires.';
      return;
    }

    this.savingEdit = true;
    this.productService.updateProduct(updatedProduct.id, updatedProduct).subscribe({
      next: product => {
        this.product = product;
        this.editingField = null;
        this.savingEdit = false;
        this.changeDetectorRef.detectChanges();
      },
      error: error => {
        console.error('Error updating product:', error);
        this.errorMessage = 'Impossible d’enregistrer cette modification. Connectez-vous puis réessayez.';
        this.savingEdit = false;
        this.changeDetectorRef.detectChanges();
      }
    });
  }
}
