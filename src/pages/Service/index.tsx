import React, { useState } from 'react'
import { Plus, Search, Filter, Eye, Edit, Wrench, Clock, CheckCircle, AlertTriangle, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useServiceStore } from '@/stores/useServiceStore'
import { formatCurrency, formatDate } from '@/lib/utils'
import { ServiceTicketForm } from './ServiceTicketForm'
import type { ServiceTicket } from '@/types'

export function Service() {
  const { tickets, getActiveTickets } = useServiceStore()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTicket, setSelectedTicket] = useState<ServiceTicket | null>(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [isViewOpen, setIsViewOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('all')

  const filteredTickets = tickets.filter(ticket => {
    const matchesSearch = searchQuery === '' || 
      ticket.ticketNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.deviceType.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.problem.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesTab = activeTab === 'all' || 
      (activeTab === 'active' && !['completed', 'delivered', 'cancelled'].includes(ticket.status)) ||
      (activeTab === 'completed' && ticket.status === 'completed') ||
      (activeTab === 'pending' && ['received', 'diagnosing'].includes(ticket.status))

    return matchesSearch && matchesTab
  })

  const getStatusBadge = (status: ServiceTicket['status']) => {
    const statusConfig = {
      received: { label: 'تم الاستلام', variant: 'secondary' as const, icon: Clock },
      diagnosing: { label: 'قيد الفحص', variant: 'warning' as const, icon: Search },
      waiting_parts: { label: 'بانتظار قطع', variant: 'warning' as const, icon: AlertTriangle },
      in_repair: { label: 'قيد الإصلاح', variant: 'default' as const, icon: Wrench },
      completed: { label: 'تم الإصلاح', variant: 'success' as const, icon: CheckCircle },
      delivered: { label: 'تم التسليم', variant: 'success' as const, icon: CheckCircle },
      cancelled: { label: 'ملغي', variant: 'destructive' as const, icon: XCircle }
    }
    
    const config = statusConfig[status]
    const Icon = config.icon
    
    return (
      <Badge variant={config.variant}>
        <Icon className="h-3 w-3 mr-1" />
        {config.label}
      </Badge>
    )
  }

  const getPriorityBadge = (priority: ServiceTicket['priority']) => {
    const priorityConfig = {
      low: { label: 'منخفضة', variant: 'secondary' as const },
      medium: { label: 'متوسطة', variant: 'warning' as const },
      high: { label: 'عالية', variant: 'destructive' as const },
      urgent: { label: 'عاجلة', variant: 'destructive' as const }
    }
    
    return <Badge variant={priorityConfig[priority].variant}>{priorityConfig[priority].label}</Badge>
  }

  const activeTickets = getActiveTickets()
  const completedTickets = tickets.filter(t => t.status === 'completed')
  const totalRevenue = tickets.reduce((sum, t) => sum + t.actualCost, 0)
  const avgRepairTime = tickets.length > 0 ? 3.5 : 0 // Mock average repair time in days

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">إدارة الصيانة</h1>
          <p className="text-muted-foreground mt-2">
            تتبع وإدارة تذاكر الصيانة والإصلاح
          </p>
        </div>
        <Button onClick={() => {
          setSelectedTicket(null)
          setIsFormOpen(true)
        }}>
          <Plus className="h-4 w-4 mr-2" />
          تذكرة صيانة جديدة
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">التذاكر النشطة</CardTitle>
            <Wrench className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{activeTickets.length}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">تم الإنجاز</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{completedTickets.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إيرادات الصيانة</CardTitle>
            <Clock className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(totalRevenue, 'SAR')}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">متوسط وقت الإصلاح</CardTitle>
            <AlertTriangle className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgRepairTime} أيام</div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="البحث في التذاكر..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button variant="outline">
          <Filter className="h-4 w-4 mr-2" />
          فلترة
        </Button>
      </div>

      {/* Tickets Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">جميع التذاكر</TabsTrigger>
          <TabsTrigger value="active">النشطة</TabsTrigger>
          <TabsTrigger value="pending">بانتظار الفحص</TabsTrigger>
          <TabsTrigger value="completed">مكتملة</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-6">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>رقم التذكرة</TableHead>
                    <TableHead>الجهاز</TableHead>
                    <TableHead>المشكلة</TableHead>
                    <TableHead>التكلفة المقدرة</TableHead>
                    <TableHead>الأولوية</TableHead>
                    <TableHead>الحالة</TableHead>
                    <TableHead>تاريخ الاستلام</TableHead>
                    <TableHead className="w-[100px]">الإجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTickets.map((ticket) => (
                    <TableRow key={ticket.id}>
                      <TableCell className="font-mono font-medium">
                        {ticket.ticketNumber}
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{ticket.brand} {ticket.model}</p>
                          <p className="text-sm text-muted-foreground">{ticket.deviceType}</p>
                          {ticket.imei && (
                            <p className="text-xs text-blue-600 font-mono">IMEI: {ticket.imei}</p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <p className="max-w-xs truncate" title={ticket.problem}>
                          {ticket.problem}
                        </p>
                      </TableCell>
                      <TableCell className="font-medium">
                        {formatCurrency(ticket.estimatedCost, 'SAR')}
                      </TableCell>
                      <TableCell>
                        {getPriorityBadge(ticket.priority)}
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(ticket.status)}
                      </TableCell>
                      <TableCell>
                        {formatDate(ticket.receivedAt)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setSelectedTicket(ticket)
                              setIsViewOpen(true)
                            }}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setSelectedTicket(ticket)
                              setIsFormOpen(true)
                            }}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Service Ticket Form Dialog */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {selectedTicket ? 'تعديل تذكرة الصيانة' : 'تذكرة صيانة جديدة'}
            </DialogTitle>
          </DialogHeader>
          <ServiceTicketForm
            ticket={selectedTicket}
            onSubmit={() => setIsFormOpen(false)}
            onCancel={() => setIsFormOpen(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Service Ticket View Dialog */}
      <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>تفاصيل تذكرة الصيانة</DialogTitle>
          </DialogHeader>
          {selectedTicket && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-semibold">{selectedTicket.ticketNumber}</h3>
                  <p className="text-muted-foreground">
                    {selectedTicket.brand} {selectedTicket.model}
                  </p>
                </div>
                <div className="flex gap-2">
                  {getStatusBadge(selectedTicket.status)}
                  {getPriorityBadge(selectedTicket.priority)}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium mb-3">معلومات الجهاز</h4>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="text-muted-foreground">نوع الجهاز:</span>
                      <span className="ml-2">{selectedTicket.deviceType}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">العلامة التجارية:</span>
                      <span className="ml-2">{selectedTicket.brand}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">الموديل:</span>
                      <span className="ml-2">{selectedTicket.model}</span>
                    </div>
                    {selectedTicket.imei && (
                      <div>
                        <span className="text-muted-foreground">IMEI:</span>
                        <span className="ml-2 font-mono">{selectedTicket.imei}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-3">معلومات الإصلاح</h4>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="text-muted-foreground">التكلفة المقدرة:</span>
                      <span className="ml-2 font-medium">
                        {formatCurrency(selectedTicket.estimatedCost, 'SAR')}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">التكلفة الفعلية:</span>
                      <span className="ml-2 font-medium">
                        {formatCurrency(selectedTicket.actualCost, 'SAR')}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">مدة الضمان:</span>
                      <span className="ml-2">{selectedTicket.warrantyDays} يوم</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">تاريخ الاستلام:</span>
                      <span className="ml-2">{formatDate(selectedTicket.receivedAt)}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-2">وصف المشكلة</h4>
                <p className="text-sm bg-muted p-3 rounded-lg">{selectedTicket.problem}</p>
              </div>

              {selectedTicket.diagnosis && (
                <div>
                  <h4 className="font-medium mb-2">التشخيص</h4>
                  <p className="text-sm bg-muted p-3 rounded-lg">{selectedTicket.diagnosis}</p>
                </div>
              )}

              {selectedTicket.beforeImages.length > 0 && (
                <div>
                  <h4 className="font-medium mb-2">صور قبل الإصلاح</h4>
                  <div className="grid grid-cols-3 gap-2">
                    {selectedTicket.beforeImages.map((image, index) => (
                      <img
                        key={index}
                        src={image}
                        alt={`قبل الإصلاح ${index + 1}`}
                        className="w-full h-24 object-cover rounded-lg"
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}