import { useEffect, useState } from 'react'
import { licenseApi } from '../services/api'
import { Key, CheckCircle, AlertTriangle, Server } from 'lucide-react'
import toast from 'react-hot-toast'

export default function LicensePage() {
  const [status, setStatus] = useState<any>(null)
  const [key, setKey] = useState('')
  const [activationType, setActivationType] = useState('offline')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    licenseApi.status().then(r => setStatus(r.data)).catch(() => {})
  }, [])

  const handleActivate = async () => {
    if (!key) { toast.error('کلید لایسنس الزامی است'); return }
    setLoading(true)
    try {
      await licenseApi.activate({ license_key: key, activation_type: activationType })
      toast.success('لایسنس با موفقیت فعال شد')
      licenseApi.status().then(r => setStatus(r.data))
    } catch (e: any) { toast.error(e.response?.data?.detail || 'خطا در فعال‌سازی') }
    finally { setLoading(false) }
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2"><Key size={22} />مدیریت لایسنس</h2>

      {/* Current Status */}
      <div className={`card border-2 ${status?.licensed ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}>
        <div className="flex items-center gap-3 mb-4">
          {status?.licensed
            ? <CheckCircle size={28} className="text-green-600" />
            : <AlertTriangle size={28} className="text-red-600" />}
          <div>
            <h3 className="font-bold text-lg">{status?.licensed ? 'لایسنس معتبر' : 'لایسنس فعال نیست'}</h3>
            <p className="text-sm text-gray-500">{status?.message || ''}</p>
          </div>
        </div>
        {status?.licensed && (
          <div className="grid grid-cols-2 gap-3 text-sm">
            {[
              ['مشتری', status.customer_name],
              ['حداکثر کاربران', status.max_users],
              ['حداکثر Reader', status.max_readers],
              ['حداکثر انبار', status.max_warehouses],
              ['تاریخ انقضا', status.valid_until ? new Date(status.valid_until).toLocaleDateString('fa-IR') : 'نامحدود'],
            ].map(([l, v]) => v != null && (
              <div key={l as string} className="bg-white rounded-lg p-3">
                <div className="text-gray-400 text-xs">{l as string}</div>
                <div className="font-semibold text-gray-800">{String(v)}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Activate */}
      <div className="card">
        <h3 className="font-semibold mb-4 flex items-center gap-2"><Server size={18} />فعال‌سازی لایسنس</h3>
        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">کلید لایسنس</label>
            <input className="input font-mono" placeholder="XXXX-XXXX-XXXX-XXXX" value={key} onChange={e => setKey(e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">نوع فعال‌سازی</label>
            <select className="input" value={activationType} onChange={e => setActivationType(e.target.value)}>
              <option value="offline">آفلاین (بدون اینترنت)</option>
              <option value="online">آنلاین</option>
            </select>
          </div>
          <button className="btn-primary w-full py-2.5" onClick={handleActivate} disabled={loading}>
            {loading ? 'در حال فعال‌سازی...' : 'فعال‌سازی لایسنس'}
          </button>
        </div>
      </div>

      {/* Hardware Info */}
      <div className="card bg-gray-50">
        <h3 className="font-semibold mb-3 text-gray-600 text-sm">اطلاعات سخت‌افزاری سرور</h3>
        <p className="text-xs text-gray-500">برای فعال‌سازی آفلاین، اثر انگشت سخت‌افزاری سرور به صورت خودکار محاسبه می‌شود (CPU + Mainboard + MAC Address). این اطلاعات را به تامین‌کننده لایسنس ارائه دهید.</p>
      </div>
    </div>
  )
}
