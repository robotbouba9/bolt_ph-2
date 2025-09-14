import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface Settings {
  // Store Settings
  storeName: string
  storeAddress: string
  storePhone: string
  storeEmail: string
  storeLogo?: string
  currency: string
  taxRate: number
  
  // Theme Settings
  theme: 'light' | 'dark' | 'system'
  primaryColor: string
  language: 'ar' | 'en'
  
  // Notification Settings
  emailNotifications: boolean
  smsNotifications: boolean
  lowStockAlerts: boolean
  orderNotifications: boolean
  
  // Security Settings
  twoFactorAuth: boolean
  sessionTimeout: number
  passwordExpiry: number
  
  // System Settings
  autoBackup: boolean
  backupFrequency: 'hourly' | 'daily' | 'weekly' | 'monthly'
  dataRetention: number
  
  // Webhook Settings
  webhookUrl: string
  webhookEvents: string[]
}

interface SettingsState {
  settings: Settings
  updateSettings: (updates: Partial<Settings>) => void
  resetSettings: () => void
}

const defaultSettings: Settings = {
  // Store Settings
  storeName: 'متجر الهواتف',
  storeAddress: 'الرياض، المملكة العربية السعودية',
  storePhone: '+966501234567',
  storeEmail: 'info@phoneshop.com',
  currency: 'SAR',
  taxRate: 15,
  
  // Theme Settings
  theme: 'light',
  primaryColor: '#3b82f6',
  language: 'ar',
  
  // Notification Settings
  emailNotifications: true,
  smsNotifications: false,
  lowStockAlerts: true,
  orderNotifications: true,
  
  // Security Settings
  twoFactorAuth: false,
  sessionTimeout: 30,
  passwordExpiry: 90,
  
  // System Settings
  autoBackup: true,
  backupFrequency: 'daily',
  dataRetention: 365,
  
  // Webhook Settings
  webhookUrl: '',
  webhookEvents: ['order.created', 'inventory.low']
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      settings: defaultSettings,

      updateSettings: (updates) => {
        set(state => ({
          settings: { ...state.settings, ...updates }
        }))
      },

      resetSettings: () => {
        set({ settings: defaultSettings })
      }
    }),
    {
      name: 'settings-storage'
    }
  )
)