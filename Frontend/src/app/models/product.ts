export interface Product {
  id: number;
  name: string;
  category: string;
  stock?: number | null;
  status?: string | null;
  description?: string | null;
  photoUrls?: string[];
  price: number;
  createdAt: string;
}

export interface CreateProduct {
  name: string;
  category: string;
  description?: string;
  price: number;
  stock: number;
}

export interface LoginRequest {
  username: string;
  password: string;
}
