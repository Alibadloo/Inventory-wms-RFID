import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useAuthStore } from './store/authStore'
import Layout from './components/common/Layout'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import WarehousePage from './pages/WarehousePage'
import RFIDReadersPage from './pages/RFIDReadersPage'
import RFIDTagsPage from './pages/RFIDTagsPage'
import InboundPermitsPage from './pages/InboundPermitsPage'
import OutboundPermitsPage from './pages/OutboundPermitsPage'
import InventoryPage from './pages/InventoryPage'
import ProductsPage from './pages/ProductsPage'
import PrintersPage from './pages/PrintersPage'
import AlertsPage from './pages/AlertsPage'
import ReportsPage from './pages/ReportsPage'
import UsersPage from './pages/UsersPage'
import CustomsFilePage from './pages/CustomsFilePage'
import LicensePage from './pages/LicensePage'

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore()
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-center" toastOptions={{ duration: 3000, style: { fontFamily: 'Vazirmatn, Tahoma, sans-serif', direction: 'rtl' } }} />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="warehouses" element={<WarehousePage />} />
          <Route path="rfid/readers" element={<RFIDReadersPage />} />
          <Route path="rfid/tags" element={<RFIDTagsPage />} />
          <Route path="permits/inbound" element={<InboundPermitsPage />} />
          <Route path="permits/outbound" element={<OutboundPermitsPage />} />
          <Route path="inventory" element={<InventoryPage />} />
          <Route path="products" element={<ProductsPage />} />
          <Route path="printers" element={<PrintersPage />} />
          <Route path="alerts" element={<AlertsPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="users" element={<UsersPage />} />
          <Route path="customs" element={<CustomsFilePage />} />
          <Route path="license" element={<LicensePage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
