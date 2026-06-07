import { useState } from 'react'
import { reportApi } from '../services/api'
import { BarChart3, Download, FileText } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import toast from 'react-hot-toast'

const REPORTS = [
  { key: 'inventory', label: 'موجودی انبار', icon: '📦' },
  { key: 'movements', label: 'جابجایی کالا', icon: '🔄' },
  { key: 'rfidEvents', label: 'رویدادهای RFID', icon: '📡' },
  { key: 'audit', label: 'لاگ سیستم', icon: '🔍' },
]

export default function ReportsPage() {
  const [activeReport, setActiveReport] = useState('inventory')
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const loadReport = async (key: string) => {
    setActiveReport(key)
    setLoading(true)
    setData(null)
    try {
      const fn = (reportApi as any)[key]
      const res = await fn()
      setData(res.data)
    } catch { toast.error('خطا در بارگذاری گزارش') }
    finally { setLoading(false) }
  }

  const exportCSV = () => {
    if (!data) return
    const rows = data.items || data.events || data.logs || []
    if (!rows.length) return
    const keys = Object.keys(rows[0])
    const csv = [keys.join(','), ...rows.map((r: any) => keys.map(k => JSON.stringify(r[k] ?? '')).join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = `${activeReport}.csv`; a.click()
  }

  const chartData = (() => {
    if (!data) return []
    const items = data.items || data.events || data.logs || []
    const byDate: Record<string, number> = {}
    items.forEach((i: any) => {
      const date = new Date(i.received_at || i.timestamp || i.created_at).toLocaleDateString('fa-IR')
      byDate[date] = (byDate[date] || 0) + 1
    })
    return Object.entries(byDate).slice(-10).map(([date, count]) => ({ date, count }))
  })()

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
        <BarChart3 size={22} />گزارشات سیستم
      </h2>

      {/* Report Selector */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {REPORTS.map(r => (
          <button key={r.key} onClick={() => loadReport(r.key)}
            className={`card text-center py-4 cursor-pointer transition-all hover:shadow-md ${activeReport === r.key ? 'ring-2 ring-blue-500 bg-blue-50' : ''}`}>
            <div className="text-3xl mb-2">{r.icon}</div>
            <div className="text-sm font-medium text-gray-700">{r.label}</div>
          </button>
        ))}
      </div>

      {/* Chart */}
      {chartData.length > 0 && (
        <div className="card">
          <h3 className="font-semibold mb-4">{REPORTS.find(r => r.key === activeReport)?.label} - نمودار زمانی</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#3b82f6" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Table */}
      {loading && <div className="card text-center py-8 text-gray-400">در حال بارگذاری...</div>}
      {data && !loading && (
        <div className="card overflow-x-auto">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <FileText size={18} className="text-gray-500" />
              <span className="font-semibold">نتایج ({data.count ?? 0} رکورد)</span>
            </div>
            <button onClick={exportCSV} className="btn-secondary flex items-center gap-2 text-sm">
              <Download size={16} />خروجی CSV
            </button>
          </div>
          <table className="w-full text-xs">
            <tbody>
              {(data.items || data.events || data.logs || []).slice(0, 50).map((row: any, i: number) => (
                <tr key={i} className="border-b border-gray-50 hover:bg-gray-50">
                  {Object.entries(row).slice(0, 6).map(([k, v]) => (
                    <td key={k} className="py-2 px-2">
                      <span className="text-gray-400 text-xs block">{k}</span>
                      <span className="text-gray-700">{String(v ?? '-').slice(0, 40)}</span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
