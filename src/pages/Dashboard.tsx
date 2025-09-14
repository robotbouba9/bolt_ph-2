import React from 'react'
import { 
  DollarSign, 
  ShoppingBag, 
  Users, 
  Package, 
  TrendingUp, 
  TrendingDown,
  AlertTriangle,
  Clock
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatCurrency } from '@/lib/utils'
import { useSalesStore } from '@/stores/useSalesStore'
import { useProductStore } from '@/stores/useProductStore'
import { useServiceStore } from '@/stores/useServiceStore'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts'

// Mock data for charts
const salesChartData = [
  { date: '2024-01-01', sales: 12000, transactions: 45 },
  { date: '2024-01-02', sales: 15000, transactions: 52 },
  { date: '2024-01-03', sales: 18000, transactions: 48 },
  { date: '2024-01-04', sales: 22000, transactions: 65 },
  { date: '2024-01-05', sales: 19000, transactions: 58 },
  { date: '2024-01-06', sales: 25000, transactions: 72 },
  { date: '2024-01-07', sales: 28000, transactions: 78 }
]

const topProductsData = [
  { name: 'iPhone 15 Pro', sales: 25, revenue: 30000 },
  { name: 'Samsung S24', sales: 18, revenue: 16200 },
  { name: 'شاحن لاسلكي', sales: 32, revenue: 1440 },
  { name: 'كفر حماية', sales: 45, revenue: 900 }
]

const categoryData = [
  { name: 'هواتف ذكية', value: 65, color: '#3b82f6' },
  { name: 'إكسسوارات', value: 30, color: '#10b981' },
  { name: 'بطاقات شحن', value: 5, color: '#f59e0b' }
]

export function Dashboard() {
  const { getTodayStats, customers } = useSalesStore()
  const { products, getLowStockProducts } = useProductStore()
  const { getActiveTickets } = useServiceStore()

  const todayStats = getTodayStats()
  const lowStockProducts = getLowStockProducts()
  const activeTickets = getActiveTickets()

  // Calculate stats
  const totalProducts = products.length
  const activeProducts = products.filter(p => p.isActive).length
  const lowStockCount = lowStockProducts.length
  const totalInventoryValue = products.reduce((sum, p) => sum + (p.costPrice * p.currentStock), 0)

  const stats = [
    {
      title: 'مبيعات اليوم',
      value: formatCurrency(todayStats.sales, 'SAR'),
      change: '+12.5%',
      changeType: 'increase' as const,
      icon: DollarSign,
      color: 'text-green-600'
    },
    {
      title: 'معاملات اليوم',
      value: todayStats.transactions.toString(),
      change: '+8.2%',
      changeType: 'increase' as const,
      icon: ShoppingBag,
      color: 'text-blue-600'
    },
    {
      title: 'إجمالي العملاء',
      value: customers.length.toString(),
      change: '+3.1%',
      changeType: 'increase' as const,
      icon: Users,
      color: 'text-purple-600'
    },
    {
      title: 'المنتجات النشطة',
      value: activeProducts.toString(),
      change: '+1.5%',
      changeType: 'increase' as const,
      icon: Package,
      color: 'text-orange-600'
    }
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">لوحة التحكم</h1>
        <p className="text-muted-foreground mt-2">
          نظرة عامة على أداء المتجر والعمليات اليومية
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="hover:shadow-lg transition-shadow duration-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <stat.icon className={`h-5 w-5 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <div className="flex items-center gap-1 mt-2">
                {stat.changeType === 'increase' ? (
                  <TrendingUp className="h-4 w-4 text-green-600" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-red-600" />
                )}
                <span className={`text-sm ${
                  stat.changeType === 'increase' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {stat.change}
                </span>
                <span className="text-sm text-muted-foreground">من الأمس</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Sales Chart */}
        <Card>
          <CardHeader>
            <CardTitle>مبيعات الأسبوع</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={salesChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="sales" stroke="#3b82f6" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Top Products */}
        <Card>
          <CardHeader>
            <CardTitle>أكثر المنتجات مبيعاً</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={topProductsData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="sales" fill="#10b981" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Low Stock Alert */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-600" />
              تنبيه المخزون المنخفض
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {lowStockProducts.length === 0 ? (
                <p className="text-muted-foreground text-sm">
                  جميع المنتجات في مستوى مخزون آمن
                </p>
              ) : (
                lowStockProducts.slice(0, 5).map((product) => (
                  <div key={product.id} className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm">{product.name}</p>
                      <p className="text-xs text-muted-foreground">{product.brand}</p>
                    </div>
                    <Badge variant="destructive">
                      {product.currentStock} متبقي
                    </Badge>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Active Service Tickets */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-blue-600" />
              تذاكر الصيانة النشطة
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {activeTickets.slice(0, 4).map((ticket) => (
                <div key={ticket.id} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-sm">{ticket.ticketNumber}</p>
                    <p className="text-xs text-muted-foreground">{ticket.deviceType}</p>
                  </div>
                  <Badge 
                    variant={
                      ticket.status === 'in_repair' ? 'default' :
                      ticket.status === 'waiting_parts' ? 'warning' : 'secondary'
                    }
                  >
                    {ticket.status === 'in_repair' ? 'قيد الإصلاح' :
                     ticket.status === 'waiting_parts' ? 'بانتظار قطع' : 'فحص'}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Category Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>توزيع المبيعات حسب الفئة</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={80}
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-4 space-y-2">
              {categoryData.map((category) => (
                <div key={category.name} className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: category.color }}
                  />
                  <span className="text-sm">{category.name}</span>
                  <span className="text-sm text-muted-foreground">({category.value}%)</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}