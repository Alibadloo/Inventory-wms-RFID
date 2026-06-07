import { useEffect, useState } from 'react'
import { rfidApi } from '../services/api'
import { Tag, Search } from 'lucide-react'

export default function RFIDTagsPage() {
  const [tags, setTags] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [events, setEvents] = useState<any[]>([])
  const [selectedEpc, setSelectedEpc] = useState('')

  const load = (epc?:string) => rfidApi.listTags(epc).then(r=>setTags(r.data)).catch(()=>{})
  useEffect(()=>{ load() },[])

  const loadHistory = async (epc:string) => {
    setSelectedEpc(epc)
    rfidApi.tagHistory(epc).then(r=>setEvents(r.data)).catch(()=>{})
  }

  const statusColor: Record<string,string> = { active:'badge-green', inactive:'badge-gray', unknown:'badge-yellow', unauthorized:'badge-red' }
  const statusLabel: Record<string,string> = { active:'فعال', inactive:'غیرفعال', unknown:'ناشناس', unauthorized:'غیرمجاز' }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2"><Tag size={22}/>مدیریت تگ‌های RFID</h2>
      <div className="flex gap-3">
        <div className="relative flex-1 max-w-md">
          <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"/>
          <input className="input pr-9" placeholder="جستجوی EPC..." value={search} onChange={e=>{setSearch(e.target.value);load(e.target.value)}}/>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card overflow-x-auto">
          <h3 className="font-semibold mb-3">لیست تگ‌ها ({tags.length})</h3>
          <table className="w-full text-sm">
            <thead><tr className="text-right text-gray-500 border-b">
              <th className="pb-2 font-medium">EPC</th><th className="pb-2 font-medium">وضعیت</th><th className="pb-2 font-medium">آخرین مشاهده</th><th className="pb-2 font-medium"></th>
            </tr></thead>
            <tbody>
              {tags.map((t:any)=>(
                <tr key={t.id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="py-2 font-mono text-xs text-blue-600">{t.epc}</td>
                  <td className="py-2"><span className={statusColor[t.status]||'badge-gray'}>{statusLabel[t.status]||t.status}</span></td>
                  <td className="py-2 text-gray-400 text-xs">{t.last_seen?new Date(t.last_seen).toLocaleString('fa-IR'):'-'}</td>
                  <td className="py-2"><button onClick={()=>loadHistory(t.epc)} className="text-blue-600 hover:underline text-xs">تاریخچه</button></td>
                </tr>
              ))}
              {tags.length===0&&<tr><td colSpan={4} className="text-center py-6 text-gray-400">تگی یافت نشد</td></tr>}
            </tbody>
          </table>
        </div>
        {selectedEpc&&(
          <div className="card">
            <h3 className="font-semibold mb-3">تاریخچه EPC: <span className="font-mono text-blue-600 text-sm">{selectedEpc}</span></h3>
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {events.map((e:any,i)=>(
                <div key={i} className="flex items-center gap-3 text-xs p-2 bg-gray-50 rounded-lg">
                  <span className="text-gray-400">{new Date(e.timestamp).toLocaleString('fa-IR')}</span>
                  <span>آنتن {e.antenna}</span>
                  <span className="text-gray-500">{e.rssi} dBm</span>
                </div>
              ))}
              {events.length===0&&<p className="text-center text-gray-400 py-4">تاریخچه‌ای یافت نشد</p>}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
