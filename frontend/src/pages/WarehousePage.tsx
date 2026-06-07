import { useEffect, useState } from 'react'
import { warehouseApi } from '../services/api'
import { Warehouse } from '../types'
import { Building2, Plus, MapPin } from 'lucide-react'
import toast from 'react-hot-toast'

export default function WarehousePage() {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([])
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ name:'', code:'', location:'', address:'' })

  const load = () => warehouseApi.list().then(r => setWarehouses(r.data)).catch(()=>{})
  useEffect(()=>{ load() },[])

  const handleCreate = async () => {
    try { await warehouseApi.create(form); toast.success('انبار ایجاد شد'); setShowModal(false); load() }
    catch(e:any){ toast.error(e.response?.data?.detail||'خطا') }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2"><Building2 size={22}/>مدیریت انبارها</h2>
        <button className="btn-primary flex items-center gap-2" onClick={()=>setShowModal(true)}><Plus size={16}/>انبار جدید</button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {warehouses.map(w=>(
          <div key={w.id} className="card">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center"><Building2 size={22} className="text-blue-600"/></div>
                <div><div className="font-semibold text-gray-800">{w.name}</div><div className="text-xs text-gray-400 font-mono">{w.code}</div></div>
              </div>
              <span className={w.is_active?'badge-green':'badge-red'}>{w.is_active?'فعال':'غیرفعال'}</span>
            </div>
            {w.location&&<div className="flex items-center gap-1 text-sm text-gray-500 mt-2"><MapPin size={14}/>{w.location}</div>}
            {w.address&&<div className="text-xs text-gray-400 mt-1">{w.address}</div>}
          </div>
        ))}
        {warehouses.length===0&&<div className="col-span-3 text-center py-16 text-gray-400"><Building2 size={40} className="mx-auto mb-3 opacity-30"/><p>انباری تعریف نشده</p></div>}
      </div>
      {showModal&&(
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={()=>setShowModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6" onClick={e=>e.stopPropagation()}>
            <h3 className="font-bold text-lg mb-4">انبار جدید</h3>
            <div className="space-y-3">
              {[['name','نام انبار'],['code','کد انبار'],['location','موقعیت']].map(([k,l])=>(
                <div key={k}><label className="text-xs font-medium text-gray-600 block mb-1">{l}</label>
                  <input className="input" value={(form as any)[k]} onChange={e=>setForm(p=>({...p,[k]:e.target.value}))}/></div>
              ))}
              <div><label className="text-xs font-medium text-gray-600 block mb-1">آدرس</label>
                <textarea className="input h-16 resize-none" value={form.address} onChange={e=>setForm(p=>({...p,address:e.target.value}))}/></div>
            </div>
            <div className="flex gap-3 mt-4">
              <button className="btn-primary flex-1" onClick={handleCreate}>ایجاد</button>
              <button className="btn-secondary flex-1" onClick={()=>setShowModal(false)}>انصراف</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
