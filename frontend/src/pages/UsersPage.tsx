import { useEffect, useState } from 'react'
import { userApi } from '../services/api'
import { Users, Plus, Edit2, Trash2, ShieldCheck } from 'lucide-react'
import toast from 'react-hot-toast'

const ROLES: Record<string, string> = {
  administrator: 'مدیر سیستم', warehouse_manager: 'مدیر انبار', receiving_operator: 'اپراتور پذیرش',
  shipping_operator: 'اپراتور خروج', rfid_supervisor: 'مسئول RFID', security_officer: 'مسئول امنیت',
  auditor: 'ممیز', read_only: 'مشاهده‌گر'
}
const ROLE_COLORS: Record<string, string> = {
  administrator: 'badge-red', warehouse_manager: 'badge-blue', receiving_operator: 'badge-green',
  shipping_operator: 'badge-yellow', rfid_supervisor: 'badge-blue', security_officer: 'badge-yellow',
  auditor: 'badge-gray', read_only: 'badge-gray'
}

export default function UsersPage() {
  const [users, setUsers] = useState<any[]>([])
  const [showModal, setShowModal] = useState(false)
  const [editUser, setEditUser] = useState<any>(null)
  const [form, setForm] = useState({ username: '', email: '', full_name: '', role: 'read_only', password: '', is_active: true })

  const load = () => userApi.list().then(r => setUsers(r.data)).catch(() => {})
  useEffect(() => { load() }, [])

  const handleSave = async () => {
    try {
      if (editUser) await userApi.update(editUser.id, form)
      else await userApi.create(form)
      toast.success('کاربر ذخیره شد')
      setShowModal(false); setEditUser(null); load()
    } catch (e: any) { toast.error(e.response?.data?.detail || 'خطا') }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('کاربر حذف شود؟')) return
    try { await userApi.delete(id); toast.success('حذف شد'); load() } catch { toast.error('خطا') }
  }

  const openAdd = () => {
    setEditUser(null)
    setForm({ username: '', email: '', full_name: '', role: 'read_only', password: '', is_active: true })
    setShowModal(true)
  }
  const openEdit = (u: any) => {
    setEditUser(u)
    setForm({ username: u.username, email: u.email, full_name: u.full_name, role: u.role, password: '', is_active: u.is_active })
    setShowModal(true)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2"><Users size={22} />مدیریت کاربران</h2>
        <button className="btn-primary flex items-center gap-2" onClick={openAdd}><Plus size={16} />کاربر جدید</button>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="text-right text-gray-500 border-b">
            {['نام کامل', 'نام کاربری', 'ایمیل', 'نقش', 'وضعیت', 'آخرین ورود', 'عملیات'].map(h =>
              <th key={h} className="pb-3 font-medium px-2">{h}</th>)}
          </tr></thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="py-2.5 px-2 font-medium">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 text-xs font-bold flex-shrink-0">
                      {u.full_name?.[0] || 'U'}
                    </div>
                    {u.full_name}
                  </div>
                </td>
                <td className="py-2.5 px-2 font-mono text-xs text-gray-600">{u.username}</td>
                <td className="py-2.5 px-2 text-gray-500 text-xs">{u.email}</td>
                <td className="py-2.5 px-2"><span className={ROLE_COLORS[u.role] || 'badge-gray'}>{ROLES[u.role] || u.role}</span></td>
                <td className="py-2.5 px-2"><span className={u.is_active ? 'badge-green' : 'badge-red'}>{u.is_active ? 'فعال' : 'غیرفعال'}</span></td>
                <td className="py-2.5 px-2 text-gray-400 text-xs">{u.last_login ? new Date(u.last_login).toLocaleDateString('fa-IR') : '-'}</td>
                <td className="py-2.5 px-2">
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(u)} className="text-blue-600 hover:text-blue-800"><Edit2 size={14} /></button>
                    <button onClick={() => handleDelete(u.id)} className="text-red-500 hover:text-red-700"><Trash2 size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
            {users.length === 0 && <tr><td colSpan={7} className="text-center py-8 text-gray-400">کاربری یافت نشد</td></tr>}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6" onClick={e => e.stopPropagation()}>
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><ShieldCheck size={20} className="text-blue-600" />{editUser ? 'ویرایش کاربر' : 'کاربر جدید'}</h3>
            <div className="grid grid-cols-2 gap-3">
              {[['full_name', 'نام کامل'], ['username', 'نام کاربری'], ['email', 'ایمیل']].map(([k, l]) => (
                <div key={k} className="col-span-2 md:col-span-1">
                  <label className="text-xs font-medium text-gray-600 block mb-1">{l}</label>
                  <input className="input" value={(form as any)[k]} onChange={e => setForm(p => ({ ...p, [k]: e.target.value }))} />
                </div>
              ))}
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">نقش</label>
                <select className="input" value={form.role} onChange={e => setForm(p => ({ ...p, role: e.target.value }))}>
                  {Object.entries(ROLES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">{editUser ? 'رمز جدید (اختیاری)' : 'رمز عبور'}</label>
                <input type="password" className="input" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} />
              </div>
              <div className="col-span-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.is_active} onChange={e => setForm(p => ({ ...p, is_active: e.target.checked }))} />
                  <span className="text-sm text-gray-600">کاربر فعال باشد</span>
                </label>
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <button className="btn-primary flex-1" onClick={handleSave}>ذخیره</button>
              <button className="btn-secondary flex-1" onClick={() => setShowModal(false)}>انصراف</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
