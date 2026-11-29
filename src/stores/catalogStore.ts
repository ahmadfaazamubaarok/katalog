import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Product, ProductFormData, DEFAULT_CATEGORIES } from '../types';
import { saveImagePermanently, deleteProductImages } from '../services/imageService';

const STORAGE_KEY = '@katalog_products_v1';
const CATEGORIES_STORAGE_KEY = '@katalog_categories_v1';

const INITIAL_CATEGORIES = DEFAULT_CATEGORIES.filter((c) => c !== 'Semua');

const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    name: 'Kaos Polos Cotton Combed 24s',
    category: 'Pakaian',
    price: 85000,
    stock: 24,
    description: 'Bahan 100% cotton combed 24s gramasi tebal namun tetap adem. Jahitan rantai standar distro, tidak melar setelah dicuci berkali-kali.\n\nPilihan Warna: Hitam, Putih, Sage Green, Navy.\nUkuran: M, L, XL, XXL.',
    images: [],
    primaryImageIndex: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod-2',
    name: 'Kopi Susu Gula Aren 1 Liter',
    category: 'Kuliner',
    price: 65000,
    stock: 12,
    description: 'Espresso robusta & arabica blend premium dipadukan dengan susu segar dan sirup gula aren murni khas Nusantara. Lebih nikmat disajikan dingin dengan es batu.\n\nTahan 4-5 hari di dalam lemari es.',
    images: [],
    primaryImageIndex: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod-3',
    name: 'Dompet Kartu Kulit Sapi Asli (Cardholder)',
    category: 'Aksesori',
    price: 120000,
    stock: 8,
    description: 'Handmade dari kulit sapi asli jenis crazy horse dengan tekstur vintage yang semakin mengkilap seiring waktu. Memiliki 6 slot kartu dan 1 slot utama uang kertas.',
    images: [],
    primaryImageIndex: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

interface CatalogState {
  products: Product[];
  categories: string[];
  isLoading: boolean;
  searchQuery: string;
  selectedCategory: string;
  loadProducts: () => Promise<void>;
  loadCategories: () => Promise<void>;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: string) => void;
  getProduct: (id: string) => Product | undefined;
  addProduct: (data: ProductFormData) => Promise<string>;
  updateProduct: (id: string, updates: Partial<ProductFormData>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  reorderProducts: (fromId: string, toId: string) => Promise<void>;
  // Category CRUD
  addCategory: (name: string) => Promise<boolean>;
  updateCategory: (oldName: string, newName: string) => Promise<boolean>;
  deleteCategory: (name: string) => Promise<boolean>;
  exportBackup: () => Promise<string>;
  importBackup: (backupJson: string) => Promise<boolean>;
}

export const useCatalogStore = create<CatalogState>((set, get) => ({
  products: [],
  categories: INITIAL_CATEGORIES,
  isLoading: true,
  searchQuery: '',
  selectedCategory: 'Semua',

  loadCategories: async () => {
    try {
      const stored = await AsyncStorage.getItem(CATEGORIES_STORAGE_KEY);
      if (stored) {
        set({ categories: JSON.parse(stored) });
      } else {
        await AsyncStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(INITIAL_CATEGORIES));
        set({ categories: INITIAL_CATEGORIES });
      }
    } catch {
      set({ categories: INITIAL_CATEGORIES });
    }
  },

  loadProducts: async () => {
    try {
      await get().loadCategories();
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const loaded: Product[] = JSON.parse(stored);
        set({ products: loaded, isLoading: false });
      } else {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_PRODUCTS));
        set({ products: INITIAL_PRODUCTS, isLoading: false });
      }
    } catch {
      set({ products: INITIAL_PRODUCTS, isLoading: false });
    }
  },

  setSearchQuery: (query: string) => set({ searchQuery: query }),
  setSelectedCategory: (category: string) => set({ selectedCategory: category }),

  getProduct: (id: string) => {
    return get().products.find((p) => p.id === id);
  },

  addProduct: async (data: ProductFormData) => {
    const newId = `prod-${Date.now()}`;
    const now = new Date().toISOString();

    const permanentImages: string[] = [];
    for (const imgUri of data.images) {
      const savedUri = await saveImagePermanently(imgUri, newId);
      permanentImages.push(savedUri);
    }

    const newProduct: Product = {
      id: newId,
      name: data.name.trim(),
      category: data.category || 'Lainnya',
      price: data.price || 0,
      stock: data.stock,
      description: data.description.trim(),
      images: permanentImages,
      primaryImageIndex: Math.min(data.primaryImageIndex || 0, Math.max(0, permanentImages.length - 1)),
      createdAt: now,
      updatedAt: now,
    };

    const updated = [newProduct, ...get().products];
    set({ products: updated });
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return newId;
  },

  updateProduct: async (id: string, updates: Partial<ProductFormData>) => {
    const current = get().products.find((p) => p.id === id);
    if (!current) return;

    let finalImages = current.images;
    if (updates.images) {
      const permanentImages: string[] = [];
      for (const imgUri of updates.images) {
        const savedUri = await saveImagePermanently(imgUri, id);
        permanentImages.push(savedUri);
      }
      finalImages = permanentImages;
    }

    const updated = get().products.map((p) => {
      if (p.id !== id) return p;
      return {
        ...p,
        ...updates,
        images: finalImages,
        primaryImageIndex: updates.primaryImageIndex !== undefined
          ? Math.min(updates.primaryImageIndex, Math.max(0, finalImages.length - 1))
          : p.primaryImageIndex,
        updatedAt: new Date().toISOString(),
      };
    });

    set({ products: updated });
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  },

  deleteProduct: async (id: string) => {
    await deleteProductImages(id);
    const updated = get().products.filter((p) => p.id !== id);
    set({ products: updated });
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  },

  reorderProducts: async (fromId: string, toId: string) => {
    const list = [...get().products];
    const fromIndex = list.findIndex((p) => p.id === fromId);
    const toIndex = list.findIndex((p) => p.id === toId);
    if (fromIndex === -1 || toIndex === -1 || fromIndex === toIndex) return;

    const [moved] = list.splice(fromIndex, 1);
    list.splice(toIndex, 0, moved);
    set({ products: list });
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  },

  // Category CRUD
  addCategory: async (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return false;
    if (get().categories.includes(trimmed)) return false;

    const nextCategories = [...get().categories, trimmed];
    set({ categories: nextCategories });
    await AsyncStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(nextCategories));
    return true;
  },

  updateCategory: async (oldName: string, newName: string) => {
    const trimmed = newName.trim();
    if (!trimmed || oldName === trimmed) return false;

    const nextCategories = get().categories.map((c) => (c === oldName ? trimmed : c));
    // Update products using the old category name
    const updatedProducts = get().products.map((p) =>
      p.category === oldName ? { ...p, category: trimmed } : p
    );

    set({ categories: nextCategories, products: updatedProducts });
    await AsyncStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(nextCategories));
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedProducts));
    return true;
  },

  deleteCategory: async (name: string) => {
    if (get().categories.length <= 1) return false;
    const nextCategories = get().categories.filter((c) => c !== name);
    // Move affected products to the first available category or 'Lainnya'
    const fallbackCategory = nextCategories[0] || 'Lainnya';
    const updatedProducts = get().products.map((p) =>
      p.category === name ? { ...p, category: fallbackCategory } : p
    );

    set({
      categories: nextCategories,
      products: updatedProducts,
      selectedCategory: get().selectedCategory === name ? 'Semua' : get().selectedCategory,
    });
    await AsyncStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(nextCategories));
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedProducts));
    return true;
  },

  exportBackup: async () => {
    const data = {
      appName: 'Katalog',
      version: 1,
      exportedAt: new Date().toISOString(),
      categories: get().categories,
      products: get().products,
    };
    return JSON.stringify(data, null, 2);
  },

  importBackup: async (backupJson: string) => {
    try {
      const parsed = JSON.parse(backupJson);
      if (parsed && Array.isArray(parsed.products)) {
        set({ products: parsed.products });
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(parsed.products));
        if (Array.isArray(parsed.categories)) {
          set({ categories: parsed.categories });
          await AsyncStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(parsed.categories));
        }
        return true;
      }
      return false;
    } catch {
      return false;
    }
  },
}));
