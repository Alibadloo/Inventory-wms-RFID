import { useEffect, useState } from 'react'
import { alertApi } from '../services/api'
import { Alert } from '../types'
import { Bell, AlertTriangle, CheckCircle, Info } from 'lucide-react'
import toast from 'react-hot-toast'

const TYPE_LABELS: Record<string,string> = {
  unauthorized_exit:'خروج غیرمجاز', unknown_epc:'EPC ناشناس', reader_offline:'Reader آفلاین',
  printer_offline:'چاپگر آفلاین', duplicate_tag:'تگ تکراری', license_expiry:'انقضای لایسنس', system:'سیستم'
}
const SEV_ICON: Record<string,any> = { critical:AlertTriangle, error:AlertTriangle, warning:AlertTriangle, info:Info }
const SEV_COLOR: Record<string,string> = { critical:'text-red-600', error:'text-red-500', warning:'text-yellow-500', info:'text-blue-500' }
const SEV_BG: Record<string,string> = { critical:'bg-red-50 border-red-200', error:'bg-red-50 border-red-100', warning:'bg-yellow-50 border-yellow-200', info:'bg-blue-50 border-blue-200' }

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [unreadOnly, setUnreadOnly] = useState(false)

  const load = (u=unreadOnly) => alertApi.list(u).then(r=>setAlerts(r.data)).catch(()=>{})
  useEffect(()=>{ load() },[])

  const handleMarkRead = async (id:string) => {
    await alertApi.markRead(id); load()
  }
  const handleMarkAll = async () => {
    await alertApi.markAllRead(); toast.success('همه خوانده شد'); load()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2"><Bell size={22}/>هشدارها</h2>
        <div className="flex gap-3">
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={unreadOnly} onChange={e=>{setUnreadOnly(e.target.checked);load(e.target.checked)}} className="rounded"/>
            فقط خوانده‌نشده
          </label>
          <button className="btn-secondary text-sm" onClick={handleMarkAll}>علامت‌گذاری همه</button>
        </div>
      </div>
      <div className="space-y-3">
        {alerts.map(a=>{
          const Icon = SEV_ICON[a.severity]||Info
          return (
            <div key={a.id} className={`border rounded-xl p-4 flex items-start gap-3 transition-opacity ${a.is_read?'opacity-60':''} ${SEV_BG[a.severity]||'bg-gray-50 border-gray-200'}`}>
              <Icon size={20} className={SEV_COLOR[a.severity]||'text-gray-500'} />
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-sm">{a.title}</span>
                  <span className="text-xs text-gray-500">{TYPE_LABELS[a.alert_type]||a.alert_type}</span>
                  {!a.is_read&&<span className="badge-blue text-xs">جدید</span>}
                </div>
                {a.message&&<p className="text-sm text-gray-600 mt-1">{a.message}</p>}
                <p className="text-xs text-gray-400 mt-1">{new Date(a.created_at).toLocaleString('fa-IR')}</p>
              </div>
              {!a.is_read&&<button onClick={()=>handleMarkRead(a.id)} className="text-xs text-blue-600 hover:underline whitespace-nowrap"><CheckCircle size={14}/></button>}
            </div>
          )
        })}
        {alerts.length===0&&(
          <div className="text-center py-16 text-gray-400">
            <Bell size={40} className="mx-auto mb-3 opacity-30"/><p>هشداری وجود ندارد</p>
          </div>
        )}
      </div>
    </div>
  )
}
