import { useState } from 'react'
import { Shield, Plus, Trash2, Ban } from 'lucide-react'
import { api } from '../../services/api'
import toast from 'react-hot-toast'

interface IPEntry { id: string; ip_address: string; is_blocked: boolean; description?: string }

export default function IPManager() {
  const [entries, setEntries] = useState<IPEntry[]>([])
  const [ip, setIp] = useState('')
  const [desc, setDesc] = useState('')
  const [blocked, setBlocked] = useState(false)
  const [loaded, setLoaded] = useState(false)

  const load = async () => {
    try {
      const res = await api.get('/users/ip-list')
      setEntries(res.data)
      setLoaded(true)
    } catch { toast.error('خطا در بارگذاری') }
  }

  const add = async () => {
    if (!ip) { toast.error('آدرس IP الزامی است'); return }
    try {
      await api.post('/users/ip-list', { ip_address: ip, is_blocked: blocked, description: desc })
      toast.success('IP اضافه شد'); setIp(''); setDesc(''); load()
    } catch { toast.error('خطا') }
  }

  if (!loaded) {
    return (
      <div className="card">
        <div className="flex items-center gap-2 mb-3"><Shield size={18} className="text-blue-600"/><h3 className="font-semibold">مدیریت دسترسی IP</h3></div>
        <button className="btn-secondary" onClick={load}>بارگذاری لیست</button>
      </div>
    )
  }

  return (
    <div className="card">
      <div className="flex items-center gap-2 mb-4"><Shield size={18} className="text-blue-600"/><h3 className="font-semibold">مدیریت دسترسی IP</h3></div>
      <div className="flex gap-2 mb-4">
        <input className="input flex-1" placeholder="192.168.1.100" value={ip} onChange={e=>setIp(e.target.value)} />
        <input className="input flex-1" placeholder="توضیحات (اختیاری)" value={desc} onChange={e=>setDesc(e.target.value)} />
        <label className="flex items-center gap-1.5 text-sm whitespace-nowrap cursor-pointer">
          <input type="checkbox" checked={blocked} onChange={e=>setBlocked(e.target.checked)} />مسدود
        </label>
        <button className="btn-primary flex items-center gap-1" onClick={add}><Plus size={16}/>افزودن</button>
      </div>
      <div className="space-y-2">
        {entries.map(e => (
          <div key={e.id} className={`flex items-center gap-3 p-3 rounded-lg border ${e.is_blocked ? 'bg-red-50 border-red-100' : 'bg-green-50 border-green-100'}`}>
            {e.is_blocked ? <Ban size={16} className="text-red-500"/> : <Shield size={16} className="text-green-500"/>}
            <span className="font-mono text-sm flex-1">{e.ip_address}</span>
            {e.description && <span className="text-xs text-gray-500">{e.description}</span>}
            <span className={`text-xs px-2 py-0.5 rounded-full ${e.is_blocked ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
              {e.is_blocked ? 'مسدود' : 'مجاز'}
            </span>
          </div>
        ))}
        {entries.length === 0 && <p className="text-sm text-gray-400 text-center py-4">لیست IP خالی است - همه آدرس‌ها مجاز هستند</p>}
      </div>
    </div>
  )
}
