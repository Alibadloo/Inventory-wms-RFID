import { useEffect, useState } from 'react'
import { inventoryApi } from '../services/api'
import { Box, Search } from 'lucide-react'

export default function InventoryPage() {
  const [items, setItems] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [summary, setSummary] = useState<Record<string,number>>({})

  useEffect(()=>{
    inventoryApi.list({limit:100}).then(r=>{ setItems(r.data.items); setTotal(r.data.total) }).catch(()=>{})
    inventoryApi.summary().then(r=>setSummary(r.data)).catch(()=>{})
  },[])

  const statusLabel: Record<string,string> = { in_stock:'موجود', reserved:'رزرو', shipped:'ارسال‌شده', quarantine:'قرنطینه', damaged:'معیوب', lost:'مفقود' }
  const statusColor: Record<string,string> = { in_stock:'badge-green', reserved:'badge-yellow', shipped:'badge-blue', quarantine:'badge-yellow', damaged:'badge-red', lost:'badge-red' }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2"><Box size={22}/>موجودی انبار</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Object.entries(summary).map(([s,c])=>(
          <div key={s} className="card text-center">
            <div className="text-2xl font-bold text-gray-800">{c}</div>
            <div className="text-sm text-gray-500 mt-1">{statusLabel[s]||s}</div>
          </div>
        ))}
      </div>
      <div className="card overflow-x-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold">لیست کالاها ({total} آیتم)</h3>
        </div>
        <table className="w-full text-sm">
          <thead><tr className="text-right text-gray-500 border-b">
            {['شناسه','شناسه کالا','شماره سریال','وضعیت','تاریخ ورود'].map(h=><th key={h} className="pb-3 font-medium px-2">{h}</th>)}
          </tr></thead>
          <tbody>
            {items.map((item:any)=>(
              <tr key={item.id} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="py-2 px-2 font-mono text-xs text-gray-400">{item.id.slice(0,8)}</td>
                <td className="py-2 px-2 font-mono text-xs">{item.product_id?.slice(0,8)}</td>
                <td className="py-2 px-2">{item.serial_number||'-'}</td>
                <td className="py-2 px-2"><span className={statusColor[item.status]||'badge-gray'}>{statusLabel[item.status]||item.status}</span></td>
                <td className="py-2 px-2 text-gray-400 text-xs">{new Date(item.received_at).toLocaleDateString('fa-IR')}</td>
              </tr>
            ))}
            {items.length===0&&<tr><td colSpan={5} className="text-center py-8 text-gray-400">کالایی در انبار وجود ندارد</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}
