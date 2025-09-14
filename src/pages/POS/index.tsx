import React, { useState } from 'react'
import { Plus, Search, Trash2, ShoppingCart, CreditCard, DollarSign, Smartphone, User, Receipt } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { useProductStore } from '@/stores/useProductStore'
import { useSalesStore } from '@/stores/useSalesStore'
import { formatCurrency } from '@/lib/utils'
import { PaymentDialog } from './PaymentDialog'
import { BarcodeScanner } from '@/components/BarcodeScanner'
import { PrintReceipt } from '@/components/PrintReceipt'
import type { Product, SaleItem } from '@/types'

export function POS() {
  const { products, searchProducts } = useProductStore()
  const { currentCart, currentCustomer, addToCart, removeFromCart, updateCartItem, clearCart } = useSalesStore()
  const [searchQuery, setSearchQuery] = useState('')
  const [isPaymentOpen, setIsPaymentOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [imei, setImei] = useState('')
  const [isScannerOpen, setIsScannerOpen] = useState(false)
  const [lastSale, setLastSale] = useState<any>(null)
  
  const filteredProducts = searchQuery ? searchProducts(searchQuery) : products.slice(0, 20)
  const cartTotal = currentCart.reduce((sum, item) => sum + item.totalPrice, 0)
  const cartItemsCount = currentCart.reduce((sum, item) => sum + item.quantity, 0)

  const handleAddToCart = (product: Product, customQuantity?: number) => {
    const qty = customQuantity || 1
    const unitPrice = product.sellingPrice
    const newItem: Omit<SaleItem, 'id'> = {
      productId: product.id,
      stockItemId: `stock-${product.id}-${Date.now()}`,
      quantity: qty,
      unitPrice,
      discountAmount: 0,
      totalPrice: unitPrice * qty,
      imei: imei || undefined
    }
    
    addToCart(newItem)
    setSelectedProduct(null)
    setQuantity(1)
    setImei('')
  }

  const handleRemoveItem = (itemId: string) => {
    removeFromCart(itemId)
  }

  const handleQuantityChange = (itemId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeFromCart(itemId)
      return
    }
    
    const item = currentCart.find(i => i.id === itemId)
    if (item) {
      updateCartItem(itemId, {
        quantity: newQuantity,
        totalPrice: item.unitPrice * newQuantity
      })
    }
  }

  const handleBarcodeScanned = (barcode: string) => {
    const product = products.find(p => p.barcode === barcode || p.sku === barcode)
    if (product) {
      if (product.category === 'هواتف ذكية') {
        setSelectedProduct(product)
      } else {
        handleAddToCart(product)
      }
    } else {
      alert('لم يتم العثور على منتج بهذا الباركود')
    }
  }
  const getProductById = (id: string) => products.find(p => p.id === id)

  return (
    <div className="h-full flex gap-6">
      {/* Left Panel - Products */}
      <div className="flex-1 space-y-4">
        <div>
          <h1 className="text-2xl font-bold">نقطة البيع</h1>
          <p className="text-muted-foreground">اختر المنتجات لإضافتها إلى السلة</p>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="البحث بالاسم، SKU، أو الباركود..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            dir="rtl"
          />
          <Button
            variant="outline"
            size="icon"
            className="absolute right-2 top-1/2 -translate-y-1/2"
            onClick={() => setIsScannerOpen(true)}
          >
            <Search className="h-4 w-4" />
          </Button>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 max-h-[calc(100vh-240px)] overflow-y-auto">
          {filteredProducts.map((product) => (
            <Card 
              key={product.id} 
              className="cursor-pointer hover:shadow-md transition-all duration-200 hover:scale-[1.02]"
              onClick={() => {
                if (product.category === 'هواتف ذكية') {
                  setSelectedProduct(product)
                } else {
                  handleAddToCart(product)
                }
              }}
            >
              <CardContent className="p-4">
                <div className="space-y-3">
                  <div className="aspect-square rounded-lg bg-muted flex items-center justify-center overflow-hidden">
                    {product.images.length > 0 ? (
                      <img 
                        src={product.images[0]} 
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Smartphone className="h-12 w-12 text-muted-foreground" />
                    )}
                  </div>
                  
                  <div className="space-y-1">
                    <h3 className="font-semibold text-sm">{product.name}</h3>
                    <p className="text-xs text-muted-foreground">{product.brand}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-bold text-primary">
                        {formatCurrency(product.sellingPrice, 'SAR')}
                      </span>
                      <Badge 
                        variant={product.currentStock > 0 ? 'success' : 'destructive'}
                        className="text-xs"
                      >
                        {product.currentStock}
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Right Panel - Cart */}
      <div className="w-96 space-y-4">
        <Card className="h-full flex flex-col">
          <CardHeader className="flex-shrink-0">
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5" />
              السلة ({cartItemsCount} منتج)
            </CardTitle>
          </CardHeader>
          
          <CardContent className="flex-1 flex flex-col p-4">
            {/* Customer Info */}
            {currentCustomer && (
              <div className="mb-4 p-3 bg-muted rounded-lg">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  <span className="font-medium">{currentCustomer.name}</span>
                </div>
                <p className="text-sm text-muted-foreground">{currentCustomer.phone}</p>
              </div>
            )}

            {/* Cart Items */}
            <div className="flex-1 space-y-2 overflow-y-auto">
              {currentCart.length === 0 ? (
                <div className="text-center py-8">
                  <ShoppingCart className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                  <p className="text-muted-foreground">السلة فارغة</p>
                  <p className="text-sm text-muted-foreground">اختر منتجات لإضافتها</p>
                </div>
              ) : (
                currentCart.map((item) => {
                  const product = getProductById(item.productId)
                  if (!product) return null
                  
                  return (
                    <div key={item.id} className="p-3 border rounded-lg space-y-2">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="font-medium text-sm">{product.name}</h4>
                          <p className="text-xs text-muted-foreground">{product.brand}</p>
                          {item.imei && (
                            <p className="text-xs text-blue-600 font-mono">IMEI: {item.imei}</p>
                          )}
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => handleRemoveItem(item.id)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                          >
                            -
                          </Button>
                          <span className="text-sm font-medium w-8 text-center">
                            {item.quantity}
                          </span>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                          >
                            +
                          </Button>
                        </div>
                        <span className="font-bold">
                          {formatCurrency(item.totalPrice, 'SAR')}
                        </span>
                      </div>
                    </div>
                  )
                })
              )}
            </div>

            {/* Cart Summary */}
            {currentCart.length > 0 && (
              <div className="border-t pt-4 mt-4 space-y-3">
                <div className="flex justify-between">
                  <span>المجموع الفرعي:</span>
                  <span>{formatCurrency(cartTotal, 'SAR')}</span>
                </div>
                <div className="flex justify-between">
                  <span>الضريبة (15%):</span>
                  <span>{formatCurrency(cartTotal * 0.15, 'SAR')}</span>
                </div>
                <div className="flex justify-between text-lg font-bold border-t pt-2">
                  <span>الإجمالي:</span>
                  <span>{formatCurrency(cartTotal * 1.15, 'SAR')}</span>
                </div>
                
                <div className="space-y-2">
                  <Button 
                    className="w-full" 
                    onClick={() => setIsPaymentOpen(true)}
                    disabled={currentCart.length === 0}
                  >
                    <CreditCard className="h-4 w-4 mr-2" />
                    إتمام الدفع
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={clearCart}
                    disabled={currentCart.length === 0}
                  >
                    إلغاء السلة
                  </Button>
                  {lastSale && (
                    <PrintReceipt
                      sale={lastSale}
                      storeName="متجر الهواتف"
                      storeAddress="الرياض، المملكة العربية السعودية"
                      storePhone="+966501234567"
                    />
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Product Detail Dialog (for phones with IMEI) */}
      <Dialog open={!!selectedProduct} onOpenChange={() => setSelectedProduct(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>تفاصيل المنتج</DialogTitle>
          </DialogHeader>
          
          {selectedProduct && (
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold">{selectedProduct.name}</h3>
                <p className="text-sm text-muted-foreground">
                  {selectedProduct.brand} {selectedProduct.model}
                </p>
                <p className="text-lg font-bold text-primary mt-2">
                  {formatCurrency(selectedProduct.sellingPrice, 'SAR')}
                </p>
              </div>

              <div>
                <Label htmlFor="quantity">الكمية</Label>
                <Input
                  id="quantity"
                  type="number"
                  min="1"
                  max={selectedProduct.currentStock}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                />
              </div>

              <div>
                <Label htmlFor="imei">رقم IMEI (اختياري)</Label>
                <Input
                  id="imei"
                  placeholder="123456789012345"
                  value={imei}
                  onChange={(e) => setImei(e.target.value)}
                />
              </div>

              <div className="flex gap-2">
                <Button 
                  onClick={() => handleAddToCart(selectedProduct, quantity)}
                  className="flex-1"
                  disabled={quantity > selectedProduct.currentStock}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  إضافة للسلة
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setSelectedProduct(null)}
                >
                  إلغاء
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Payment Dialog */}
      <PaymentDialog
        open={isPaymentOpen}
        onOpenChange={setIsPaymentOpen}
        cartTotal={cartTotal * 1.15}
        onPaymentComplete={(saleId) => {
          setIsPaymentOpen(false)
          // Mock sale data for receipt
          setLastSale({
            id: saleId,
            saleNumber: `SAL-2024-${Date.now()}`,
            items: currentCart,
            subtotal: cartTotal,
            taxAmount: cartTotal * 0.15,
            total: cartTotal * 1.15,
            paidAmount: cartTotal * 1.15,
            changeAmount: 0,
            paymentMethod: { type: 'cash' },
            createdAt: new Date()
          })
        }}
      />

      {/* Barcode Scanner */}
      <BarcodeScanner
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onScan={handleBarcodeScanned}
      />
    </div>
  )
}