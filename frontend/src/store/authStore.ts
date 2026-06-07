import { create } from 'zustand'
import { User } from '../types'

interface AuthStore {
  user: User | null
  access_token: string | null
  refresh_token: string | null
  isAuthenticated: boolean
  login: (user: User, access: string, refresh: string) => void
  logout: () => void
  setTokens: (access: string, refresh: string) => void
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: (() => { try { const u = localStorage.getItem('user'); return u ? JSON.parse(u) : null } catch { return null } })(),
  access_token: localStorage.getItem('access_token'),
  refresh_token: localStorage.getItem('refresh_token'),
  isAuthenticated: !!localStorage.getItem('access_token'),
  login: (user, access, refresh) => {
    localStorage.setItem('user', JSON.stringify(user))
    localStorage.setItem('access_token', access)
    localStorage.setItem('refresh_token', refresh)
    set({ user, access_token: access, refresh_token: refresh, isAuthenticated: true })
  },
  logout: () => {
    localStorage.removeItem('user'); localStorage.removeItem('access_token'); localStorage.removeItem('refresh_token')
    set({ user: null, access_token: null, refresh_token: null, isAuthenticated: false })
  },
  setTokens: (access, refresh) => {
    localStorage.setItem('access_token', access); localStorage.setItem('refresh_token', refresh)
    set({ access_token: access, refresh_token: refresh })
  },
}))
