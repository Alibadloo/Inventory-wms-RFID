import axios, { AxiosInstance } from 'axios'

const API_BASE = (import.meta as any).env?.VITE_API_URL || '/api/v1'

export const api: AxiosInstance = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    if (error.response?.status === 401) {
      const refresh = localStorage.getItem('refresh_token')
      if (refresh) {
        try {
          const res = await axios.post(`${API_BASE}/auth/refresh`, { refresh_token: refresh })
          localStorage.setItem('access_token', res.data.access_token)
          localStorage.setItem('refresh_token', res.data.refresh_token)
          error.config.headers.Authorization = `Bearer ${res.data.access_token}`
          return api.request(error.config)
        } catch {
          localStorage.clear(); window.location.href = '/login'
        }
      } else {
        localStorage.clear(); window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

export const authApi = {
  login: (username: string, password: string) =>
    api.post('/auth/login', new URLSearchParams({ username, password }), { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }),
}
export const dashboardApi = { get: () => api.get('/dashboard/') }
export const warehouseApi = {
  list: () => api.get('/warehouses/'),
  create: (d: any) => api.post('/warehouses/', d),
  update: (id: string, d: any) => api.put(`/warehouses/${id}`, d),
  listZones: (id: string) => api.get(`/warehouses/${id}/zones`),
  createZone: (id: string, d: any) => api.post(`/warehouses/${id}/zones`, d),
}
export const rfidApi = {
  listReaders: () => api.get('/rfid/readers/'),
  createReader: (d: any) => api.post('/rfid/readers/', d),
  updateReader: (id: string, d: any) => api.put(`/rfid/readers/${id}`, d),
  deleteReader: (id: string) => api.delete(`/rfid/readers/${id}`),
  listTags: (epc?: string) => api.get('/rfid/tags/', { params: { epc } }),
  tagHistory: (epc: string) => api.get(`/rfid/tags/${epc}/history`),
  listEvents: (limit = 100) => api.get('/rfid/events/', { params: { limit } }),
}
export const productApi = {
  list: (search?: string) => api.get('/products/', { params: { search } }),
  create: (d: any) => api.post('/products/', d),
}
export const inventoryApi = {
  list: (p?: any) => api.get('/inventory/', { params: p }),
  summary: (warehouse_id?: string) => api.get('/inventory/summary', { params: { warehouse_id } }),
}
export const inboundApi = {
  list: () => api.get('/permits/inbound/'),
  create: (d: any) => api.post('/permits/inbound/', d),
  get: (id: string) => api.get(`/permits/inbound/${id}`),
  updateStatus: (id: string, status: string) => api.put(`/permits/inbound/${id}/status`, null, { params: { status } }),
  scanItem: (id: string, barcode: string) => api.post(`/permits/inbound/${id}/scan`, null, { params: { barcode } }),
}
export const outboundApi = {
  list: () => api.get('/permits/outbound/'),
  create: (d: any) => api.post('/permits/outbound/', d),
  get: (id: string) => api.get(`/permits/outbound/${id}`),
  updateStatus: (id: string, status: string) => api.put(`/permits/outbound/${id}/status`, null, { params: { status } }),
}
export const alertApi = {
  list: (unread_only?: boolean) => api.get('/alerts/', { params: { unread_only } }),
  markRead: (id: string) => api.put(`/alerts/${id}/read`),
  markAllRead: () => api.put('/alerts/read-all'),
}
export const printerApi = {
  list: () => api.get('/printers/'),
  create: (d: any) => api.post('/printers/', d),
  print: (d: any) => api.post('/printers/print', d),
  test: (id: string) => api.post(`/printers/${id}/test`),
}
export const userApi = {
  list: () => api.get('/users/'),
  create: (d: any) => api.post('/users/', d),
  update: (id: string, d: any) => api.put(`/users/${id}`, d),
  delete: (id: string) => api.delete(`/users/${id}`),
  me: () => api.get('/users/me'),
}
export const reportApi = {
  inventory: (p?: any) => api.get('/reports/inventory', { params: p }),
  movements: (p?: any) => api.get('/reports/movements', { params: p }),
  rfidEvents: (p?: any) => api.get('/reports/rfid-events', { params: p }),
  audit: (p?: any) => api.get('/reports/audit', { params: p }),
}
export const customsApi = {
  analyze: (file: File) => {
    const f = new FormData(); f.append('file', file)
    return api.post('/customs/analyze', f, { headers: { 'Content-Type': 'multipart/form-data' } })
  },
  importFile: (file: File, mapping: Record<string,string>) => {
    const f = new FormData(); f.append('file', file); f.append('mapping_json', JSON.stringify(mapping))
    return api.post('/customs/import', f, { headers: { 'Content-Type': 'multipart/form-data' } })
  },
  listTemplates: () => api.get('/customs/templates'),
  saveTemplate: (d: any) => api.post('/customs/templates', d),
}
export const licenseApi = {
  status: () => api.get('/license/status'),
  activate: (d: any) => api.post('/license/activate', d),
}
