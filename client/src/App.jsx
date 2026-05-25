import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout'
import { useTranslation } from './i18n'
import DashboardPage from './pages/DashboardPage'
import InventoryPage from './pages/InventoryPage'
import ProductEditPage from './pages/ProductEditPage'
import DataSyncPage from './pages/DataSyncPage'
import AlertsPage from './pages/AlertsPage'
import PlaceholderPage from './pages/PlaceholderPage'

function AppRoutes() {
  const { t } = useTranslation()

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="inventory" element={<InventoryPage />} />
        <Route path="inventory/:id/edit" element={<ProductEditPage />} />
        <Route path="import-export" element={<DataSyncPage />} />
        <Route path="alerts" element={<AlertsPage />} />
        <Route
          path="settings"
          element={<PlaceholderPage title={t('app.settingsTitle')} description={t('app.settingsDescription')} />}
        />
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
