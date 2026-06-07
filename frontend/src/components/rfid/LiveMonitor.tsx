import { useState, useEffect } from 'react'
import { useWebSocket } from '../../hooks/useWebSocket'
import { epcDisplay } from '../../utils/format'
import { Wifi, WifiOff, Activity } from 'lucide-react'

interface RFIDEvent {
  epc: string
  reader_id: string
  antenna: number
  rssi: number
  timestamp: string
  time: string
}

export default function LiveMonitor() {
  const [events, setEvents] = useState<RFIDEvent[]>([])
  const [count, setCount] = useState(0)

  const { isConnected } = useWebSocket('/api/v1/ws/rfid', {
    onMessage: (data) => {
      if (data?.epc) {
        const ev: RFIDEvent = { ...data, time: new Date().toLocaleTimeString('fa-IR') }
        setEvents(prev => [ev, ...prev].slice(0, 100))
        setCount(c => c + 1)
      }
    },
  })

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Activity size={18} className="text-blue-600" />
          <h3 className="font-semibold text-gray-700">مانیتور زنده RFID</h3>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-400">{count} رویداد</span>
          <div className={`flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ${isConnected ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
            {isConnected ? <><Wifi size={12} />متصل</> : <><WifiOff size={12} />قطع</>}
          </div>
          {events.length > 0 && (
            <button onClick={() => setEvents([])} className="text-xs text-gray-400 hover:text-gray-600">پاک کردن</button>
          )}
        </div>
      </div>

      {events.length === 0 ? (
        <div className="text-center py-10 text-gray-400">
          <div className="w-12 h-12 border-2 border-dashed border-gray-200 rounded-full flex items-center justify-center mx-auto mb-3">
            <Wifi size={20} className="opacity-30" />
          </div>
          <p className="text-sm">منتظر دریافت سیگنال RFID...</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-gray-100">
          <div className="overflow-y-auto max-h-64">
            <table className="w-full text-xs">
              <thead className="bg-gray-50 sticky top-0">
                <tr className="text-right text-gray-500">
                  <th className="py-2 px-3 font-medium">زمان</th>
                  <th className="py-2 px-3 font-medium">EPC</th>
                  <th className="py-2 px-3 font-medium">آنتن</th>
                  <th className="py-2 px-3 font-medium">RSSI</th>
                </tr>
              </thead>
              <tbody>
                {events.map((ev, i) => (
                  <tr key={i} className={`border-t border-gray-50 ${i === 0 ? 'bg-blue-50' : 'hover:bg-gray-50'}`}>
                    <td className="py-1.5 px-3 text-gray-400 font-mono">{ev.time}</td>
                    <td className="py-1.5 px-3 font-mono text-blue-600 font-medium tracking-wider">{epcDisplay(ev.epc)}</td>
                    <td className="py-1.5 px-3 text-center">
                      <span className="bg-gray-100 px-2 py-0.5 rounded text-gray-600">{ev.antenna}</span>
                    </td>
                    <td className="py-1.5 px-3">
                      <span className={`font-medium ${ev.rssi > -60 ? 'text-green-600' : ev.rssi > -75 ? 'text-yellow-600' : 'text-red-500'}`}>
                        {ev.rssi} dBm
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
