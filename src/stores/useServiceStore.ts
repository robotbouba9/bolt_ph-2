import { create } from 'zustand'
import { ServiceTicket } from '@/types'

interface ServiceState {
  tickets: ServiceTicket[]
  isLoading: boolean
  addTicket: (ticket: Omit<ServiceTicket, 'id' | 'ticketNumber' | 'receivedAt'>) => void
  updateTicket: (id: string, updates: Partial<ServiceTicket>) => void
  getTicket: (id: string) => ServiceTicket | undefined
  getActiveTickets: () => ServiceTicket[]
}

const mockTickets: ServiceTicket[] = [
  {
    id: '1',
    ticketNumber: 'SRV-2024-001',
    customerId: '1',
    deviceType: 'هاتف ذكي',
    brand: 'Apple',
    model: 'iPhone 14',
    imei: '123456789012345',
    problem: 'شاشة مكسورة',
    diagnosis: 'يحتاج استبدال شاشة كاملة',
    estimatedCost: 450,
    actualCost: 450,
    status: 'in_repair',
    priority: 'medium',
    assignedTechnicianId: '3',
    partsUsed: [],
    beforeImages: ['https://images.pexels.com/photos/1841841/pexels-photo-1841841.jpeg?auto=compress&cs=tinysrgb&w=300'],
    afterImages: [],
    warrantyDays: 90,
    receivedAt: new Date('2024-01-10T09:00:00'),
    estimatedCompletionAt: new Date('2024-01-12T17:00:00')
  },
  {
    id: '2',
    ticketNumber: 'SRV-2024-002',
    customerId: '2',
    deviceType: 'هاتف ذكي',
    brand: 'Samsung',
    model: 'Galaxy S23',
    problem: 'البطارية لا تشحن',
    diagnosis: 'مشكلة في منفذ الشحن',
    estimatedCost: 120,
    actualCost: 0,
    status: 'waiting_parts',
    priority: 'high',
    assignedTechnicianId: '3',
    partsUsed: [],
    beforeImages: [],
    afterImages: [],
    warrantyDays: 60,
    receivedAt: new Date('2024-01-12T14:30:00'),
    estimatedCompletionAt: new Date('2024-01-15T12:00:00')
  }
]

export const useServiceStore = create<ServiceState>((set, get) => ({
  tickets: mockTickets,
  isLoading: false,

  addTicket: (ticketData) => {
    const newTicket: ServiceTicket = {
      ...ticketData,
      id: Math.random().toString(36).substring(7),
      ticketNumber: `SRV-2024-${String(get().tickets.length + 1).padStart(3, '0')}`,
      receivedAt: new Date()
    }
    set(state => ({ tickets: [...state.tickets, newTicket] }))
  },

  updateTicket: (id, updates) => {
    set(state => ({
      tickets: state.tickets.map(t =>
        t.id === id ? { ...t, ...updates } : t
      )
    }))
  },

  getTicket: (id) => {
    return get().tickets.find(t => t.id === id)
  },

  getActiveTickets: () => {
    const { tickets } = get()
    return tickets.filter(t => !['completed', 'delivered', 'cancelled'].includes(t.status))
  }
}))