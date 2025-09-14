import React from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { useProductStore } from '@/stores/useProductStore'
import type { Product } from '@/types'

interface ProductFormProps {
  product?: Product | null
  onSubmit: () => void
  onCancel: () => void
}

interface ProductFormData {
  name: string
  brand: string
  model: string
  category: string
  sku: string
  barcode: string
  costPrice: number
  sellingPrice: number
  minStock: number
  maxStock: number
  currentStock: number
  description: string
}

export function ProductForm({ product, onSubmit, onCancel }: ProductFormProps) {
  const { addProduct, updateProduct } = useProductStore()
  
  const { register, handleSubmit, formState: { errors } } = useForm<ProductFormData>({
    defaultValues: product ? {
      name: product.name,
      brand: product.brand,
      model: product.model,
      category: product.category,
      sku: product.sku,
      barcode: product.barcode || '',
      costPrice: product.costPrice,
      sellingPrice: product.sellingPrice,
      minStock: product.minStock,
      maxStock: product.maxStock,
      currentStock: product.currentStock,
      description: product.description || ''
    } : {
      name: '',
      brand: '',
      model: '',
      category: '',
      sku: '',
      barcode: '',
      costPrice: 0,
      sellingPrice: 0,
      minStock: 0,
      maxStock: 0,
      currentStock: 0,
      description: ''
    }
  })

  const onFormSubmit = (data: ProductFormData) => {
    if (product) {
      updateProduct(product.id, {
        ...data,
        images: product.images,
        variants: product.variants,
        isActive: true
      })
    } else {
      addProduct({
        ...data,
        images: [],
        variants: [],
        isActive: true
      })
    }
    onSubmit()
  }

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle>معلومات أساسية</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="name">اسم المنتج *</Label>
              <Input
                id="name"
                {...register('name', { required: 'اسم المنتج مطلوب' })}
                placeholder="مثال: iPhone 15 Pro"
              />
              {errors.name && (
                <p className="text-sm text-red-500">{errors.name.message}</p>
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
                  placeholder="مثال: 15 Pro"
                />
                {errors.model && (
                  <p className="text-sm text-red-500">{errors.model.message}</p>
                )}
              </div>
            </div>

            <div>
              <Label htmlFor="category">الفئة *</Label>
              <Input
                id="category"
                {...register('category', { required: 'الفئة مطلوبة' })}
                placeholder="مثال: هواتف ذكية"
              />
              {errors.category && (
                <p className="text-sm text-red-500">{errors.category.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="description">الوصف</Label>
              <Textarea
                id="description"
                {...register('description')}
                placeholder="وصف المنتج..."
                className="min-h-[80px]"
              />
            </div>
          </CardContent>
        </Card>

        {/* SKU & Pricing */}
        <Card>
          <CardHeader>
            <CardTitle>الأكواد والأسعار</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="sku">رمز المنتج (SKU) *</Label>
              <Input
                id="sku"
                {...register('sku', { required: 'رمز المنتج مطلوب' })}
                placeholder="مثال: IP15P-001"
              />
              {errors.sku && (
                <p className="text-sm text-red-500">{errors.sku.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="barcode">الباركود</Label>
              <Input
                id="barcode"
                {...register('barcode')}
                placeholder="1234567890123"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="costPrice">سعر التكلفة *</Label>
                <Input
                  id="costPrice"
                  type="number"
                  step="0.01"
                  {...register('costPrice', { 
                    required: 'سعر التكلفة مطلوب',
                    min: { value: 0, message: 'السعر يجب أن يكون أكبر من صفر' }
                  })}
                  placeholder="0.00"
                />
                {errors.costPrice && (
                  <p className="text-sm text-red-500">{errors.costPrice.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="sellingPrice">سعر البيع *</Label>
                <Input
                  id="sellingPrice"
                  type="number"
                  step="0.01"
                  {...register('sellingPrice', { 
                    required: 'سعر البيع مطلوب',
                    min: { value: 0, message: 'السعر يجب أن يكون أكبر من صفر' }
                  })}
                  placeholder="0.00"
                />
                {errors.sellingPrice && (
                  <p className="text-sm text-red-500">{errors.sellingPrice.message}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Stock Information */}
      <Card>
        <CardHeader>
          <CardTitle>معلومات المخزون</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label htmlFor="currentStock">المخزون الحالي *</Label>
              <Input
                id="currentStock"
                type="number"
                {...register('currentStock', { 
                  required: 'المخزون الحالي مطلوب',
                  min: { value: 0, message: 'المخزون يجب أن يكون أكبر من أو يساوي صفر' }
                })}
                placeholder="0"
              />
              {errors.currentStock && (
                <p className="text-sm text-red-500">{errors.currentStock.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="minStock">الحد الأدنى للمخزون *</Label>
              <Input
                id="minStock"
                type="number"
                {...register('minStock', { 
                  required: 'الحد الأدنى للمخزون مطلوب',
                  min: { value: 0, message: 'الحد الأدنى يجب أن يكون أكبر من أو يساوي صفر' }
                })}
                placeholder="0"
              />
              {errors.minStock && (
                <p className="text-sm text-red-500">{errors.minStock.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="maxStock">الحد الأقصى للمخزون *</Label>
              <Input
                id="maxStock"
                type="number"
                {...register('maxStock', { 
                  required: 'الحد الأقصى للمخزون مطلوب',
                  min: { value: 1, message: 'الحد الأقصى يجب أن يكون أكبر من صفر' }
                })}
                placeholder="0"
              />
              {errors.maxStock && (
                <p className="text-sm text-red-500">{errors.maxStock.message}</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Form Actions */}
      <div className="flex items-center gap-4">
        <Button type="submit" className="min-w-[120px]">
          {product ? 'تحديث المنتج' : 'إضافة المنتج'}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          إلغاء
        </Button>
      </div>
    </form>
  )
}