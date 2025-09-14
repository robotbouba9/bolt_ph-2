import React, { useState } from 'react'
import { Download, Calendar, TrendingUp, DollarSign, Package, Users, FileText, BarChart3 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { formatCurrency, formatDate } from '@/lib/utils'
import { useSalesStore } from '@/stores/useSalesStore'
import { useProductStore } from '@/stores/useProductStore'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts'

export function Reports() {
  const { sales, customers } = useSalesStore()
  const { products } = useProductStore()
  const [dateRange, setDateRange] = useState('30')
  const [reportType, setReportType] = useState('sales')

  // Mock data for charts
  const salesData = [
    { date: '2024-01-01', sales: 12000, orders: 45 },
    { date: '2024-01-02', sales: 15000, orders: 52 },
    { date: '2024-01-03', sales: 18000, orders: 48 },
    { date: '2024-01-04', sales: 22000, orders: 65 },
    { date: '2024-01-05', sales: 19000, orders: 58 },
    { date: '2024-01-06', sales: 25000, orders: 72 },
    { date: '2024-01-07', sales: 28000, orders: 78 }
  ]

  const topProducts = [
    { name: 'iPhone 15 Pro', sales: 25, revenue: 30000 },
    { name: 'Samsung S24', sales: 18, revenue: 16200 },
    { name: 'شاحن لاسلكي', sales: 32, revenue: 1440 },
    { name: 'كفر حماية', sales: 45, revenue: 900 },
    { name: 'سماعات AirPods', sales: 15, revenue: 2250 }
  ]

  const categoryData = [
    { name: 'هواتف ذكية', value: 65, color: '#3b82f6' },
    { name: 'إكسسوارات', value: 30, color: '#10b981' },
    { name: 'بطاقات شحن', value: 5, color: '#f59e0b' }
  ]

  const totalSales = sales.reduce((sum, sale) => sum + sale.total, 0)
  const totalOrders = sales.length
  const avgOrderValue = totalOrders > 0 ? totalSales / totalOrders : 0
  const totalProfit = sales.reduce((sum, sale) => sum + (sale.total - sale.subtotal * 0.7), 0) // Mock profit calculation

  const exportReport = (format: 'pdf' | 'excel') => {
    // Mock export functionality
    console.log(`Exporting ${reportType} report as ${format}`)
    alert(`تم تصدير التقرير بصيغة ${format.toUpperCase()}`)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">التقارير والإحصائيات</h1>
          <p className="text-muted-foreground mt-2">
            تحليل شامل لأداء المتجر والمبيعات
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => exportReport('excel')}>
            <Download className="h-4 w-4 mr-2" />
            تصدير Excel
          </Button>
          <Button onClick={() => exportReport('pdf')}>
            <FileText className="h-4 w-4 mr-2" />
            تصدير PDF
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <Label>نوع التقرير</Label>
              <Select value={reportType} onValueChange={setReportType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sales">تقرير المبيعات</SelectItem>
                  <SelectItem value="inventory">تقرير المخزون</SelectItem>
                  <SelectItem value="customers">تقرير العملاء</SelectItem>
                  <SelectItem value="profit">تقرير الأرباح</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1">
              <Label>الفترة الزمنية</Label>
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">آخر 7 أيام</SelectItem>
                  <SelectItem value="30">آخر 30 يوم</SelectItem>
                  <SelectItem value="90">آخر 3 أشهر</SelectItem>
                  <SelectItem value="365">آخر سنة</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1">
              <Label>من تاريخ</Label>
              <Input type="date" />
            </div>
            <div className="flex-1">
              <Label>إلى تاريخ</Label>
              <Input type="date" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid gap-6 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي المبيعات</CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalSales, 'SAR')}</div>
            <p className="text-xs text-muted-foreground">+12.5% من الشهر الماضي</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">عدد الطلبات</CardTitle>
            <BarChart3 className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalOrders}</div>
            <p className="text-xs text-muted-foreground">+8.2% من الشهر الماضي</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">متوسط قيمة الطلب</CardTitle>
            <TrendingUp className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(avgOrderValue, 'SAR')}</div>
            <p className="text-xs text-muted-foreground">+4.1% من الشهر الماضي</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي الأرباح</CardTitle>
            <DollarSign className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalProfit, 'SAR')}</div>
            <p className="text-xs text-muted-foreground">+15.3% من الشهر الماضي</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <Tabs defaultValue="sales" className="space-y-6">
        <TabsList>
          <TabsTrigger value="sales">المبيعات</TabsTrigger>
          <TabsTrigger value="products">المنتجات</TabsTrigger>
          <TabsTrigger value="categories">الفئات</TabsTrigger>
          <TabsTrigger value="customers">العملاء</TabsTrigger>
        </TabsList>

        <TabsContent value="sales" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>اتجاه المبيعات</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={salesData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="sales" stroke="#3b82f6" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>عدد الطلبات</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={salesData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="orders" fill="#10b981" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="products" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>أكثر المنتجات مبيعاً</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={topProducts} layout="horizontal">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis dataKey="name" type="category" width={100} />
                    <Tooltip />
                    <Bar dataKey="sales" fill="#3b82f6" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>إيرادات المنتجات</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {topProducts.map((product, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{product.name}</p>
                        <p className="text-sm text-muted-foreground">{product.sales} مبيعة</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">{formatCurrency(product.revenue, 'SAR')}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="categories" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>توزيع المبيعات حسب الفئة</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={120}
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value}%`}
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>تفاصيل الفئات</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {categoryData.map((category, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-4 h-4 rounded-full"
                          style={{ backgroundColor: category.color }}
                        />
                        <span className="font-medium">{category.name}</span>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">{category.value}%</p>
                        <p className="text-sm text-muted-foreground">من إجمالي المبيعات</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="customers" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>إحصائيات العملاء</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span>إجمالي العملاء</span>
                    <span className="font-bold">{customers.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>عملاء VIP</span>
                    <span className="font-bold">{customers.filter(c => c.isVip).length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>متوسط الإنفاق</span>
                    <span className="font-bold">
                      {formatCurrency(
                        customers.reduce((sum, c) => sum + c.totalSpent, 0) / customers.length || 0,
                        'SAR'
                      )}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>متوسط الزيارات</span>
                    <span className="font-bold">
                      {(customers.reduce((sum, c) => sum + c.totalVisits, 0) / customers.length || 0).toFixed(1)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>أفضل العملاء</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {customers
                    .sort((a, b) => b.totalSpent - a.totalSpent)
                    .slice(0, 5)
                    .map((customer, index) => (
                      <div key={customer.id} className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{customer.name}</p>
                          <p className="text-sm text-muted-foreground">{customer.totalVisits} زيارة</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold">{formatCurrency(customer.totalSpent, 'SAR')}</p>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}