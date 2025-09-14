import React, { useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Layout } from '@/components/Layout'
import { Login } from '@/pages/Login'
import { Dashboard } from '@/pages/Dashboard'
import { Products } from '@/pages/Products'
import { Sales } from '@/pages/Sales'
import { Customers } from '@/pages/Customers'
import { Service } from '@/pages/Service'
import { Reports } from '@/pages/Reports'
import { Settings } from '@/pages/Settings'
import { useAuthStore } from '@/stores/useAuthStore'
import { Toaster } from '@/components/ui/toaster'

// Placeholder components for other routes
const Suppliers = () => <div className="p-6"><h1 className="text-2xl font-bold">الموردون</h1><p>قريباً...</p></div>
const Users = () => <div className="p-6"><h1 className="text-2xl font-bold">المستخدمون</h1><p>قريباً...</p></div>

function App() {
  const { isAuthenticated, checkAuth } = useAuthStore()

  useEffect(() => {
    checkAuth()
  }, [checkAuth])

  if (!isAuthenticated) {
    return <Login />
  }

  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/products" element={<Products />} />
          <Route path="/sales" element={<Sales />} />
          <Route path="/customers" element={<Customers />} />
          <Route path="/suppliers" element={<Suppliers />} />
          <Route path="/service" element={<Service />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/users" element={<Users />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
      <Toaster />
    </Router>
  )
}

export default App