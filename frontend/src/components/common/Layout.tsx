import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useAuthStore } from '../../store/authStore'
import {
  LayoutDashboard, Warehouse, Radio, Tag, ArrowDownToLine, ArrowUpFromLine,
  Package, Printer, Bell, BarChart3, Users, FileSpreadsheet, Key,
  LogOut, Menu, X, ChevronDown, Wifi, Box
} from 'lucide-react'

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'داشبورد' },
  { to: '/warehouses', icon: Warehouse, label: 'انبارها' },
  { label: 'RFID', icon: Wifi, children: [
    { to: '/rfid/readers', icon: Radio, label: 'Readerها' },
    { to: '/rfid/tags', icon: Tag, label: 'تگ‌ها' },
  ]},
  { label: 'مجوزها', icon: FileSpreadsheet, children: [
    { to: '/permits/inbound', icon: ArrowDownToLine, label: 'ورود کالا' },
    { to: '/permits/outbound', icon: ArrowUpFromLine, label: 'خروج کالا' },
  ]},
  { to: '/inventory', icon: Box, label: 'موجودی' },
  { to: '/products', icon: Package, label: 'کالاها' },
  { to: '/printers', icon: Printer, label: 'چاپگرها' },
  { to: '/alerts', icon: Bell, label: 'هشدارها' },
  { to: '/reports', icon: BarChart3, label: 'گزارشات' },
  { to: '/customs', icon: FileSpreadsheet, label: 'فایل گمرک' },
  { to: '/users', icon: Users, label: 'کاربران' },
  { to: '/license', icon: Key, label: 'لایسنس' },
]

function NavItem({ item }: { item: any }) {
  const [open, setOpen] = useState(false)
  if (item.children) {
    return (
      <div>
        <button onClick={() => setOpen(!open)}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-gray-300 hover:bg-blue-700 hover:text-white transition-colors text-sm">
          <item.icon size={18} />
          <span className="flex-1 text-right">{item.label}</span>
          <ChevronDown size={14} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
        {open && (
          <div className="mr-4 border-r border-blue-700 pr-2 mt-1 space-y-1">
            {item.children.map((c: any) => (
              <NavLink key={c.to} to={c.to}
                className={({ isActive }) => `flex items-center gap-3 px-3 py-1.5 rounded-lg text-sm transition-colors ${isActive ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white hover:bg-blue-700'}`}>
                <c.icon size={16} />{c.label}
              </NavLink>
            ))}
          </div>
        )}
      </div>
    )
  }
  return (
    <NavLink to={item.to}
      className={({ isActive }) => `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${isActive ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-blue-700 hover:text-white'}`}>
      <item.icon size={18} />{item.label}
    </NavLink>
  )
}

export default function Layout() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden" dir="rtl">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-0 overflow-hidden'} bg-blue-900 flex flex-col transition-all duration-300 flex-shrink-0`}>
        <div className="p-4 border-b border-blue-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <Warehouse size={22} className="text-white" />
            </div>
            <div>
              <div className="text-white font-bold text-sm">سامانه WMS</div>
              <div className="text-blue-300 text-xs">هایسنس</div>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto scrollbar-thin">
          {navItems.map((item, i) => <NavItem key={i} item={item} />)}
        </nav>
        <div className="p-3 border-t border-blue-800">
          <div className="flex items-center gap-2 px-3 py-2 mb-2">
            <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
              {user?.full_name?.[0] || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-white text-xs font-medium truncate">{user?.full_name}</div>
              <div className="text-blue-400 text-xs truncate">{user?.role}</div>
            </div>
          </div>
          <button onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 text-red-400 hover:bg-red-900/30 rounded-lg text-sm transition-colors">
            <LogOut size={16} />خروج
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-3">
          <button onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <h1 className="text-gray-800 font-semibold text-sm">سامانه هوشمند مدیریت انبار و رهگیری کالا مبتنی بر RFID UHF</h1>
        </header>
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
