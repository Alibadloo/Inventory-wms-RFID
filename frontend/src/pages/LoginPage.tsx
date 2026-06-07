import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { authApi } from '../services/api'
import toast from 'react-hot-toast'
import { Warehouse, Lock, User } from 'lucide-react'

export default function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuthStore()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!username || !password) { toast.error('نام کاربری و رمز عبور الزامی است'); return }
    setLoading(true)
    try {
      const res = await authApi.login(username, password)
      const { access_token, refresh_token, user } = res.data
      login(user, access_token, refresh_token)
      toast.success(`خوش آمدید ${user.full_name}`)
      navigate('/dashboard')
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'خطا در ورود')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-blue-700 flex items-center justify-center p-4" dir="rtl">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white/20 backdrop-blur rounded-2xl mb-4">
            <Warehouse size={40} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white">سامانه WMS</h1>
          <p className="text-blue-200 mt-2 text-sm">سامانه هوشمند مدیریت انبار هایسنس</p>
        </div>
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <h2 className="text-xl font-bold text-gray-800 mb-6 text-center">ورود به سامانه</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">نام کاربری</label>
              <div className="relative">
                <User size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="text" value={username} onChange={e => setUsername(e.target.value)}
                  className="input pr-10" placeholder="نام کاربری خود را وارد کنید" autoComplete="username" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">رمز عبور</label>
              <div className="relative">
                <Lock size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="password" value={password} onChange={e => setPassword(e.target.value)}
                  className="input pr-10" placeholder="رمز عبور خود را وارد کنید" autoComplete="current-password" />
              </div>
            </div>
            <button type="submit" disabled={loading}
              className="btn-primary w-full py-3 text-base mt-2">
              {loading ? 'در حال ورود...' : 'ورود به سامانه'}
            </button>
          </form>
          <div className="mt-6 p-3 bg-blue-50 rounded-lg">
            <p className="text-xs text-blue-700 text-center">کاربر پیش‌فرض: <strong>admin</strong> / رمز: <strong>Admin@1234</strong></p>
          </div>
        </div>
      </div>
    </div>
  )
}
