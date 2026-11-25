import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'

import HomePage from './pages/public/HomePage'
import LoginPage from './pages/auth/LoginPage'
import SignupPage from './pages/auth/SignupPage'

import CustomerDashboard from './pages/customer/CustomerDashboard'
import TaskerDashboard from './pages/dashboards/TaskerDashboard'
import BusinessDashboard from './pages/dashboards/BusinessDashboard'
import AdminDashboard from './pages/dashboards/AdminDashboard'
import TaskerVerification from './pages/admin/TaskerVerification'
import TaskCardVerification from './pages/admin/TaskCardVerification'
import BusinessVerification from './pages/admin/BusinessVerification'
import UserManagement from './pages/admin/UserManagement'
import AdminSettings from './pages/admin/AdminSettings'
import AdminLoginPage from './pages/auth/AdminLoginPage'

import ProtectedRoute from './components/auth/ProtectedRoute'

function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />

        {/* Customer routes */}
        <Route element={<ProtectedRoute allowedRole="customer" />}>
          <Route path="/dashboard" element={<CustomerDashboard />} />
        </Route>

        {/* Tasker routes */}
        <Route element={<ProtectedRoute allowedRole="tasker" />}>
          <Route path="/tasker/dashboard" element={<TaskerDashboard />} />
        </Route>

        {/* Business routes */}
        <Route element={<ProtectedRoute allowedRole="business" />}>
          <Route path="/business/dashboard" element={<BusinessDashboard />} />
        </Route> 

        {/* Admin routes */}
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route element={<ProtectedRoute allowedRole="admin" />}>
          <Route path="/admin" element={<AdminDashboard />} />
        </Route>
        <Route path="/admin/tasks" element={<TaskCardVerification />} />
        <Route element={<ProtectedRoute allowedRole="admin" />}>
  <Route path="/admin" element={<AdminDashboard />} />
  <Route path="/admin/taskers" element={<TaskerVerification />} />
  <Route path="/admin/businesses" element={<BusinessVerification />} />
  <Route path="/admin/users" element={<UserManagement />} />
  <Route path="/admin/settings" element={<AdminSettings />} />
</Route>

        {/* Unknown routes */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  )
}

export default App