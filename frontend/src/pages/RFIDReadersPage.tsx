import { useEffect, useState } from 'react'
import { rfidApi } from '../services/api'
import { RFIDReader } from '../types'
import { Radio, Plus, Trash2, Edit2, Wifi, WifiOff } from 'lucide-react'
import toast from 'react-hot-toast'

const PROTOCOLS = ['tcp', 'udp']
const DEDUP_OPTIONS = [1, 5, 10, 30, 60]

export default function RFIDReadersPage() {
  const [readers, setReaders] = useState<RFIDReader[]>([])
  const [showModal, setShowModal] = useState(false)
  const [editReader, setEditReader] = useState<RFIDReader | null>(null)
  const [form, setForm] = useState({ name: '', ip_address: '', port: 5084, brand: '', model: '', protocol: 'tcp', antenna_count: 4, rssi_min: -80, rssi_max: 0, dedup_seconds: 5, warehouse_id: '' })

  const load = () => rfidApi.listReaders().then(r => setReaders(r.data)).catch(() => {})
  useEffect(() => { load() }, [])

  const handleSave = async () => {
    try {
      if (editReader) await rfidApi.updateReader(editReader.id, form)
      else await rfidApi.createReader(form)
      toast.success('Reader ذخیره شد')
      setShowModal(false); setEditReader(null); load()
    } catch (e: any) { toast.error(e.response?.data?.detail || 'خطا') }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('حذف شود؟')) return
    try { await rfidApi.deleteReader(id); toast.success('حذف شد'); load() } catch { toast.error('خطا') }
  }

  const openAdd = () => { setEditReader(null); setForm({ name: '', ip_address: '', port: 5084, brand: '', model: '', protocol: 'tcp', antenna_count: 4, rssi_min: -80, rssi_max: 0, dedup_seconds: 5, warehouse_id: '' }); setShowModal(true) }
  const openEdit = (r: RFIDReader) => { setEditReader(r); setForm({ name: r.name, ip_address: r.ip_address, port: r.port, brand: r.brand || '', model: r.model || '', protocol: r.protocol, antenna_count: r.antenna_count, rssi_min: r.rssi_min, rssi_max: r.rssi_max, dedup_seconds: r.dedup_seconds, warehouse_id: r.warehouse_id }); setShowModal(true) }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2"><Radio size={22} />مدیریت RFID Readerها</h2>
        <button className="btn-primary flex items-center gap-2" onClick={openAdd}><Plus size={16} />افزودن Reader</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {readers.map(r => (
          <div key={r.id} className="card">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                {r.status === 'online' ? <Wifi size={18} className="text-green-500" /> : <WifiOff size={18} className="text-red-400" />}
                <div>
                  <div className="font-semibold text-gray-800">{r.name}</div>
                  <div className="text-xs text-gray-400">{r.brand} {r.model}</div>
                </div>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded-full ${r.status === 'online' ? 'badge-green' : 'badge-red'}`}>{r.status === 'online' ? 'آنلاین' : 'آفلاین'}</span>
            </div>
            <div className="space-y-1 text-sm text-gray-600">
              <div className="flex justify-between"><span>آدرس IP:</span><span className="font-mono">{r.ip_address}:{r.port}</span></div>
              <div className="flex justify-between"><span>پروتکل:</span><span className="uppercase font-mono">{r.protocol}</span></div>
              <div className="flex justify-between"><span>تعداد آنتن:</span><span>{r.antenna_count}</span></div>
              <div className="flex justify-between"><span>RSSI:</span><span>{r.rssi_min} تا {r.rssi_max} dBm</span></div>
              <div className="flex justify-between"><span>حذف تکراری:</span><span>{r.dedup_seconds} ثانیه</span></div>
            </div>
            <div className="flex gap-2 mt-4 pt-3 border-t border-gray-100">
              <button onClick={() => openEdit(r)} className="btn-secondary flex-1 flex items-center justify-center gap-1 text-xs py-1.5"><Edit2 size={14} />ویرایش</button>
              <button onClick={() => handleDelete(r.id)} className="btn-danger flex-1 flex items-center justify-center gap-1 text-xs py-1.5"><Trash2 size={14} />حذف</button>
            </div>
          </div>
        ))}
        {readers.length === 0 && (
          <div className="col-span-3 text-center py-16 text-gray-400">
            <Radio size={40} className="mx-auto mb-3 opacity-30" />
            <p>هیچ Readerی تعریف نشده است</p>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6" onClick={e => e.stopPropagation()}>
            <h3 className="font-bold text-lg mb-4">{editReader ? 'ویرایش Reader' : 'افزودن Reader جدید'}</h3>
            <div className="grid grid-cols-2 gap-3">
              {[['name','نام',false],['ip_address','آدرس IP',false],['brand','برند',false],['model','مدل',false]].map(([k,l]) => (
                <div key={k as string}>
                  <label className="text-xs font-medium text-gray-600 block mb-1">{l as string}</label>
                  <input className="input" value={(form as any)[k as string]} onChange={e => setForm(p => ({...p, [k as string]: e.target.value}))} />
                </div>
              ))}
              <div><label className="text-xs font-medium text-gray-600 block mb-1">پورت</label>
                <input type="number" className="input" value={form.port} onChange={e => setForm(p => ({...p, port: +e.target.value}))} /></div>
              <div><label className="text-xs font-medium text-gray-600 block mb-1">پروتکل</label>
                <select className="input" value={form.protocol} onChange={e => setForm(p => ({...p, protocol: e.target.value}))}>
                  {PROTOCOLS.map(p => <option key={p} value={p}>{p.toUpperCase()}</option>)}</select></div>
              <div><label className="text-xs font-medium text-gray-600 block mb-1">تعداد آنتن</label>
                <input type="number" className="input" min={1} max={8} value={form.antenna_count} onChange={e => setForm(p => ({...p, antenna_count: +e.target.value}))} /></div>
              <div><label className="text-xs font-medium text-gray-600 block mb-1">حذف تکراری (ثانیه)</label>
                <select className="input" value={form.dedup_seconds} onChange={e => setForm(p => ({...p, dedup_seconds: +e.target.value}))}>
                  {DEDUP_OPTIONS.map(o => <option key={o} value={o}>{o} ثانیه</option>)}</select></div>
              <div><label className="text-xs font-medium text-gray-600 block mb-1">RSSI حداقل</label>
                <input type="number" className="input" value={form.rssi_min} onChange={e => setForm(p => ({...p, rssi_min: +e.target.value}))} /></div>
              <div><label className="text-xs font-medium text-gray-600 block mb-1">RSSI حداکثر</label>
                <input type="number" className="input" value={form.rssi_max} onChange={e => setForm(p => ({...p, rssi_max: +e.target.value}))} /></div>
            </div>
            <div className="flex gap-3 mt-5">
              <button className="btn-primary flex-1" onClick={handleSave}>ذخیره</button>
              <button className="btn-secondary flex-1" onClick={() => setShowModal(false)}>انصراف</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
