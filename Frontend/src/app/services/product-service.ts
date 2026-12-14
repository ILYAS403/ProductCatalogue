import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Product,CreateProduct } from '../models/product';

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  private baseUrl = 'http://localhost:8080';
  private apiUrl = `${this.baseUrl}/api/products`;

  constructor(private http: HttpClient) {}

  photoUrl(path: string): string {
    return `${this.baseUrl}${path}`;
  }

  
  getProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(this.apiUrl);
  }

  getProduct(productId: number): Observable<Product> {
    return this.http.get<Product>(`${this.apiUrl}/${productId}`);
  }

  updateProduct(productId: number, product: Product): Observable<Product> {
    return this.http.put<Product>(`${this.apiUrl}/${productId}`, product);
  }

  updateProductPhotos(productId: number, keepPhotoUrls: string[], photos: File[]): Observable<Product> {
    const formData = new FormData();
    keepPhotoUrls.forEach(photoUrl => formData.append('keepPhotoUrls', photoUrl));
    photos.forEach(photo => formData.append('photos', photo));

    return this.http.put<Product>(`${this.apiUrl}/${productId}/photos`, formData);
  }

  searchProducts(query: string): Observable<Product[]> {
    return this.http.get<Product[]>(
      `${this.apiUrl}/search?query=${encodeURIComponent(query)}`
    );
  }

  addProduct(product: CreateProduct, photos: File[] = []): Observable<Product> {
    if (photos.length === 0) {
      return this.http.post<Product>(this.apiUrl, product);
    }

    const formData = new FormData();
    formData.append(
      'product',
      new Blob([JSON.stringify(product)], { type: 'application/json' })
    );
    photos.forEach(photo => formData.append('photos', photo));

    return this.http.post<Product>(this.apiUrl, formData);
  }

  // Delete a product by ID
  deleteProduct(productId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${productId}`);
  }


}
