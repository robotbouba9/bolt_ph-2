import React from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { Customer } from '@/types'

interface CustomerFormProps {
  customer?: Customer | null
  onSubmit: () => void
  onCancel: () => void
}

interface CustomerFormData {
  name: string
  phone: string
  email: string
  address: string
  isVip: boolean
}

export function CustomerForm({ customer, onSubmit, onCancel }: CustomerFormProps) {
  const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm<CustomerFormData>({
    defaultValues: customer ? {
      name: customer.name,
      phone: customer.phone,
      email: customer.email || '',
      address: customer.address || '',
      isVip: customer.isVip
    } : {
      name: '',
      phone: '',
      email: '',
      address: '',
      isVip: false
    }
  })

  const isVip = watch('isVip')

  const onFormSubmit = (data: CustomerFormData) => {
    // Here you would typically call an API or update the store
    console.log('Customer data:', data)
    onSubmit()
  }

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>معلومات العميل</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="name">الاسم الكامل *</Label>
            <Input
              id="name"
              {...register('name', { required: 'الاسم مطلوب' })}
              placeholder="أدخل اسم العميل"
            />
            {errors.name && (
              <p className="text-sm text-red-500">{errors.name.message}</p>
            )}
          </div>

          <div>
            <Label htmlFor="phone">رقم الهاتف *</Label>
            <Input
              id="phone"
              {...register('phone', { 
                required: 'رقم الهاتف مطلوب',
                pattern: {
                  value: /^(\+966|0)?[5-9]\d{8}$/,
                  message: 'رقم الهاتف غير صحيح'
                }
              })}
              placeholder="+966501234567"
            />
            {errors.phone && (
              <p className="text-sm text-red-500">{errors.phone.message}</p>
            )}
          </div>

          <div>
            <Label htmlFor="email">البريد الإلكتروني</Label>
            <Input
              id="email"
              type="email"
              {...register('email', {
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: 'البريد الإلكتروني غير صحيح'
                }
              })}
              placeholder="customer@example.com"
            />
            {errors.email && (
              <p className="text-sm text-red-500">{errors.email.message}</p>
            )}
          </div>

          <div>
            <Label htmlFor="address">العنوان</Label>
            <Input
              id="address"
              {...register('address')}
              placeholder="أدخل عنوان العميل"
            />
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="isVip"
              checked={isVip}
              onCheckedChange={(checked) => setValue('isVip', checked)}
            />
            <Label htmlFor="isVip" className="ml-2">عميل VIP</Label>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center gap-4">
        <Button type="submit" className="min-w-[120px]">
          {customer ? 'تحديث العميل' : 'إضافة العميل'}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          إلغاء
        </Button>
      </div>
    </form>
  )
}