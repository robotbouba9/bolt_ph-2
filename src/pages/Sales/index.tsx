import React, { useState, useEffect } from 'react'
import { Plus, Search, Trash2, ShoppingCart, CreditCard, DollarSign, Smartphone, User, Receipt, Calculator, Percent, Gift, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useProductStore } from '@/stores/useProductStore'
import { useSalesStore } from '@/stores/useSalesStore'
import { formatCurrency } from '@/lib/utils'
import { PaymentDialog } from './PaymentDialog'
import { BarcodeScanner } from '@/components/BarcodeScanner'
import { PrintReceipt } from '@/components/PrintReceipt'
import { CustomerSelector } from './CustomerSelector'
import { useToast } from '@/hooks/use-toast'
import type { Product, SaleItem, Customer } from '@/types'

export function Sales() {
  const { toast } = useToast()
  const { products, searchProducts } = useProductStore()
  const { currentCart, currentCustomer, addToCart, removeFromCart, updateCartItem, clearCart, setCurrentCustomer } = useSalesStore()
  
  const [searchQuery, setSearchQuery] = useState('')
  const [isPaymentOpen, setIsPaymentOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [customPrice, setCustomPrice] = useState<number | null>(null)
  const [discount, setDiscount] = useState(0)
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed'>('percentage')
  const [imei, setImei] = useState('')
  const [isScannerOpen, setIsScannerOpen] = useState(false)
  const [isCustomerSelectorOpen, setIsCustomerSelectorOpen] = useState(false)
  const [lastSale, setLastSale] = useState<any>(null)
  const [quickSaleMode, setQuickSaleMode] = useState(false)
  
  const filteredProducts = searchQuery ? searchProducts(searchQuery) : products.slice(0, 12)
  
  // حساب الإجماليات
  const subtotal = currentCart.reduce((sum, item) => sum + item.totalPrice, 0)
  const discountAmount = discountType === 'percentage' 
    ? (subtotal * discount) / 100 
    : Math.min(discount, subtotal)
  const afterDiscount = subtotal - discountAmount
  const taxAmount = afterDiscount * 0.15 // 15% VAT
  const total = afterDiscount + taxAmount
  const cartItemsCount = currentCart.reduce((sum, item) => sum + item.quantity, 0)

  // اختصارات لوحة المفاتيح
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case 'f':
            e.preventDefault()
            document.getElementById('search-input')?.focus()
            break
          case 'b':
            e.preventDefault()
            setIsScannerOpen(true)
            break
          case 'Enter':
            e.preventDefault()
            if (currentCart.length > 0) {
              setIsPaymentOpen(true)
            }
            break
          case 'Escape':
            e.preventDefault()
            clearCart()
            break
        }
      }
    }

    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [currentCart.length, clearCart])

  const handleAddToCart = (product: Product, customQuantity?: number, customPriceOverride?: number) => {
    const qty = customQuantity || quantity
    const unitPrice = customPriceOverride || customPrice || product.sellingPrice
    
    if (qty > product.currentStock) {
      toast({
        title: "مخزون غير كافي",
        description: `المتوفر فقط ${product.currentStock} قطعة`,
        variant: "destructive"
      })
      return
    }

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
    
    // إعادة تعيين النموذج
    setSelectedProduct(null)
    setQuantity(1)
    setCustomPrice(null)
    setImei('')
    
    toast({
      title: "تم إضافة المنتج",
      description: `${product.name} - الكمية: ${qty}`,
    })
  }

  const handleQuickAdd = (product: Product) => {
    if (quickSaleMode) {
      handleAddToCart(product, 1)
    } else {
      if (product.category === 'هواتف ذكية') {
        setSelectedProduct(product)
      } else {
        handleAddToCart(product, 1)
      }
    }
  }

  const handleRemoveItem = (itemId: string) => {
    removeFromCart(itemId)
    toast({
      title: "تم حذف المنتج",
      description: "تم حذف المنتج من السلة",
    })
  }

  const handleQuantityChange = (itemId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeFromCart(itemId)
      return
    }
    
    const item = currentCart.find(i => i.id === itemId)
    if (item) {
      const product = getProductById(item.productId)
      if (product && newQuantity > product.currentStock) {
        toast({
          title: "مخزون غير كافي",
          description: `المتوفر فقط ${product.currentStock} قطعة`,
          variant: "destructive"
        })
        return
      }
      
      updateCartItem(itemId, {
        quantity: newQuantity,
        totalPrice: item.unitPrice * newQuantity
      })
    }
  }

  const handleBarcodeScanned = (barcode: string) => {
    const product = products.find(p => p.barcode === barcode || p.sku === barcode)
    if (product) {
      handleQuickAdd(product)
      setSearchQuery('')
    } else {
      toast({
        title: "منتج غير موجود",
        description: "لم يتم العثور على منتج بهذا الباركود",
        variant: "destructive"
      })
    }
  }

  const getProductById = (id: string) => products.find(p => p.id === id)

  const handleCustomerSelect = (customer: Customer) => {
    setCurrentCustomer(customer)
    setIsCustomerSelectorOpen(false)
    toast({
      title: "تم اختيار العميل",
      description: customer.name,
    })
  }

  const applyDiscount = () => {
    if (discount < 0) {
      toast({
        title: "خطأ في الخصم",
        description: "قيمة الخصم يجب أن تكون أكبر من صفر",
        variant: "destructive"
      })
      return
    }
    
    if (discountType === 'percentage' && discount > 100) {
      toast({
        title: "خطأ في الخصم",
        description: "نسبة الخصم لا يمكن أن تزيد عن 100%",
        variant: "destructive"
      })
      return
    }
    
    if (discountType === 'fixed' && discount > subtotal) {
      toast({
        title: "خطأ في الخصم",
        description: "قيمة الخصم لا يمكن أن تزيد عن إجمالي الفاتورة",
        variant: "destructive"
      })
      return
    }

    toast({
      title: "تم تطبيق الخصم",
      description: `خصم ${discountType === 'percentage' ? discount + '%' : formatCurrency(discount, 'SAR')}`,
    })
  }

  return (
    <div className="h-full flex gap-4 p-4">
      {/* Left Panel - Products */}
      <div className="flex-1 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">نظام المبيعات</h1>
            <p className="text-muted-foreground">إدارة المبيعات ونقطة البيع</p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={quickSaleMode ? "default" : "outline"}
              onClick={() => setQuickSaleMode(!quickSaleMode)}
              size="sm"
            >
              <Calculator className="h-4 w-4 mr-2" />
              البيع السريع
            </Button>
            <Button
              variant="outline"
              onClick={() => setIsScannerOpen(true)}
              size="sm"
            >
              <Search className="h-4 w-4 mr-2" />
              مسح الباركود
            </Button>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="search-input"
            placeholder="البحث بالاسم، SKU، أو الباركود... (Ctrl+F)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            dir="rtl"
          />
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 max-h-[calc(100vh-280px)] overflow-y-auto">
          {filteredProducts.map((product) => (
            <Card 
              key={product.id} 
              className={`cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-[1.02] ${
                product.currentStock === 0 ? 'opacity-50' : ''
              }`}
              onClick={() => handleQuickAdd(product)}
            >
              <CardContent className="p-3">
                <div className="space-y-2">
                  <div className="aspect-square rounded-lg bg-muted flex items-center justify-center overflow-hidden">
                    {product.images.length > 0 ? (
                      <img 
                        src={product.images[0]} 
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Smartphone className="h-8 w-8 text-muted-foreground" />
                    )}
                  </div>
                  
                  <div className="space-y-1">
                    <h3 className="font-semibold text-sm line-clamp-2">{product.name}</h3>
                    <p className="text-xs text-muted-foreground">{product.brand}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-primary">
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
        {/* Customer Selection */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <Label className="font-medium">العميل</Label>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsCustomerSelectorOpen(true)}
              >
                <Users className="h-4 w-4 mr-2" />
                اختيار عميل
              </Button>
            </div>
            {currentCustomer ? (
              <div className="flex items-center gap-2 p-2 bg-muted rounded-lg">
                <User className="h-4 w-4" />
                <div className="flex-1">
                  <p className="font-medium text-sm">{currentCustomer.name}</p>
                  <p className="text-xs text-muted-foreground">{currentCustomer.phone}</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setCurrentCustomer(null)}
                >
                  ×
                </Button>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">لم يتم اختيار عميل</p>
            )}
          </CardContent>
        </Card>

        {/* Cart */}
        <Card className="flex-1">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingCart className="h-5 w-5" />
                <span>السلة ({cartItemsCount})</span>
              </div>
              {currentCart.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearCart}
                  className="text-red-500 hover:text-red-700"
                >
                  مسح الكل
                </Button>
              )}
            </CardTitle>
          </CardHeader>
          
          <CardContent className="space-y-4">
            {/* Cart Items */}
            <div className="space-y-2 max-h-64 overflow-y-auto">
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
                    <div key={item.id} className="p-2 border rounded-lg space-y-2">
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
                          size="sm"
                          onClick={() => handleRemoveItem(item.id)}
                          className="text-red-500 hover:text-red-700 p-1"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                            className="h-6 w-6 p-0"
                          >
                            -
                          </Button>
                          <span className="text-sm font-medium w-8 text-center">
                            {item.quantity}
                          </span>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                            className="h-6 w-6 p-0"
                          >
                            +
                          </Button>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-muted-foreground">
                            {formatCurrency(item.unitPrice, 'SAR')} × {item.quantity}
                          </p>
                          <p className="font-bold text-sm">
                            {formatCurrency(item.totalPrice, 'SAR')}
                          </p>
                        </div>
                      </div>
                    </div>
                  )
                })
              )}
            </div>

            {/* Discount Section */}
            {currentCart.length > 0 && (
              <div className="border-t pt-4 space-y-3">
                <div className="flex items-center gap-2">
                  <Percent className="h-4 w-4" />
                  <Label className="font-medium">الخصم</Label>
                </div>
                <div className="flex gap-2">
                  <Select value={discountType} onValueChange={(value: 'percentage' | 'fixed') => setDiscountType(value)}>
                    <SelectTrigger className="w-20">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="percentage">%</SelectItem>
                      <SelectItem value="fixed">ر.س</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input
                    type="number"
                    placeholder="0"
                    value={discount || ''}
                    onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                    className="flex-1"
                  />
                  <Button onClick={applyDiscount} size="sm">
                    تطبيق
                  </Button>
                </div>
              </div>
            )}

            {/* Cart Summary */}
            {currentCart.length > 0 && (
              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span>المجموع الفرعي:</span>
                  <span>{formatCurrency(subtotal, 'SAR')}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-sm text-green-600">
                    <span>الخصم:</span>
                    <span>-{formatCurrency(discountAmount, 'SAR')}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span>الضريبة (15%):</span>
                  <span>{formatCurrency(taxAmount, 'SAR')}</span>
                </div>
                <div className="flex justify-between text-lg font-bold border-t pt-2">
                  <span>الإجمالي:</span>
                  <span className="text-primary">{formatCurrency(total, 'SAR')}</span>
                </div>
                
                <div className="space-y-2 pt-2">
                  <Button 
                    className="w-full" 
                    onClick={() => setIsPaymentOpen(true)}
                    disabled={currentCart.length === 0}
                    size="lg"
                  >
                    <CreditCard className="h-4 w-4 mr-2" />
                    إتمام الدفع (Ctrl+Enter)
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

      {/* Product Detail Dialog */}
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
                <p className="text-sm text-muted-foreground">
                  المتوفر: {selectedProduct.currentStock} قطعة
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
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
                  <Label htmlFor="customPrice">سعر مخصص (اختياري)</Label>
                  <Input
                    id="customPrice"
                    type="number"
                    step="0.01"
                    placeholder={selectedProduct.sellingPrice.toString()}
                    value={customPrice || ''}
                    onChange={(e) => setCustomPrice(parseFloat(e.target.value) || null)}
                  />
                </div>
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
                  onClick={() => handleAddToCart(selectedProduct, quantity, customPrice || undefined)}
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
        cartTotal={total}
        onPaymentComplete={(saleId) => {
          setIsPaymentOpen(false)
          setLastSale({
            id: saleId,
            saleNumber: `SAL-2024-${Date.now()}`,
            items: currentCart,
            subtotal,
            discountAmount,
            taxAmount,
            total,
            paidAmount: total,
            changeAmount: 0,
            paymentMethod: { type: 'cash' },
            createdAt: new Date()
          })
          setDiscount(0)
        }}
      />

      {/* Customer Selector */}
      <CustomerSelector
        open={isCustomerSelectorOpen}
        onOpenChange={setIsCustomerSelectorOpen}
        onSelect={handleCustomerSelect}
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