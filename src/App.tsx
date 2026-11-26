import { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'

import HomePage from './pages/public/HomePage'
import LoginPage from './pages/auth/LoginPage'
import SignupPage from './pages/auth/SignupPage'
import AdminLoginPage from './pages/auth/AdminLoginPage'

import CustomerDashboard from './pages/dashboards/CustomerDashboard'
import TaskerDashboard from './pages/dashboards/TaskerDashboard'
import BusinessDashboard from './pages/dashboards/BusinessDashboard'
import AdminDashboard from './pages/dashboards/AdminDashboard'

import TaskerVerification from './pages/admin/TaskerVerification'
import TaskCardVerification from './pages/admin/TaskCardVerification'
import BusinessVerification from './pages/admin/BusinessVerification'
import UserManagement from './pages/admin/UserManagement'
import CustomerVerification from './pages/admin/CustomerVerification'
import AdminSettings from './pages/admin/AdminSettings'

import {
  BusinessStorefrontPage,
  CustomerErrandsPage,
  MarketplacePage,
  PostErrandPage,
  TaskerJobsPage,
  TaskerOpportunitiesPage,
} from './pages/marketplace/MarketplacePages'
import {
  BusinessOrdersPage,
  BusinessProductsPage,
  BusinessStorefrontManagerPage,
  BusinessVerificationApplicationPage,
  MessagesPage,
  ProfilePage,
  TaskerDirectoryPage,
  TaskerEarningsPage,
  TaskerVerificationApplicationPage,
} from './pages/workspace/WorkspacePages'

import ProtectedRoute from './components/auth/ProtectedRoute'

function App() {
  useEffect(() => {
    const savedTheme = localStorage.getItem('erranders-theme')
    document.documentElement.dataset.theme = savedTheme === 'dark' ? 'dark' : 'light'
  }, [])

  return (
    <AuthProvider>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/marketplace" element={<MarketplacePage />} />
        <Route path="/business/:id" element={<BusinessStorefrontPage />} />

        {/* Customer workspace */}
        <Route element={<ProtectedRoute allowedRole="customer" />}>
          <Route path="/dashboard" element={<CustomerDashboard />} />
          <Route path="/dashboard/errands" element={<CustomerErrandsPage />} />
          <Route path="/dashboard/post-errand" element={<PostErrandPage />} />
          <Route path="/dashboard/taskers" element={<TaskerDirectoryPage />} />
          <Route path="/dashboard/messages" element={<MessagesPage />} />
          <Route path="/dashboard/profile" element={<ProfilePage role="customer" />} />
        </Route>

        {/* Tasker workspace */}
        <Route element={<ProtectedRoute allowedRole="tasker" />}>
          <Route path="/tasker/dashboard" element={<TaskerDashboard />} />
          <Route path="/tasker/opportunities" element={<TaskerOpportunitiesPage />} />
          <Route path="/tasker/jobs" element={<TaskerJobsPage />} />
          <Route path="/tasker/verification" element={<TaskerVerificationApplicationPage />} />
          <Route path="/tasker/messages" element={<MessagesPage />} />
          <Route path="/tasker/earnings" element={<TaskerEarningsPage />} />
          <Route path="/tasker/profile" element={<ProfilePage role="tasker" />} />
        </Route>

        {/* Business workspace */}
        <Route element={<ProtectedRoute allowedRole="business" />}>
          <Route path="/business/dashboard" element={<BusinessDashboard />} />
          <Route path="/business/verification" element={<BusinessVerificationApplicationPage />} />
          <Route path="/business/storefront" element={<BusinessStorefrontManagerPage />} />
          <Route path="/business/products" element={<BusinessProductsPage />} />
          <Route path="/business/orders" element={<BusinessOrdersPage />} />
          <Route path="/business/profile" element={<ProfilePage role="business" />} />
        </Route>

        {/* Admin workspace */}
        <Route element={<ProtectedRoute allowedRole="admin" />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/taskers" element={<TaskerVerification />} />
          <Route path="/admin/tasks" element={<TaskCardVerification />} />
          <Route path="/admin/businesses" element={<BusinessVerification />} />
          <Route path="/admin/users" element={<UserManagement />} />
          <Route path="/admin/customers" element={<CustomerVerification />} />
          <Route path="/admin/settings" element={<AdminSettings />} />
        </Route>

        {/* Unknown routes */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  )
}

export default App