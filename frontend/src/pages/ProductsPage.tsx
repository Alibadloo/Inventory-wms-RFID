import { useEffect, useState } from 'react'
import { productApi } from '../services/api'
import { Product } from '../types'
import { Package, Plus, Search } from 'lucide-react'
import toast from 'react-hot-toast'

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ name:'', name_en:'', model:'', sku:'', barcode:'', unit:'عدد', customs_code:'', origin_country:'' })

  const load = (q?:string) => productApi.list(q).then(r=>setProducts(r.data)).catch(()=>{})
  useEffect(()=>{ load() },[])

  const handleCreate = async () => {
    try { await productApi.create(form); toast.success('کالا ایجاد شد'); setShowModal(false); load() }
    catch(e:any){ toast.error(e.response?.data?.detail||'خطا') }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2"><Package size={22}/>مدیریت کالاها</h2>
        <button className="btn-primary flex items-center gap-2" onClick={()=>setShowModal(true)}><Plus size={16}/>کالای جدید</button>
      </div>
      <div className="flex gap-3">
        <div className="relative flex-1 max-w-md">
          <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"/>
          <input className="input pr-9" placeholder="جستجو..." value={search} onChange={e=>{setSearch(e.target.value);load(e.target.value)}}/>
        </div>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="text-right text-gray-500 border-b">
            {['نام','مدل','SKU','بارکد','واحد','وضعیت'].map(h=><th key={h} className="pb-3 font-medium px-2">{h}</th>)}
          </tr></thead>
          <tbody>
            {products.map(p=>(
              <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="py-2.5 px-2 font-medium">{p.name}</td>
                <td className="py-2.5 px-2 text-gray-600">{p.model||'-'}</td>
                <td className="py-2.5 px-2 font-mono text-xs">{p.sku||'-'}</td>
                <td className="py-2.5 px-2 font-mono text-xs">{p.barcode||'-'}</td>
                <td className="py-2.5 px-2">{p.unit}</td>
                <td className="py-2.5 px-2"><span className={p.is_active?'badge-green':'badge-red'}>{p.is_active?'فعال':'غیرفعال'}</span></td>
              </tr>
            ))}
            {products.length===0&&<tr><td colSpan={6} className="text-center py-8 text-gray-400">کالایی یافت نشد</td></tr>}
          </tbody>
        </table>
      </div>
      {showModal&&(
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={()=>setShowModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6" onClick={e=>e.stopPropagation()}>
            <h3 className="font-bold text-lg mb-4">کالای جدید</h3>
            <div className="grid grid-cols-2 gap-3">
              {[['name','نام کالا'],['name_en','نام انگلیسی'],['model','مدل'],['sku','SKU'],['barcode','بارکد'],['unit','واحد'],['customs_code','کد گمرکی'],['origin_country','کشور مبدا']].map(([k,l])=>(
                <div key={k}><label className="text-xs font-medium text-gray-600 block mb-1">{l}</label>
                  <input className="input" value={(form as any)[k]} onChange={e=>setForm(p=>({...p,[k]:e.target.value}))}/></div>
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
