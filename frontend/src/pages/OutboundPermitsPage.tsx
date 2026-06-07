import { useEffect, useState } from 'react'
import { outboundApi } from '../services/api'
import { OutboundPermit, PermitStatus } from '../types'
import { ArrowUpFromLine, Plus } from 'lucide-react'
import toast from 'react-hot-toast'

const STATUS_LABELS: Record<PermitStatus,string> = { draft:'پیش‌نویس', pending:'در انتظار', approved:'تأیید شده', in_progress:'در حال انجام', completed:'تکمیل‌شده', cancelled:'لغو شده' }
const STATUS_COLORS: Record<PermitStatus,string> = { draft:'badge-gray', pending:'badge-yellow', approved:'badge-blue', in_progress:'badge-blue', completed:'badge-green', cancelled:'badge-red' }

export default function OutboundPermitsPage() {
  const [permits, setPermits] = useState<OutboundPermit[]>([])
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ customer_name:'', destination:'', driver_name:'', vehicle_plate:'', transport_company:'', notes:'', warehouse_id:'' })

  const load = () => outboundApi.list().then(r => setPermits(r.data)).catch(()=>{})
  useEffect(()=>{ load() },[])

  const handleCreate = async () => {
    try { await outboundApi.create({...form, items:[]}); toast.success('مجوز خروج ایجاد شد'); setShowModal(false); load() }
    catch(e:any){ toast.error(e.response?.data?.detail||'خطا') }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2"><ArrowUpFromLine size={22}/>مجوزهای خروج کالا</h2>
        <button className="btn-primary flex items-center gap-2" onClick={()=>setShowModal(true)}><Plus size={16}/>مجوز جدید</button>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="text-right text-gray-500 border-b">
            {['شماره مجوز','مشتری','مقصد','پلاک','شرکت حمل','وضعیت','تاریخ'].map(h=><th key={h} className="pb-3 font-medium px-2">{h}</th>)}
          </tr></thead>
          <tbody>
            {permits.map(p=>(
              <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="py-2.5 px-2 font-mono text-blue-600 font-medium">{p.permit_number}</td>
                <td className="py-2.5 px-2">{p.customer_name||'-'}</td>
                <td className="py-2.5 px-2">{p.destination||'-'}</td>
                <td className="py-2.5 px-2">{p.vehicle_plate||'-'}</td>
                <td className="py-2.5 px-2">{(p.dynamic_fields as any)?.transport_company||'-'}</td>
                <td className="py-2.5 px-2"><span className={STATUS_COLORS[p.status]}>{STATUS_LABELS[p.status]}</span></td>
                <td className="py-2.5 px-2 text-gray-400 text-xs">{new Date(p.created_at).toLocaleDateString('fa-IR')}</td>
              </tr>
            ))}
            {permits.length===0&&<tr><td colSpan={7} className="text-center py-8 text-gray-400">مجوز خروجی ثبت نشده</td></tr>}
          </tbody>
        </table>
      </div>
      {showModal&&(
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={()=>setShowModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6" onClick={e=>e.stopPropagation()}>
            <h3 className="font-bold text-lg mb-4">مجوز خروج جدید</h3>
            <div className="grid grid-cols-2 gap-3">
              {[['customer_name','مشتری'],['destination','مقصد'],['driver_name','نام راننده'],['vehicle_plate','پلاک خودرو'],['transport_company','شرکت حمل']].map(([k,l])=>(
                <div key={k}><label className="text-xs font-medium text-gray-600 block mb-1">{l}</label>
                  <input className="input" value={(form as any)[k]} onChange={e=>setForm(p=>({...p,[k]:e.target.value}))}/></div>
              ))}
              <div className="col-span-2"><label className="text-xs font-medium text-gray-600 block mb-1">توضیحات</label>
                <textarea className="input h-16 resize-none" value={form.notes} onChange={e=>setForm(p=>({...p,notes:e.target.value}))}/></div>
            </div>
            <div className="flex gap-3 mt-4">
              <button className="btn-primary flex-1" onClick={handleCreate}>ایجاد مجوز</button>
              <button className="btn-secondary flex-1" onClick={()=>setShowModal(false)}>انصراف</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
