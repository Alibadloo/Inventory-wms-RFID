import { useEffect, useState, useRef } from 'react'
import { dashboardApi, alertApi } from '../services/api'
import { DashboardData, Alert } from '../types'
import { Package, Wifi, Bell, ArrowDownToLine, ArrowUpFromLine, AlertTriangle, CheckCircle, XCircle } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import toast from 'react-hot-toast'

function StatCard({ icon: Icon, label, value, sub, color }: any) {
  return (
    <div className="card flex items-center gap-4">
      <div className={`w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
        <Icon size={26} className="text-white" />
      </div>
      <div>
        <div className="text-2xl font-bold text-gray-800">{value?.toLocaleString() ?? '...'}</div>
        <div className="text-sm text-gray-500">{label}</div>
        {sub && <div className="text-xs text-gray-400 mt-0.5">{sub}</div>}
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [rfidEvents, setRfidEvents] = useState<any[]>([])
  const wsRef = useRef<WebSocket | null>(null)

  useEffect(() => {
    dashboardApi.get().then(r => setData(r.data)).catch(() => {})
    alertApi.list(true).then(r => setAlerts(r.data)).catch(() => {})

    // WebSocket for live RFID events
    const wsUrl = `${window.location.protocol === 'https:' ? 'wss' : 'ws'}://${window.location.host}/api/v1/ws/rfid`
    const ws = new WebSocket(wsUrl)
    wsRef.current = ws
    ws.onmessage = (e) => {
      try {
        const ev = JSON.parse(e.data)
        if (ev.epc) {
          setRfidEvents(prev => [{ ...ev, time: new Date().toLocaleTimeString('fa-IR') }, ...prev].slice(0, 20))
          toast.success(`EPC: ${ev.epc} - آنتن ${ev.antenna}`, { duration: 2000, icon: '📡' })
        }
      } catch {}
    }
    return () => ws.close()
  }, [])

  const pieData = data ? [
    { name: 'موجود', value: data.inventory.in_stock, color: '#22c55e' },
    { name: 'رزرو', value: data.inventory.reserved, color: '#f59e0b' },
    { name: 'ارسال‌شده', value: data.inventory.shipped, color: '#3b82f6' },
  ] : []

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-gray-800">داشبورد مدیریتی</h2>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Package} label="کل کالاها" value={data?.inventory.total} color="bg-blue-500" sub={`موجود: ${data?.inventory.in_stock ?? 0}`} />
        <StatCard icon={Wifi} label="Readerهای فعال" value={data?.readers.online} color="bg-green-500" sub={`کل: ${data?.readers.total ?? 0}`} />
        <StatCard icon={Bell} label="هشدارهای خوانده‌نشده" value={data?.alerts.unread} color="bg-red-500" />
        <StatCard icon={ArrowDownToLine} label="مجوزهای فعال" value={(data?.permits.active_inbound ?? 0) + (data?.permits.active_outbound ?? 0)} color="bg-purple-500" sub={`ورود: ${data?.permits.active_inbound ?? 0} | خروج: ${data?.permits.active_outbound ?? 0}`} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Reader Status */}
        <div className="card">
          <h3 className="font-semibold text-gray-700 mb-4">وضعیت Readerها</h3>
          <div className="flex items-center gap-4">
            <PieChart width={120} height={120}>
              <Pie data={[
                { value: data?.readers.online ?? 0, fill: '#22c55e' },
                { value: data?.readers.offline ?? 0, fill: '#ef4444' },
              ]} cx={55} cy={55} innerRadius={35} outerRadius={55} dataKey="value">
                {[<Cell key="0" fill="#22c55e"/>, <Cell key="1" fill="#ef4444"/>]}
              </Pie>
            </PieChart>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm"><CheckCircle size={16} className="text-green-500" /><span>آنلاین: {data?.readers.online ?? 0}</span></div>
              <div className="flex items-center gap-2 text-sm"><XCircle size={16} className="text-red-500" /><span>آفلاین: {data?.readers.offline ?? 0}</span></div>
            </div>
          </div>
        </div>

        {/* Inventory Pie */}
        <div className="card">
          <h3 className="font-semibold text-gray-700 mb-4">توزیع موجودی</h3>
          <ResponsiveContainer width="100%" height={120}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={30} outerRadius={55} dataKey="value" label={({ name, value }) => `${name}: ${value}`} labelLine={false}>
                {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Unread Alerts */}
        <div className="card">
          <h3 className="font-semibold text-gray-700 mb-4">هشدارهای اخیر</h3>
          <div className="space-y-2 max-h-32 overflow-y-auto">
            {alerts.length === 0 && <p className="text-sm text-gray-400 text-center py-4">هشداری وجود ندارد</p>}
            {alerts.slice(0, 4).map(a => (
              <div key={a.id} className={`flex items-start gap-2 text-xs p-2 rounded-lg ${a.severity === 'critical' ? 'bg-red-50' : a.severity === 'warning' ? 'bg-yellow-50' : 'bg-blue-50'}`}>
                <AlertTriangle size={14} className={a.severity === 'critical' ? 'text-red-500' : 'text-yellow-500'} />
                <span>{a.title}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Live RFID Events */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <h3 className="font-semibold text-gray-700">رویدادهای RFID لحظه‌ای</h3>
        </div>
        {rfidEvents.length === 0 ? (
          <div className="text-center py-8 text-gray-400 text-sm">
            <Wifi size={32} className="mx-auto mb-2 opacity-30" />
            <p>منتظر دریافت سیگنال RFID...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-right text-gray-500 border-b">
                <th className="pb-2 font-medium">زمان</th><th className="pb-2 font-medium">EPC</th><th className="pb-2 font-medium">Reader</th><th className="pb-2 font-medium">آنتن</th><th className="pb-2 font-medium">RSSI</th>
              </tr></thead>
              <tbody>
                {rfidEvents.map((ev, i) => (
                  <tr key={i} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="py-1.5 text-gray-400">{ev.time}</td>
                    <td className="py-1.5 font-mono text-blue-600">{ev.epc}</td>
                    <td className="py-1.5 text-gray-600">{ev.reader_id?.slice(0,8)}</td>
                    <td className="py-1.5">{ev.antenna}</td>
                    <td className="py-1.5 text-gray-500">{ev.rssi} dBm</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
