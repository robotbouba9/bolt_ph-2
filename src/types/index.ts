export interface User {
  id: string
  username: string
  email: string
  firstName: string
  lastName: string
  role: Role
  isActive: boolean
  createdAt: Date
  lastLogin?: Date
}

export interface Role {
  id: string
  name: string
  permissions: Permission[]
}

export interface Permission {
  id: string
  name: string
  resource: string
  action: string
}

export interface Product {
  id: string
  name: string
  brand: string
  model: string
  category: string
  sku: string
  barcode?: string
  costPrice: number
  sellingPrice: number
  minStock: number
  maxStock: number
  currentStock: number
  description?: string
  images: string[]
  variants: ProductVariant[]
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

export interface ProductVariant {
  id: string
  productId: string
  name: string
  value: string
  priceAdjustment: number
  stockQuantity: number
  sku: string
  barcode?: string
}

export interface StockItem {
  id: string
  productId: string
  variantId?: string
  imei?: string
  serialNumber?: string
  status: 'available' | 'sold' | 'reserved' | 'damaged' | 'returned'
  purchasePrice: number
  sellingPrice: number
  supplierId?: string
  warrantyUntil?: Date
  createdAt: Date
}

export interface Customer {
  id: string
  name: string
  phone: string
  email?: string
  address?: string
  dateOfBirth?: Date
  totalSpent: number
  totalVisits: number
  lastVisit?: Date
  loyaltyPoints: number
  isVip: boolean
  createdAt: Date
}

export interface Supplier {
  id: string
  name: string
  contactPerson: string
  phone: string
  email?: string
  address?: string
  paymentTerms: string
  creditLimit: number
  currentBalance: number
  isActive: boolean
  createdAt: Date
}

export interface Sale {
  id: string
  saleNumber: string
  customerId?: string
  userId: string
  items: SaleItem[]
  subtotal: number
  discountAmount: number
  taxAmount: number
  total: number
  paidAmount: number
  changeAmount: number
  paymentMethod: PaymentMethod
  paymentStatus: 'pending' | 'paid' | 'partial' | 'refunded'
  status: 'draft' | 'completed' | 'cancelled' | 'returned'
  notes?: string
  createdAt: Date
  completedAt?: Date
}

export interface SaleItem {
  id: string
  productId: string
  variantId?: string
  stockItemId: string
  quantity: number
  unitPrice: number
  discountAmount: number
  totalPrice: number
  imei?: string
  serialNumber?: string
}

export interface PaymentMethod {
  type: 'cash' | 'card' | 'bank_transfer' | 'digital_wallet'
  details?: string
  referenceNumber?: string
}

export interface ServiceTicket {
  id: string
  ticketNumber: string
  customerId: string
  deviceType: string
  brand: string
  model: string
  imei?: string
  problem: string
  diagnosis?: string
  estimatedCost: number
  actualCost: number
  status: 'received' | 'diagnosing' | 'waiting_parts' | 'in_repair' | 'completed' | 'delivered' | 'cancelled'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  assignedTechnicianId?: string
  partsUsed: ServicePart[]
  beforeImages: string[]
  afterImages: string[]
  customerSignature?: string
  warrantyDays: number
  receivedAt: Date
  estimatedCompletionAt?: Date
  completedAt?: Date
  deliveredAt?: Date
}

export interface ServicePart {
  id: string
  productId: string
  quantity: number
  unitPrice: number
  totalPrice: number
}

export interface DashboardStats {
  todaySales: number
  todayTransactions: number
  monthSales: number
  monthTransactions: number
  lowStockProducts: number
  activeServiceTickets: number
  totalCustomers: number
  totalProducts: number
}

export interface SalesChartData {
  date: string
  sales: number
  transactions: number
}

export interface TopProduct {
  id: string
  name: string
  quantitySold: number
  revenue: number
}