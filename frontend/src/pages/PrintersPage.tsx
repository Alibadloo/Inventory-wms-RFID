import { useEffect, useState } from 'react'
import { printerApi } from '../services/api'
import { ZebraPrinter } from '../types'
import { Printer, Plus, Wifi, WifiOff, TestTube } from 'lucide-react'
import toast from 'react-hot-toast'

export default function PrintersPage() {
  const [printers, setPrinters] = useState<ZebraPrinter[]>([])
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ name:'', ip_address:'', port:9100, model:'', label_width_mm:100, label_height_mm:50, dpi:203, warehouse_id:'' })

  const load = () => printerApi.list().then(r=>setPrinters(r.data)).catch(()=>{})
  useEffect(()=>{ load() },[])

  const handleCreate = async () => {
    try { await printerApi.create(form); toast.success('چاپگر اضافه شد'); setShowModal(false); load() }
    catch(e:any){ toast.error(e.response?.data?.detail||'خطا') }
  }

  const handleTest = async (id:string) => {
    try {
      const r = await printerApi.test(id)
      toast[r.data.online?'success':'error'](r.data.online?'چاپگر آنلاین است':'چاپگر آفلاین است')
    } catch { toast.error('خطا در بررسی وضعیت') }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2"><Printer size={22}/>مدیریت چاپگرهای Zebra</h2>
        <button className="btn-primary flex items-center gap-2" onClick={()=>setShowModal(true)}><Plus size={16}/>چاپگر جدید</button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {printers.map((p:any)=>(
          <div key={p.id} className="card">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center"><Printer size={22} className="text-purple-600"/></div>
              <div>
                <div className="font-semibold">{p.name}</div>
                <div className="text-xs text-gray-400">{p.ip_address}:{p.port}</div>
              </div>
              <span className={`mr-auto text-xs px-2 py-0.5 rounded-full ${p.status==='online'?'badge-green':'badge-red'}`}>{p.status==='online'?'آنلاین':'آفلاین'}</span>
            </div>
            <div className="flex gap-2 mt-3">
              <button onClick={()=>handleTest(p.id)} className="btn-secondary flex-1 flex items-center justify-center gap-1 text-xs py-1.5"><TestTube size={14}/>تست اتصال</button>
            </div>
          </div>
        ))}
        {printers.length===0&&<div className="col-span-3 text-center py-16 text-gray-400"><Printer size={40} className="mx-auto mb-3 opacity-30"/><p>چاپگری تعریف نشده</p></div>}
      </div>
      {showModal&&(
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={()=>setShowModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6" onClick={e=>e.stopPropagation()}>
            <h3 className="font-bold text-lg mb-4">چاپگر Zebra جدید</h3>
            <div className="grid grid-cols-2 gap-3">
              {[['name','نام چاپگر'],['ip_address','آدرس IP'],['model','مدل']].map(([k,l])=>(
                <div key={k}><label className="text-xs font-medium text-gray-600 block mb-1">{l}</label>
                  <input className="input" value={(form as any)[k]} onChange={e=>setForm(p=>({...p,[k]:e.target.value}))}/></div>
              ))}
              {[['port','پورت',9100],['label_width_mm','عرض لیبل (mm)',100],['label_height_mm','ارتفاع لیبل (mm)',50],['dpi','DPI',203]].map(([k,l,def])=>(
                <div key={k as string}><label className="text-xs font-medium text-gray-600 block mb-1">{l as string}</label>
                  <input type="number" className="input" value={(form as any)[k as string]} onChange={e=>setForm(p=>({...p,[k as string]:+e.target.value}))}/></div>
              ))}
            </div>
            <div className="flex gap-3 mt-4">
              <button className="btn-primary flex-1" onClick={handleCreate}>ذخیره</button>
              <button className="btn-secondary flex-1" onClick={()=>setShowModal(false)}>انصراف</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
