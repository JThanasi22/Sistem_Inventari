import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout'
import { useAuth } from './context/AuthContext'
import { useTranslation } from './i18n'
import DashboardPage from './pages/DashboardPage'
import InventoryPage from './pages/InventoryPage'
import ProductEditPage from './pages/ProductEditPage'
import DataSyncPage from './pages/DataSyncPage'
import ExcelEditorTestPage from './pages/ExcelEditorTestPage'
import AlertsPage from './pages/AlertsPage'
import PlaceholderPage from './pages/PlaceholderPage'
import SettingsPage from './pages/SettingsPage'
import ProfilePage from './pages/ProfilePage'
import ProductionPage from './pages/ProductionPage'
import WorkOrderCreatePage from './pages/WorkOrderCreatePage'
import WorkOrderDetailPage from './pages/WorkOrderDetailPage'
import LoginPage from './pages/LoginPage'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return children
}

function AppRoutes() {
  const { t } = useTranslation()

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="inventory" element={<InventoryPage />} />
        <Route path="inventory/:id/edit" element={<ProductEditPage />} />
        <Route path="import-export" element={<DataSyncPage />} />
        <Route path="import-export/excel-preview" element={<ExcelEditorTestPage />} />
        <Route path="production" element={<ProductionPage />} />
        <Route path="production/new" element={<WorkOrderCreatePage />} />
        <Route path="production/:id" element={<WorkOrderDetailPage />} />
        <Route path="alerts" element={<AlertsPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route
          path="support"
          element={<PlaceholderPage title={t('app.supportTitle')} description={t('app.supportDescription')} />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}
