import { create } from 'zustand'
import { Sale, SaleItem, Customer } from '@/types'

interface SalesState {
  sales: Sale[]
  customers: Customer[]
  currentCart: SaleItem[]
  currentCustomer: Customer | null
  isLoading: boolean
  addToCart: (item: Omit<SaleItem, 'id'>) => void
  removeFromCart: (itemId: string) => void
  updateCartItem: (itemId: string, updates: Partial<SaleItem>) => void
  clearCart: () => void
  setCurrentCustomer: (customer: Customer | null) => void
  completeSale: (paymentMethod: any, paidAmount: number) => string
  getSales: () => Sale[]
  getTodayStats: () => { sales: number; transactions: number }
}

// Mock customers
const mockCustomers: Customer[] = [
  {
    id: '1',
    name: 'عبدالله أحمد',
    phone: '+966501234567',
    email: 'abdullah@example.com',
    address: 'الرياض، المملكة العربية السعودية',
    totalSpent: 2500,
    totalVisits: 8,
    lastVisit: new Date('2024-01-15'),
    loyaltyPoints: 250,
    isVip: true,
    createdAt: new Date('2023-06-15')
  },
  {
    id: '2',
    name: 'فاطمة محمد',
    phone: '+966507654321',
    email: 'fatima@example.com',
    address: 'جدة، المملكة العربية السعودية',
    totalSpent: 1800,
    totalVisits: 5,
    lastVisit: new Date('2024-01-10'),
    loyaltyPoints: 180,
    isVip: false,
    createdAt: new Date('2023-08-20')
  }
]

// Mock sales data
const mockSales: Sale[] = [
  {
    id: '1',
    saleNumber: 'SAL-2024-001',
    customerId: '1',
    userId: '1',
    items: [
      {
        id: '1',
        productId: '1',
        stockItemId: 'stock-1',
        quantity: 1,
        unitPrice: 1200,
        discountAmount: 0,
        totalPrice: 1200,
        imei: '123456789012345'
      }
    ],
    subtotal: 1200,
    discountAmount: 0,
    taxAmount: 180,
    total: 1380,
    paidAmount: 1380,
    changeAmount: 0,
    paymentMethod: { type: 'cash' },
    paymentStatus: 'paid',
    status: 'completed',
    createdAt: new Date('2024-01-15T10:30:00'),
    completedAt: new Date('2024-01-15T10:35:00')
  },
  {
    id: '2',
    saleNumber: 'SAL-2024-002',
    customerId: '2',
    userId: '1',
    items: [
      {
        id: '2',
        productId: '3',
        stockItemId: 'stock-3',
        quantity: 2,
        unitPrice: 45,
        discountAmount: 0,
        totalPrice: 90
      }
    ],
    subtotal: 90,
    discountAmount: 0,
    taxAmount: 13.5,
    total: 103.5,
    paidAmount: 103.5,
    changeAmount: 0,
    paymentMethod: { type: 'card' },
    paymentStatus: 'paid',
    status: 'completed',
    createdAt: new Date('2024-01-16T14:20:00'),
    completedAt: new Date('2024-01-16T14:25:00')
  }
]

export const useSalesStore = create<SalesState>((set, get) => ({
  sales: mockSales,
  customers: mockCustomers,
  currentCart: [],
  currentCustomer: null,
  isLoading: false,

  addToCart: (item) => {
    const newItem: SaleItem = {
      ...item,
      id: Math.random().toString(36).substring(7)
    }
    set(state => ({ currentCart: [...state.currentCart, newItem] }))
  },

  removeFromCart: (itemId) => {
    set(state => ({
      currentCart: state.currentCart.filter(item => item.id !== itemId)
    }))
  },

  updateCartItem: (itemId, updates) => {
    set(state => ({
      currentCart: state.currentCart.map(item =>
        item.id === itemId ? { ...item, ...updates } : item
      )
    }))
  },

  clearCart: () => {
    set({ currentCart: [], currentCustomer: null })
  },

  setCurrentCustomer: (customer) => {
    set({ currentCustomer: customer })
  },

  completeSale: (paymentMethod, paidAmount) => {
    const { currentCart, currentCustomer } = get()
    if (currentCart.length === 0) return ''

    const subtotal = currentCart.reduce((sum, item) => sum + item.totalPrice, 0)
    const taxAmount = subtotal * 0.15 // 15% VAT
    const total = subtotal + taxAmount
    const changeAmount = Math.max(0, paidAmount - total)

    const newSale: Sale = {
      id: Math.random().toString(36).substring(7),
      saleNumber: `SAL-2024-${String(get().sales.length + 1).padStart(3, '0')}`,
      customerId: currentCustomer?.id,
      userId: '1', // Current user
      items: [...currentCart],
      subtotal,
      discountAmount: 0,
      taxAmount,
      total,
      paidAmount,
      changeAmount,
      paymentMethod,
      paymentStatus: 'paid',
      status: 'completed',
      createdAt: new Date(),
      completedAt: new Date()
    }

    set(state => ({
      sales: [...state.sales, newSale],
      currentCart: [],
      currentCustomer: null
    }))

    return newSale.id
  },

  getSales: () => get().sales,

  getTodayStats: () => {
    const { sales } = get()
    const today = new Date()
    const todaySales = sales.filter(sale => {
      const saleDate = new Date(sale.createdAt)
      return saleDate.toDateString() === today.toDateString()
    })

    return {
      sales: todaySales.reduce((sum, sale) => sum + sale.total, 0),
      transactions: todaySales.length
    }
  }
}))