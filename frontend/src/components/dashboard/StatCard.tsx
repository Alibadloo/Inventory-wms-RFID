import { LucideIcon } from 'lucide-react'

interface StatCardProps {
  icon: LucideIcon
  label: string
  value?: number | string
  sub?: string
  color?: string
  trend?: { value: number; positive: boolean }
}

export default function StatCard({ icon: Icon, label, value, sub, color = 'bg-blue-500', trend }: StatCardProps) {
  return (
    <div className="card flex items-center gap-4 hover:shadow-md transition-shadow">
      <div className={`w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
        <Icon size={26} className="text-white" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-2xl font-bold text-gray-800">
          {value != null ? (typeof value === 'number' ? value.toLocaleString() : value) : '...'}
        </div>
        <div className="text-sm text-gray-500 truncate">{label}</div>
        {sub && <div className="text-xs text-gray-400 mt-0.5">{sub}</div>}
      </div>
      {trend && (
        <div className={`text-xs font-medium px-2 py-1 rounded-full ${trend.positive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {trend.positive ? '↑' : '↓'} {Math.abs(trend.value)}%
        </div>
      )}
    </div>
  )
}
