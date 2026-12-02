import { lazy, Suspense, useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/auth/ProtectedRoute'

const HomePage = lazy(() => import('./pages/public/HomePage'))
const TermsPage = lazy(() => import('./pages/public/TermsPage'))
const LoginPage = lazy(() => import('./pages/auth/LoginPage'))
const SignupPage = lazy(() => import('./pages/auth/SignupPage'))
const AdminLoginPage = lazy(() => import('./pages/auth/AdminLoginPage'))
const ResetPasswordPage = lazy(() => import('./pages/auth/ResetPasswordPage'))

const CustomerDashboard = lazy(() => import('./pages/dashboards/CustomerDashboard'))
const TaskerDashboard = lazy(() => import('./pages/dashboards/TaskerDashboard'))
const BusinessDashboard = lazy(() => import('./pages/dashboards/BusinessDashboard'))
const AdminDashboard = lazy(() => import('./pages/dashboards/AdminDashboard'))

const TaskerVerification = lazy(() => import('./pages/admin/TaskerVerification'))
const TaskCardVerification = lazy(() => import('./pages/admin/TaskCardVerification'))
const BusinessVerification = lazy(() => import('./pages/admin/BusinessVerification'))
const UserManagement = lazy(() => import('./pages/admin/UserManagement'))
const CustomerVerification = lazy(() => import('./pages/admin/CustomerVerification'))
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings'))

const BusinessStorefrontPage = lazy(() =>
  import('./pages/marketplace/MarketplacePages').then((module) => ({
    default: module.BusinessStorefrontPage,
  })),
)
const CustomerErrandsPage = lazy(() =>
  import('./pages/marketplace/MarketplacePages').then((module) => ({
    default: module.CustomerErrandsPage,
  })),
)
const MarketplacePage = lazy(() =>
  import('./pages/marketplace/MarketplacePages').then((module) => ({
    default: module.MarketplacePage,
  })),
)
const PostErrandPage = lazy(() =>
  import('./pages/marketplace/MarketplacePages').then((module) => ({
    default: module.PostErrandPage,
  })),
)
const TaskerJobsPage = lazy(() =>
  import('./pages/marketplace/MarketplacePages').then((module) => ({
    default: module.TaskerJobsPage,
  })),
)
const TaskerOpportunitiesPage = lazy(() =>
  import('./pages/marketplace/MarketplacePages').then((module) => ({
    default: module.TaskerOpportunitiesPage,
  })),
)

const BusinessOrdersPage = lazy(() =>
  import('./pages/workspace/WorkspacePages').then((module) => ({
    default: module.BusinessOrdersPage,
  })),
)
const BusinessProductsPage = lazy(() =>
  import('./pages/workspace/WorkspacePages').then((module) => ({
    default: module.BusinessProductsPage,
  })),
)
const BusinessStorefrontManagerPage = lazy(() =>
  import('./pages/workspace/WorkspacePages').then((module) => ({
    default: module.BusinessStorefrontManagerPage,
  })),
)
const BusinessVerificationApplicationPage = lazy(() =>
  import('./pages/workspace/WorkspacePages').then((module) => ({
    default: module.BusinessVerificationApplicationPage,
  })),
)
const MessagesPage = lazy(() =>
  import('./pages/workspace/WorkspacePages').then((module) => ({
    default: module.MessagesPage,
  })),
)
const ProfilePage = lazy(() =>
  import('./pages/workspace/WorkspacePages').then((module) => ({
    default: module.ProfilePage,
  })),
)
const TaskerDirectoryPage = lazy(() =>
  import('./pages/workspace/WorkspacePages').then((module) => ({
    default: module.TaskerDirectoryPage,
  })),
)
const TaskerEarningsPage = lazy(() =>
  import('./pages/workspace/WorkspacePages').then((module) => ({
    default: module.TaskerEarningsPage,
  })),
)
const TaskerVerificationApplicationPage = lazy(() =>
  import('./pages/workspace/WorkspacePages').then((module) => ({
    default: module.TaskerVerificationApplicationPage,
  })),
)

function App() {
  useEffect(() => {
    const savedTheme = localStorage.getItem('erranders-theme')
    document.documentElement.dataset.theme = savedTheme === 'dark' ? 'dark' : 'light'
  }, [])

  return (
    <AuthProvider>
      <Suspense
        fallback={
          <div
            className="flex min-h-screen items-center justify-center bg-[#F5F5F0] text-sm font-medium text-[#31545A]"
            role="status"
            aria-live="polite"
          >
            Loading Errandas...
          </div>
        }
      >
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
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
      </Suspense>
    </AuthProvider>
  )
}

export default App
