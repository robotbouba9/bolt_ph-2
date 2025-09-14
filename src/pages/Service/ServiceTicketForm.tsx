import React from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useServiceStore } from '@/stores/useServiceStore'
import type { ServiceTicket } from '@/types'

interface ServiceTicketFormProps {
  ticket?: ServiceTicket | null
  onSubmit: () => void
  onCancel: () => void
}

interface ServiceTicketFormData {
  customerId: string
  deviceType: string
  brand: string
  model: string
  imei: string
  problem: string
  estimatedCost: number
  priority: ServiceTicket['priority']
  warrantyDays: number
}

export function ServiceTicketForm({ ticket, onSubmit, onCancel }: ServiceTicketFormProps) {
  const { addTicket, updateTicket } = useServiceStore()
  
  const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm<ServiceTicketFormData>({
    defaultValues: ticket ? {
      customerId: ticket.customerId,
      deviceType: ticket.deviceType,
      brand: ticket.brand,
      model: ticket.model,
      imei: ticket.imei || '',
      problem: ticket.problem,
      estimatedCost: ticket.estimatedCost,
      priority: ticket.priority,
      warrantyDays: ticket.warrantyDays
    } : {
      customerId: '',
      deviceType: '',
      brand: '',
      model: '',
      imei: '',
      problem: '',
      estimatedCost: 0,
      priority: 'medium',
      warrantyDays: 90
    }
  })

  const onFormSubmit = (data: ServiceTicketFormData) => {
    if (ticket) {
      updateTicket(ticket.id, {
        ...data,
        actualCost: data.estimatedCost // Initially set actual cost to estimated
      })
    } else {
      addTicket({
        ...data,
        actualCost: 0,
        status: 'received',
        assignedTechnicianId: undefined,
        partsUsed: [],
        beforeImages: [],
        afterImages: [],
        estimatedCompletionAt: undefined,
        completedAt: undefined,
        deliveredAt: undefined
      })
    }
    onSubmit()
  }

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        {/* Device Information */}
        <Card>
          <CardHeader>
            <CardTitle>معلومات الجهاز</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="deviceType">نوع الجهاز *</Label>
              <Input
                id="deviceType"
                {...register('deviceType', { required: 'نوع الجهاز مطلوب' })}
                placeholder="مثال: هاتف ذكي"
              />
              {errors.deviceType && (
                <p className="text-sm text-red-500">{errors.deviceType.message}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="brand">العلامة التجارية *</Label>
                <Input
                  id="brand"
                  {...register('brand', { required: 'العلامة التجارية مطلوبة' })}
                  placeholder="مثال: Apple"
                />
                {errors.brand && (
                  <p className="text-sm text-red-500">{errors.brand.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="model">الموديل *</Label>
                <Input
                  id="model"
                  {...register('model', { required: 'الموديل مطلوب' })}
                  placeholder="مثال: iPhone 14"
                />
                {errors.model && (
                  <p className="text-sm text-red-500">{errors.model.message}</p>
                )}
              </div>
            </div>

            <div>
              <Label htmlFor="imei">رقم IMEI (اختياري)</Label>
              <Input
                id="imei"
                {...register('imei')}
                placeholder="123456789012345"
              />
            </div>
          </CardContent>
        </Card>

        {/* Service Information */}
        <Card>
          <CardHeader>
            <CardTitle>معلومات الصيانة</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="customerId">العميل *</Label>
              <Input
                id="customerId"
                {...register('customerId', { required: 'العميل مطلوب' })}
                placeholder="اختر العميل"
              />
              {errors.customerId && (
                <p className="text-sm text-red-500">{errors.customerId.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="priority">الأولوية</Label>
              <Select onValueChange={(value) => setValue('priority', value as ServiceTicket['priority'])}>
                <SelectTrigger>
                  <SelectValue placeholder="اختر الأولوية" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">منخفضة</SelectItem>
                  <SelectItem value="medium">متوسطة</SelectItem>
                  <SelectItem value="high">عالية</SelectItem>
                  <SelectItem value="urgent">عاجلة</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="estimatedCost">التكلفة المقدرة *</Label>
                <Input
                  id="estimatedCost"
                  type="number"
                  step="0.01"
                  {...register('estimatedCost', { 
                    required: 'التكلفة المقدرة مطلوبة',
                    min: { value: 0, message: 'التكلفة يجب أن تكون أكبر من صفر' }
                  })}
                  placeholder="0.00"
                />
                {errors.estimatedCost && (
                  <p className="text-sm text-red-500">{errors.estimatedCost.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="warrantyDays">مدة الضمان (أيام)</Label>
                <Input
                  id="warrantyDays"
                  type="number"
                  {...register('warrantyDays', { 
                    min: { value: 0, message: 'مدة الضمان يجب أن تكون أكبر من أو تساوي صفر' }
                  })}
                  placeholder="90"
                />
                {errors.warrantyDays && (
                  <p className="text-sm text-red-500">{errors.warrantyDays.message}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Problem Description */}
      <Card>
        <CardHeader>
          <CardTitle>وصف المشكلة</CardTitle>
        </CardHeader>
        <CardContent>
          <div>
            <Label htmlFor="problem">وصف تفصيلي للمشكلة *</Label>
            <Textarea
              id="problem"
              {...register('problem', { required: 'وصف المشكلة مطلوب' })}
              placeholder="اكتب وصفاً تفصيلياً للمشكلة..."
              className="min-h-[100px] resize-none"
            />
            {errors.problem && (
              <p className="text-sm text-red-500">{errors.problem.message}</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Form Actions */}
      <div className="flex items-center gap-4">
        <Button type="submit" className="min-w-[120px]">
          {ticket ? 'تحديث التذكرة' : 'إنشاء التذكرة'}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          إلغاء
        </Button>
      </div>
    </form>
  )
}