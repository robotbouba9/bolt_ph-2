import { create } from 'zustand'
import { Product, StockItem } from '@/types'

interface ProductState {
  products: Product[]
  stockItems: StockItem[]
  isLoading: boolean
  addProduct: (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => void
  updateProduct: (id: string, product: Partial<Product>) => void
  deleteProduct: (id: string) => void
  getProduct: (id: string) => Product | undefined
  searchProducts: (query: string) => Product[]
  getLowStockProducts: () => Product[]
}

// Mock products data
const mockProducts: Product[] = [
  {
    id: '1',
    name: 'iPhone 15 Pro',
    brand: 'Apple',
    model: '15 Pro',
    category: 'هواتف ذكية',
    sku: 'IP15P-001',
    barcode: '1234567890123',
    costPrice: 800,
    sellingPrice: 1200,
    minStock: 5,
    maxStock: 50,
    currentStock: 12,
    description: 'هاتف آيفون 15 برو بتقنية متطورة',
    images: ['https://images.pexels.com/photos/699122/pexels-photo-699122.jpeg?auto=compress&cs=tinysrgb&w=300'],
    variants: [
      { id: '1', productId: '1', name: 'اللون', value: 'أزرق', priceAdjustment: 0, stockQuantity: 6, sku: 'IP15P-001-BLU', barcode: '1234567890124' },
      { id: '2', productId: '1', name: 'اللون', value: 'أسود', priceAdjustment: 0, stockQuantity: 6, sku: 'IP15P-001-BLK', barcode: '1234567890125' }
    ],
    isActive: true,
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date()
  },
  {
    id: '2',
    name: 'Samsung Galaxy S24',
    brand: 'Samsung',
    model: 'Galaxy S24',
    category: 'هواتف ذكية',
    sku: 'SGS24-001',
    barcode: '1234567890126',
    costPrice: 600,
    sellingPrice: 900,
    minStock: 8,
    maxStock: 40,
    currentStock: 25,
    description: 'هاتف سامسونج جالاكسي S24',
    images: ['https://images.pexels.com/photos/607812/pexels-photo-607812.jpeg?auto=compress&cs=tinysrgb&w=300'],
    variants: [],
    isActive: true,
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date()
  },
  {
    id: '3',
    name: 'شاحن لاسلكي سريع',
    brand: 'Anker',
    model: 'PowerWave 15',
    category: 'إكسسوارات',
    sku: 'ANK-PWW15',
    barcode: '1234567890127',
    costPrice: 25,
    sellingPrice: 45,
    minStock: 20,
    maxStock: 100,
    currentStock: 18,
    description: 'شاحن لاسلكي سريع 15 واط',
    images: ['https://images.pexels.com/photos/4526449/pexels-photo-4526449.jpeg?auto=compress&cs=tinysrgb&w=300'],
    variants: [],
    isActive: true,
    createdAt: new Date('2024-01-08'),
    updatedAt: new Date()
  },
  {
    id: '4',
    name: 'كفر حماية شفاف',
    brand: 'Spigen',
    model: 'Clear Case',
    category: 'إكسسوارات',
    sku: 'SPG-CC001',
    barcode: '1234567890128',
    costPrice: 8,
    sellingPrice: 20,
    minStock: 30,
    maxStock: 200,
    currentStock: 85,
    description: 'كفر حماية شفاف متين',
    images: ['https://images.pexels.com/photos/788946/pexels-photo-788946.jpeg?auto=compress&cs=tinysrgb&w=300'],
    variants: [],
    isActive: true,
    createdAt: new Date('2024-01-05'),
    updatedAt: new Date()
  }
]

export const useProductStore = create<ProductState>((set, get) => ({
  products: mockProducts,
  stockItems: [],
  isLoading: false,

  addProduct: (productData) => {
    const newProduct: Product = {
      ...productData,
      id: Math.random().toString(36).substring(7),
      createdAt: new Date(),
      updatedAt: new Date()
    }
    set(state => ({ products: [...state.products, newProduct] }))
  },

  updateProduct: (id, productData) => {
    set(state => ({
      products: state.products.map(p =>
        p.id === id ? { ...p, ...productData, updatedAt: new Date() } : p
      )
    }))
  },

  deleteProduct: (id) => {
    set(state => ({
      products: state.products.filter(p => p.id !== id)
    }))
  },

  getProduct: (id) => {
    return get().products.find(p => p.id === id)
  },

  searchProducts: (query) => {
    const { products } = get()
    if (!query) return products
    
    return products.filter(p =>
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.brand.toLowerCase().includes(query.toLowerCase()) ||
      p.model.toLowerCase().includes(query.toLowerCase()) ||
      p.sku.toLowerCase().includes(query.toLowerCase()) ||
      p.barcode?.includes(query)
    )
  },

  getLowStockProducts: () => {
    const { products } = get()
    return products.filter(p => p.currentStock <= p.minStock)
  }
}))