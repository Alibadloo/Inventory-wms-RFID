import { useEffect, useState } from 'react'
import { inboundApi } from '../services/api'
import { InboundPermit, PermitStatus } from '../types'
import { ArrowDownToLine, Plus, ChevronRight } from 'lucide-react'
import toast from 'react-hot-toast'

const STATUS_LABELS: Record<PermitStatus, string> = {
  draft: 'پیش‌نویس', pending: 'در انتظار', approved: 'تأیید شده',
  in_progress: 'در حال انجام', completed: 'تکمیل‌شده', cancelled: 'لغو شده'
}
const STATUS_COLORS: Record<PermitStatus, string> = {
  draft: 'badge-gray', pending: 'badge-yellow', approved: 'badge-blue',
  in_progress: 'badge-blue', completed: 'badge-green', cancelled: 'badge-red'
}

export default function InboundPermitsPage() {
  const [permits, setPermits] = useState<InboundPermit[]>([])
  const [showModal, setShowModal] = useState(false)
  const [selected, setSelected] = useState<InboundPermit | null>(null)
  const [scanBarcode, setScanBarcode] = useState('')
  const [form, setForm] = useState({ supplier: '', bill_of_lading: '', truck_number: '', driver_name: '', driver_phone: '', customs_declaration: '', notes: '', warehouse_id: '' })

  const load = () => inboundApi.list().then(r => setPermits(r.data)).catch(() => {})
  useEffect(() => { load() }, [])

  const handleCreate = async () => {
    try {
      await inboundApi.create({ ...form, items: [] })
      toast.success('مجوز ورود ایجاد شد'); setShowModal(false); load()
    } catch (e: any) { toast.error(e.response?.data?.detail || 'خطا') }
  }

  const handleStatusUpdate = async (id: string, status: PermitStatus) => {
    try {
      await inboundApi.updateStatus(id, status)
      toast.success('وضعیت بروزرسانی شد'); load()
      if (selected?.id === id) setSelected(p => p ? { ...p, status } : null)
    } catch { toast.error('خطا') }
  }

  const handleScan = async () => {
    if (!selected || !scanBarcode) return
    try {
      const r = await inboundApi.scanItem(selected.id, scanBarcode)
      if (r.data.found) toast.success(`کالا اسکن شد: ${r.data.product_name || scanBarcode}`)
      else toast.error('کالا یافت نشد')
      setScanBarcode('')
    } catch { toast.error('خطا در اسکن') }
  }

  if (selected) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <button onClick={() => setSelected(null)} className="text-blue-600 hover:underline flex items-center gap-1 text-sm"><ChevronRight size={16} />بازگشت</button>
          <h2 className="text-lg font-bold text-gray-800">مجوز ورود: {selected.permit_number}</h2>
          <span className={STATUS_COLORS[selected.status]}>{STATUS_LABELS[selected.status]}</span>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="card space-y-2 text-sm">
            <h3 className="font-semibold mb-3">اطلاعات مجوز</h3>
            {[['تامین‌کننده', selected.supplier],['بارنامه', selected.bill_of_lading],['شماره کامیون', selected.truck_number],['راننده', selected.driver_name],['اظهارنامه', selected.customs_declaration]].map(([l,v]) => v && (
              <div key={l} className="flex justify-between border-b pb-1"><span className="text-gray-500">{l}</span><span className="font-medium">{v}</span></div>
            ))}
          </div>
          <div className="card">
            <h3 className="font-semibold mb-3">اسکن کالا</h3>
            <div className="flex gap-2">
              <input className="input flex-1" placeholder="بارکد کالا را اسکن یا تایپ کنید" value={scanBarcode}
                onChange={e => setScanBarcode(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleScan()} />
              <button className="btn-primary" onClick={handleScan}>اسکن</button>
            </div>
            <div className="mt-4 space-y-2">
              <div className="flex gap-2 flex-wrap">
                {(['pending','approved','in_progress','completed','cancelled'] as PermitStatus[]).map(s => (
                  <button key={s} onClick={() => handleStatusUpdate(selected.id, s)}
                    className={`text-xs px-3 py-1.5 rounded-lg border transition-colors ${selected.status === s ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-300 text-gray-600 hover:border-blue-400'}`}>
                    {STATUS_LABELS[s]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2"><ArrowDownToLine size={22} />مجوزهای ورود کالا</h2>
        <button className="btn-primary flex items-center gap-2" onClick={() => setShowModal(true)}><Plus size={16} />مجوز جدید</button>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="text-right text-gray-500 border-b">
            {['شماره مجوز','تامین‌کننده','کامیون','راننده','اظهارنامه','وضعیت','تاریخ','عملیات'].map(h => <th key={h} className="pb-3 font-medium px-2">{h}</th>)}
          </tr></thead>
          <tbody>
            {permits.map(p => (
              <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="py-2.5 px-2 font-mono text-blue-600 font-medium">{p.permit_number}</td>
                <td className="py-2.5 px-2">{p.supplier || '-'}</td>
                <td className="py-2.5 px-2">{p.truck_number || '-'}</td>
                <td className="py-2.5 px-2">{p.driver_name || '-'}</td>
                <td className="py-2.5 px-2">{p.customs_declaration || '-'}</td>
                <td className="py-2.5 px-2"><span className={STATUS_COLORS[p.status]}>{STATUS_LABELS[p.status]}</span></td>
                <td className="py-2.5 px-2 text-gray-400 text-xs">{new Date(p.created_at).toLocaleDateString('fa-IR')}</td>
                <td className="py-2.5 px-2">
                  <button onClick={() => setSelected(p)} className="text-blue-600 hover:underline text-xs">مشاهده</button>
                </td>
              </tr>
            ))}
            {permits.length === 0 && <tr><td colSpan={8} className="text-center py-8 text-gray-400">مجوز ورودی ثبت نشده</td></tr>}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6" onClick={e => e.stopPropagation()}>
            <h3 className="font-bold text-lg mb-4">مجوز ورود جدید</h3>
            <div className="grid grid-cols-2 gap-3">
              {[['supplier','تامین‌کننده'],['bill_of_lading','شماره بارنامه'],['truck_number','شماره کامیون'],['driver_name','نام راننده'],['driver_phone','تلفن راننده'],['customs_declaration','اظهارنامه گمرکی']].map(([k,l]) => (
                <div key={k}><label className="text-xs font-medium text-gray-600 block mb-1">{l}</label>
                  <input className="input" value={(form as any)[k]} onChange={e => setForm(p => ({...p, [k]: e.target.value}))} /></div>
              ))}
              <div className="col-span-2"><label className="text-xs font-medium text-gray-600 block mb-1">توضیحات</label>
                <textarea className="input h-20 resize-none" value={form.notes} onChange={e => setForm(p => ({...p, notes: e.target.value}))} /></div>
            </div>
            <div className="flex gap-3 mt-4">
              <button className="btn-primary flex-1" onClick={handleCreate}>ایجاد مجوز</button>
              <button className="btn-secondary flex-1" onClick={() => setShowModal(false)}>انصراف</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
