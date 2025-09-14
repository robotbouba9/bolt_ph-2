import React, { useState } from 'react'
import { Save, Upload, Palette, Globe, Bell, Shield, Database, Webhook } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useToast } from '@/hooks/use-toast'
import { useSettingsStore } from '@/stores/useSettingsStore'

export function Settings() {
  const { toast } = useToast()
  const { settings, updateSettings, resetSettings } = useSettingsStore()

  const handleSave = () => {
    toast({
      title: "تم حفظ الإعدادات",
      description: "تم حفظ جميع الإعدادات بنجاح",
    })
  }

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        updateSettings({ storeLogo: e.target?.result as string })
      }
      reader.readAsDataURL(file)
      toast({
        title: "تم رفع الشعار",
        description: "تم رفع شعار المتجر بنجاح",
      })
    }
  }

  const handleThemeChange = (theme: string) => {
    updateSettings({ theme })
    document.documentElement.classList.toggle('dark', theme === 'dark')
    toast({
      title: "تم تغيير الثيم",
      description: `تم تطبيق الثيم ${theme === 'dark' ? 'الغامق' : 'الفاتح'}`,
    })
  }

  const handleColorChange = (color: string) => {
    updateSettings({ primaryColor: color })
    document.documentElement.style.setProperty('--primary', color)
    toast({
      title: "تم تغيير اللون",
      description: "تم تطبيق اللون الجديد",
    })
  }
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">الإعدادات</h1>
          <p className="text-muted-foreground mt-2">
            إدارة إعدادات النظام والمتجر
          </p>
        </div>
        <Button onClick={handleSave}>
          <Save className="h-4 w-4 mr-2" />
          حفظ الإعدادات
        </Button>
      </div>

      <Tabs defaultValue="store" className="space-y-6">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="store">المتجر</TabsTrigger>
          <TabsTrigger value="appearance">المظهر</TabsTrigger>
          <TabsTrigger value="notifications">الإشعارات</TabsTrigger>
          <TabsTrigger value="security">الأمان</TabsTrigger>
          <TabsTrigger value="system">النظام</TabsTrigger>
          <TabsTrigger value="integrations">التكامل</TabsTrigger>
        </TabsList>

        {/* Store Settings */}
        <TabsContent value="store" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                معلومات المتجر
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="storeName">اسم المتجر</Label>
                  <Input
                    id="storeName"
                    value={settings.storeName}
                    onChange={(e) => updateSettings({ storeName: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="storePhone">رقم الهاتف</Label>
                  <Input
                    id="storePhone"
                    value={settings.storePhone}
                    onChange={(e) => updateSettings({ storePhone: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="storeAddress">العنوان</Label>
                <Input
                  id="storeAddress"
                  value={settings.storeAddress}
                  onChange={(e) => updateSettings({ storeAddress: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="storeEmail">البريد الإلكتروني</Label>
                <Input
                  id="storeEmail"
                  type="email"
                  value={settings.storeEmail}
                  onChange={(e) => updateSettings({ storeEmail: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="currency">العملة</Label>
                  <Select value={settings.currency} onValueChange={(value) => updateSettings({ currency: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SAR">ريال سعودي (SAR)</SelectItem>
                      <SelectItem value="USD">دولار أمريكي (USD)</SelectItem>
                      <SelectItem value="EUR">يورو (EUR)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="taxRate">معدل الضريبة (%)</Label>
                  <Input
                    id="taxRate"
                    type="number"
                    value={settings.taxRate}
                    onChange={(e) => updateSettings({ taxRate: parseFloat(e.target.value) })}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="logo">شعار المتجر</Label>
                <div className="flex items-center gap-4 mt-2">
                  <div className="w-16 h-16 border-2 border-dashed border-muted-foreground rounded-lg flex items-center justify-center">
                    {settings.storeLogo ? (
                      <img src={settings.storeLogo} alt="شعار المتجر" className="w-full h-full object-contain rounded" />
                    ) : (
                      <div className="text-center">
                        <Upload className="h-6 w-6 text-muted-foreground mx-auto" />
                        <span className="text-xs text-muted-foreground">شعار</span>
                      </div>
                    )}
                  </div>
                  <div>
                    <Input
                      id="logo"
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                    <Button variant="outline" onClick={() => document.getElementById('logo')?.click()}>
                      <Upload className="h-4 w-4 mr-2" />
                      رفع شعار
                    </Button>
                    <p className="text-sm text-muted-foreground mt-1">
                      PNG, JPG حتى 2MB
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Appearance Settings */}
        <TabsContent value="appearance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="h-5 w-5" />
                المظهر والثيم
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="theme">الثيم</Label>
                  <Select value={settings.theme} onValueChange={handleThemeChange}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="light">فاتح</SelectItem>
                      <SelectItem value="dark">غامق</SelectItem>
                      <SelectItem value="system">تلقائي</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="language">اللغة</Label>
                  <Select value={settings.language} onValueChange={(value) => updateSettings({ language: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ar">العربية</SelectItem>
                      <SelectItem value="en">English</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="primaryColor">اللون الأساسي</Label>
                <div className="flex items-center gap-4 mt-2">
                  <Input
                    id="primaryColor"
                    type="color"
                    value={settings.primaryColor}
                    onChange={(e) => handleColorChange(e.target.value)}
                    className="w-16 h-10"
                  />
                  <Input
                    value={settings.primaryColor}
                    onChange={(e) => handleColorChange(e.target.value)}
                    placeholder="#3b82f6"
                  />
                </div>
              </div>

              <div className="grid grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="w-full h-16 bg-blue-500 rounded-lg mb-2"></div>
                  <Button variant="outline" size="sm" onClick={() => handleColorChange('#3b82f6')}>
                    أزرق
                  </Button>
                </div>
                <div className="text-center">
                  <div className="w-full h-16 bg-green-500 rounded-lg mb-2"></div>
                  <Button variant="outline" size="sm" onClick={() => handleColorChange('#10b981')}>
                    أخضر
                  </Button>
                </div>
                <div className="text-center">
                  <div className="w-full h-16 bg-purple-500 rounded-lg mb-2"></div>
                  <Button variant="outline" size="sm" onClick={() => handleColorChange('#8b5cf6')}>
                    بنفسجي
                  </Button>
                </div>
                <div className="text-center">
                  <div className="w-full h-16 bg-orange-500 rounded-lg mb-2"></div>
                  <Button variant="outline" size="sm" onClick={() => handleColorChange('#f59e0b')}>
                    برتقالي
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications Settings */}
        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                إعدادات الإشعارات
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>إشعارات البريد الإلكتروني</Label>
                  <p className="text-sm text-muted-foreground">تلقي إشعارات عبر البريد الإلكتروني</p>
                </div>
                <Switch
                  checked={settings.emailNotifications}
                  onCheckedChange={(checked) => updateSettings({ emailNotifications: checked })}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label>إشعارات الرسائل النصية</Label>
                  <p className="text-sm text-muted-foreground">تلقي إشعارات عبر الرسائل النصية</p>
                </div>
                <Switch
                  checked={settings.smsNotifications}
                  onCheckedChange={(checked) => updateSettings({ smsNotifications: checked })}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label>تنبيهات المخزون المنخفض</Label>
                  <p className="text-sm text-muted-foreground">تنبيه عند انخفاض مستوى المخزون</p>
                </div>
                <Switch
                  checked={settings.lowStockAlerts}
                  onCheckedChange={(checked) => updateSettings({ lowStockAlerts: checked })}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label>إشعارات الطلبات</Label>
                  <p className="text-sm text-muted-foreground">تنبيه عند وصول طلبات جديدة</p>
                </div>
                <Switch
                  checked={settings.orderNotifications}
                  onCheckedChange={(checked) => updateSettings({ orderNotifications: checked })}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Settings */}
        <TabsContent value="security" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                إعدادات الأمان
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>المصادقة الثنائية</Label>
                  <p className="text-sm text-muted-foreground">تفعيل المصادقة الثنائية لحماية إضافية</p>
                </div>
                <Switch
                  checked={settings.twoFactorAuth}
                  onCheckedChange={(checked) => updateSettings({ twoFactorAuth: checked })}
                />
              </div>

              <div>
                <Label htmlFor="sessionTimeout">انتهاء الجلسة (دقيقة)</Label>
                <Input
                  id="sessionTimeout"
                  type="number"
                  value={settings.sessionTimeout}
                  onChange={(e) => updateSettings({ sessionTimeout: parseInt(e.target.value) })}
                />
              </div>

              <div>
                <Label htmlFor="passwordExpiry">انتهاء صلاحية كلمة المرور (يوم)</Label>
                <Input
                  id="passwordExpiry"
                  type="number"
                  value={settings.passwordExpiry}
                  onChange={(e) => updateSettings({ passwordExpiry: parseInt(e.target.value) })}
                />
              </div>

              <div className="space-y-2">
                <Button variant="outline" className="w-full">
                  تغيير كلمة المرور
                </Button>
                <Button variant="outline" className="w-full">
                  تسجيل خروج من جميع الأجهزة
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* System Settings */}
        <TabsContent value="system" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                إعدادات النظام
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>النسخ الاحتياطي التلقائي</Label>
                  <p className="text-sm text-muted-foreground">إنشاء نسخ احتياطية تلقائية للبيانات</p>
                </div>
                <Switch
                  checked={settings.autoBackup}
                  onCheckedChange={(checked) => updateSettings({ autoBackup: checked })}
                />
              </div>

              <div>
                <Label htmlFor="backupFrequency">تكرار النسخ الاحتياطي</Label>
                <Select value={settings.backupFrequency} onValueChange={(value) => updateSettings({ backupFrequency: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hourly">كل ساعة</SelectItem>
                    <SelectItem value="daily">يومياً</SelectItem>
                    <SelectItem value="weekly">أسبوعياً</SelectItem>
                    <SelectItem value="monthly">شهرياً</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="dataRetention">مدة الاحتفاظ بالبيانات (يوم)</Label>
                <Input
                  id="dataRetention"
                  type="number"
                  value={settings.dataRetention}
                  onChange={(e) => updateSettings({ dataRetention: parseInt(e.target.value) })}
                />
              </div>

              <div className="space-y-2">
                <Button variant="outline" className="w-full">
                  إنشاء نسخة احتياطية الآن
                </Button>
                <Button variant="outline" className="w-full">
                  استعادة من نسخة احتياطية
                </Button>
                <Button 
                  variant="destructive" 
                  className="w-full"
                  onClick={() => {
                    if (confirm('هل أنت متأكد من مسح جميع البيانات؟ هذا الإجراء لا يمكن التراجع عنه.')) {
                      resetSettings()
                      toast({
                        title: "تم مسح البيانات",
                        description: "تم مسح جميع البيانات وإعادة تعيين الإعدادات",
                        variant: "destructive"
                      })
                    }
                  }}
                >
                  مسح جميع البيانات
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Integrations Settings */}
        <TabsContent value="integrations" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Webhook className="h-5 w-5" />
                التكامل مع الأنظمة الخارجية
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="webhookUrl">رابط Webhook</Label>
                <Input
                  id="webhookUrl"
                  placeholder="https://your-webhook-url.com"
                  value={settings.webhookUrl}
                  onChange={(e) => updateSettings({ webhookUrl: e.target.value })}
                />
                <p className="text-sm text-muted-foreground mt-1">
                  سيتم إرسال الأحداث إلى هذا الرابط
                </p>
              </div>

              <div>
                <Label>الأحداث المفعلة</Label>
                <div className="space-y-2 mt-2">
                  {[
                    { key: 'order.created', label: 'إنشاء طلب جديد' },
                    { key: 'order.updated', label: 'تحديث طلب' },
                    { key: 'inventory.low', label: 'مخزون منخفض' },
                    { key: 'customer.created', label: 'عميل جديد' },
                    { key: 'payment.received', label: 'استلام دفعة' }
                  ].map((event) => (
                    <div key={event.key} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id={event.key}
                        checked={settings.webhookEvents.includes(event.key)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            updateSettings({
                              webhookEvents: [...settings.webhookEvents, event.key]
                            })
                          } else {
                            updateSettings({
                              webhookEvents: settings.webhookEvents.filter(ev => ev !== event.key)
                            })
                          }
                        }}
                        className="ml-2"
                      />
                      <Label htmlFor={event.key}>{event.label}</Label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => {
                    toast({
                      title: "اختبار Webhook",
                      description: "تم إرسال طلب اختبار إلى الرابط المحدد",
                    })
                  }}
                >
                  اختبار Webhook
                </Button>
                <Button variant="outline" className="w-full">
                  عرض سجل الأحداث
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}