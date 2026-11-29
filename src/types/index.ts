export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stock?: number;
  description: string;
  images: string[];
  primaryImageIndex: number;
  createdAt: string;
  updatedAt: string;
}

export type ProductCategory =
  | 'Semua'
  | 'Pakaian'
  | 'Kuliner'
  | 'Elektronik'
  | 'Kecantikan'
  | 'Aksesori'
  | 'Lainnya';

export const DEFAULT_CATEGORIES: string[] = [
  'Semua',
  'Pakaian',
  'Kuliner',
  'Elektronik',
  'Kecantikan',
  'Aksesori',
  'Lainnya',
];

export interface ProductFormData {
  name: string;
  category: string;
  price: number;
  stock?: number;
  description: string;
  images: string[];
  primaryImageIndex: number;
}
