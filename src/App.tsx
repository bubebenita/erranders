import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { AuthProvider } from './context/AuthContext'

import HomePage from './pages/public/HomePage'
import TermsPage from './pages/public/TermsPage'
import LoginPage from './pages/auth/LoginPage'
import SignupPage from './pages/auth/SignupPage'
import AdminLoginPage from './pages/auth/AdminLoginPage'
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage'
import ResetPasswordPage from './pages/auth/ResetPasswordPage'

import CustomerDashboard from './pages/dashboards/CustomerDashboard'
import TaskerDashboard from './pages/dashboards/TaskerDashboard'
import BusinessDashboard from './pages/dashboards/BusinessDashboard'
import AdminDashboard from './pages/dashboards/AdminDashboard'

import TaskerVerification from './pages/admin/TaskerVerification'
import TaskCardVerification from './pages/admin/TaskCardVerification'
import BusinessVerification from './pages/admin/BusinessVerification'
import UserManagement from './pages/admin/UserManagement'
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

const isAdminBuild = import.meta.env.VITE_APP_MODE === 'admin'

function AdminRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/admin/login" replace />} />
      <Route path="/admin/login" element={<AdminLoginPage />} />

      <Route element={<ProtectedRoute allowedRole="admin" />}>
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/taskers" element={<TaskerVerification />} />
        <Route path="/admin/tasks" element={<TaskCardVerification />} />
        <Route path="/admin/businesses" element={<BusinessVerification />} />
        <Route path="/admin/users" element={<UserManagement />} />
        <Route path="/admin/settings" element={<AdminSettings />} />
      </Route>

      <Route path="*" element={<Navigate to="/admin/login" replace />} />
    </Routes>
  )
}

function MainRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/terms" element={<TermsPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route path="/marketplace" element={<MarketplacePage />} />
      <Route path="/business/:id" element={<BusinessStorefrontPage />} />

      <Route element={<ProtectedRoute allowedRole="customer" />}>
        <Route path="/dashboard" element={<CustomerDashboard />} />
        <Route path="/dashboard/errands" element={<CustomerErrandsPage />} />
        <Route path="/dashboard/post-errand" element={<PostErrandPage />} />
        <Route path="/dashboard/taskers" element={<TaskerDirectoryPage />} />
        <Route path="/dashboard/messages" element={<MessagesPage />} />
        <Route path="/dashboard/profile" element={<ProfilePage role="customer" />} />
      </Route>

      <Route element={<ProtectedRoute allowedRole="tasker" />}>
        <Route path="/tasker/dashboard" element={<TaskerDashboard />} />
        <Route path="/tasker/opportunities" element={<TaskerOpportunitiesPage />} />
        <Route path="/tasker/jobs" element={<TaskerJobsPage />} />
        <Route path="/tasker/verification" element={<TaskerVerificationApplicationPage />} />
        <Route path="/tasker/messages" element={<MessagesPage />} />
        <Route path="/tasker/earnings" element={<TaskerEarningsPage />} />
        <Route path="/tasker/profile" element={<ProfilePage role="tasker" />} />
      </Route>

      <Route element={<ProtectedRoute allowedRole="business" />}>
        <Route path="/business/dashboard" element={<BusinessDashboard />} />
        <Route path="/business/verification" element={<BusinessVerificationApplicationPage />} />
        <Route path="/business/storefront" element={<BusinessStorefrontManagerPage />} />
        <Route path="/business/products" element={<BusinessProductsPage />} />
        <Route path="/business/orders" element={<BusinessOrdersPage />} />
        <Route path="/business/profile" element={<ProfilePage role="business" />} />
      </Route>

      <Route element={<ProtectedRoute allowedRole="admin" />}>
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/taskers" element={<TaskerVerification />} />
        <Route path="/admin/tasks" element={<TaskCardVerification />} />
        <Route path="/admin/businesses" element={<BusinessVerification />} />
        <Route path="/admin/users" element={<UserManagement />} />
        <Route path="/admin/settings" element={<AdminSettings />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

function App() {
  const { pathname } = useLocation()

  useEffect(() => {
    if (isAdminBuild) return

    const favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
    if (favicon) {
      favicon.href = pathname.startsWith('/admin')
        ? '/admin-shield.svg'
        : '/favicon.svg'
    }
  }, [pathname])

  return (
    <AuthProvider>
      {isAdminBuild ? <AdminRoutes /> : <MainRoutes />}
    </AuthProvider>
  )
}

export default App
