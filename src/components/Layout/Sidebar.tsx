import React from 'react'
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Truck,
  Wrench,
  BarChart3,
  Settings,
  UserCheck,
  Smartphone
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navigation = [
  { name: 'لوحة التحكم', href: '/', icon: LayoutDashboard },
  { name: 'المنتجات', href: '/products', icon: Package },
  { name: 'المبيعات', href: '/sales', icon: ShoppingCart },
  { name: 'العملاء', href: '/customers', icon: Users },
  { name: 'الموردون', href: '/suppliers', icon: Truck },
  { name: 'الصيانة', href: '/service', icon: Wrench },
  { name: 'التقارير', href: '/reports', icon: BarChart3 },
  { name: 'المستخدمون', href: '/users', icon: UserCheck },
  { name: 'الإعدادات', href: '/settings', icon: Settings },
]

interface SidebarProps {
  isCollapsed: boolean
}

export function Sidebar({ isCollapsed }: SidebarProps) {
  return (
    <div className={cn(
      'bg-card border-r border-border transition-all duration-300 ease-in-out',
      isCollapsed ? 'w-16' : 'w-64'
    )}>
      <div className="flex h-16 items-center justify-center border-b border-border">
        <div className="flex items-center gap-2">
          <Smartphone className="h-8 w-8 text-primary" />
          {!isCollapsed && (
            <span className="text-xl font-bold text-primary">متجر الهواتف</span>
          )}
        </div>
      </div>
      <nav className="p-4 space-y-2">
        {navigation.map((item) => (
          <NavLink
            key={item.name}
            to={item.href}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200 hover:bg-accent hover:text-accent-foreground',
                isActive ? 'bg-primary text-primary-foreground' : 'text-muted-foreground',
                isCollapsed && 'justify-center px-2'
              )
            }
          >
            <item.icon className="h-5 w-5 flex-shrink-0" />
            {!isCollapsed && <span className="font-medium">{item.name}</span>}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}