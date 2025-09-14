import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { User } from '@/types'

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  login: (username: string, password: string) => Promise<boolean>
  logout: () => void
  checkAuth: () => void
}

// Mock users for demo
const mockUsers: User[] = [
  {
    id: '1',
    username: 'admin',
    email: 'admin@phoneshop.com',
    firstName: 'أحمد',
    lastName: 'المدير',
    role: {
      id: '1',
      name: 'المدير العام',
      permissions: []
    },
    isActive: true,
    createdAt: new Date(),
    lastLogin: new Date()
  },
  {
    id: '2',
    username: 'cashier',
    email: 'cashier@phoneshop.com',
    firstName: 'محمد',
    lastName: 'الكاشير',
    role: {
      id: '2',
      name: 'كاشير',
      permissions: []
    },
    isActive: true,
    createdAt: new Date(),
    lastLogin: new Date()
  }
]

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      login: async (username: string, password: string) => {
        // Mock authentication
        if (password === '123456') {
          const user = mockUsers.find(u => u.username === username)
          if (user) {
            const token = `mock-jwt-token-${user.id}-${Date.now()}`
            set({ user, token, isAuthenticated: true })
            return true
          }
        }
        return false
      },

      logout: () => {
        set({ user: null, token: null, isAuthenticated: false })
      },

      checkAuth: () => {
        const { token } = get()
        if (token) {
          // In real app, verify token with backend
          set({ isAuthenticated: true })
        }
      }
    }),
    {
      name: 'auth-storage'
    }
  )
)