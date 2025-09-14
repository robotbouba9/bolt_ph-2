import React, { useState } from 'react'
import { CreditCard, DollarSign, Smartphone, Receipt, Calculator } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useSalesStore } from '@/stores/useSalesStore'
import { formatCurrency } from '@/lib/utils'
import { useToast } from '@/hooks/use-toast'
import type { PaymentMethod } from '@/types'

interface PaymentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  cartTotal: number
  onPaymentComplete: (saleId: string) => void
}

export function PaymentDialog({ open, onOpenChange, cartTotal, onPaymentComplete }: PaymentDialogProps) {
  const { toast } = useToast()
  const { completeSale } = useSalesStore()
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod['type']>('cash')
  const [paidAmount, setPaidAmount] = useState(cartTotal)
  const [reference, setReference] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)

  const changeAmount = Math.max(0, paidAmount - cartTotal)

  const paymentMethods = [
    { type: 'cash' as const, label: 'نقداً', icon: DollarSign, color: 'bg-green-100 text-green-700' },
    { type: 'card' as const, label: 'بطاقة', icon: CreditCard, color: 'bg-blue-100 text-blue-700' },
    { type: 'bank_transfer' as const, label: 'حوالة بنكية', icon: Smartphone, color: 'bg-purple-100 text-purple-700' },
    { type: 'digital_wallet' as const, label: 'محفظة رقمية', icon: Smartphone, color: 'bg-orange-100 text-orange-700' }
  ]

  const quickAmounts = [
    cartTotal,
    Math.ceil(cartTotal / 50) * 50, // Round up to nearest 50
    Math.ceil(cartTotal / 100) * 100, // Round up to nearest 100
    Math.ceil(cartTotal / 500) * 500, // Round up to nearest 500
  ].filter((amount, index, arr) => arr.indexOf(amount) === index) // Remove duplicates

  const handlePayment = async () => {
    if (paidAmount < cartTotal) {
      toast({
        title: "مبلغ غير كافي",
        description: "المبلغ المدفوع أقل من إجمالي الفاتورة",
        variant: "destructive"
      })
      return
    }

    setIsProcessing(true)

    try {
      const paymentMethod: PaymentMethod = {
        type: selectedMethod,
        referenceNumber: reference || undefined
      }

      const saleId = completeSale(paymentMethod, paidAmount)
      
      if (saleId) {
        toast({
          title: "تم إتمام البيع بنجاح",
          description: `رقم الفاتورة: SAL-2024-${Date.now()}`,
        })
        onPaymentComplete(saleId)
        onOpenChange(false)
        
        // Reset form
        setPaidAmount(0)
        setReference('')
        setSelectedMethod('cash')
      }
    } catch (error) {
      console.error('Payment failed:', error)
      toast({
        title: "خطأ في الدفع",
        description: "حدث خطأ أثناء معالجة الدفع",
        variant: "destructive"
      })
    } finally {
      setIsProcessing(false)
    }
  }

  React.useEffect(() => {
    if (open) {
      setPaidAmount(cartTotal)
      setReference('')
    }
  }, [open, cartTotal])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Receipt className="h-5 w-5" />
            إتمام عملية الدفع
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Order Summary */}
          <div className="p-4 bg-muted rounded-lg space-y-2">
            <div className="flex justify-between text-lg font-bold">
              <span>إجمالي الفاتورة:</span>
              <span className="text-primary">{formatCurrency(cartTotal, 'SAR')}</span>
            </div>
          </div>

          {/* Payment Methods */}
          <div>
            <Label className="text-base font-medium">طريقة الدفع</Label>
            <div className="grid grid-cols-2 gap-2 mt-2">
              {paymentMethods.map((method) => (
                <Card
                  key={method.type}
                  className={`cursor-pointer transition-all duration-200 ${
                    selectedMethod === method.type 
                      ? 'ring-2 ring-primary' 
                      : 'hover:shadow-md'
                  }`}
                  onClick={() => setSelectedMethod(method.type)}
                >
                  <CardContent className="p-3 text-center">
                    <div className={`w-10 h-10 rounded-full ${method.color} flex items-center justify-center mx-auto mb-2`}>
                      <method.icon className="h-5 w-5" />
                    </div>
                    <p className="text-sm font-medium">{method.label}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Quick Amount Buttons */}
          {selectedMethod === 'cash' && (
            <div>
              <Label className="text-base font-medium">مبالغ سريعة</Label>
              <div className="grid grid-cols-2 gap-2 mt-2">
                {quickAmounts.map((amount) => (
                  <Button
                    key={amount}
                    variant={paidAmount === amount ? "default" : "outline"}
                    onClick={() => setPaidAmount(amount)}
                    className="text-sm"
                  >
                    {formatCurrency(amount, 'SAR')}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Payment Amount */}
          <div>
            <Label htmlFor="paidAmount">المبلغ المدفوع</Label>
            <div className="flex gap-2 mt-1">
              <Input
                id="paidAmount"
                type="number"
                step="0.01"
                min={cartTotal}
                value={paidAmount}
                onChange={(e) => setPaidAmount(parseFloat(e.target.value) || 0)}
                className="flex-1"
              />
              <Button
                variant="outline"
                onClick={() => setPaidAmount(cartTotal)}
                className="px-3"
              >
                <Calculator className="h-4 w-4" />
              </Button>
            </div>
            {paidAmount < cartTotal && (
              <p className="text-sm text-red-500 mt-1">
                المبلغ المدفوع أقل من إجمالي الفاتورة
              </p>
            )}
          </div>

          {/* Change Amount */}
          {selectedMethod === 'cash' && changeAmount > 0 && (
            <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex justify-between items-center">
                <span className="font-medium text-green-800">المبلغ المتبقي:</span>
                <Badge variant="success" className="text-base">
                  {formatCurrency(changeAmount, 'SAR')}
                </Badge>
              </div>
            </div>
          )}

          {/* Reference Number */}
          {selectedMethod !== 'cash' && (
            <div>
              <Label htmlFor="reference">رقم المرجع (اختياري)</Label>
              <Input
                id="reference"
                placeholder="رقم المعاملة أو المرجع"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                className="mt-1"
              />
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3">
            <Button
              onClick={handlePayment}
              disabled={paidAmount < cartTotal || isProcessing}
              className="flex-1"
              size="lg"
            >
              {isProcessing ? 'جاري المعالجة...' : 'إتمام الدفع'}
            </Button>
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isProcessing}
            >
              إلغاء
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}