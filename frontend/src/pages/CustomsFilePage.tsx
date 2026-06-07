import { useState, useCallback } from 'react'
import { customsApi } from '../services/api'
import { FileSpreadsheet, Upload, ArrowRight, Save, CheckCircle } from 'lucide-react'
import { useDropzone } from 'react-dropzone'
import toast from 'react-hot-toast'

const SYSTEM_FIELDS = [
  { key: 'product_name', label: 'نام کالا' }, { key: 'model', label: 'مدل' },
  { key: 'serial_number', label: 'سریال' }, { key: 'barcode', label: 'بارکد' },
  { key: 'quantity', label: 'تعداد' }, { key: 'unit', label: 'واحد' },
  { key: 'customs_code', label: 'کد گمرکی' }, { key: 'origin_country', label: 'کشور مبدا' },
  { key: 'weight', label: 'وزن' }, { key: 'lot_number', label: 'شماره لات' },
]

type Step = 'upload' | 'mapping' | 'preview' | 'done'

export default function CustomsFilePage() {
  const [step, setStep] = useState<Step>('upload')
  const [file, setFile] = useState<File | null>(null)
  const [analysis, setAnalysis] = useState<any>(null)
  const [mapping, setMapping] = useState<Record<string, string>>({})
  const [importResult, setImportResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [templateName, setTemplateName] = useState('')

  const onDrop = useCallback(async (accepted: File[]) => {
    const f = accepted[0]; if (!f) return
    setFile(f); setLoading(true)
    try {
      const res = await customsApi.analyze(f)
      setAnalysis(res.data)
      // Auto-apply suggestions
      const autoMap: Record<string, string> = {}
      res.data.columns.forEach((col: any) => {
        if (col.suggested_field) autoMap[col.original_name] = col.suggested_field
      })
      setMapping(autoMap)
      setStep('mapping')
    } catch { toast.error('خطا در تحلیل فایل') }
    finally { setLoading(false) }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept: { 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'], 'application/vnd.ms-excel': ['.xls'], 'text/csv': ['.csv'] }, maxFiles: 1 })

  const handleImport = async () => {
    if (!file) return
    setLoading(true)
    try {
      const res = await customsApi.importFile(file, mapping)
      setImportResult(res.data); setStep('done')
      toast.success(`${res.data.imported} آیتم وارد شد`)
    } catch { toast.error('خطا در ورود داده') }
    finally { setLoading(false) }
  }

  const handleSaveTemplate = async () => {
    if (!templateName) { toast.error('نام قالب الزامی است'); return }
    try {
      await customsApi.saveTemplate({ name: templateName, mapping })
      toast.success('قالب ذخیره شد')
    } catch { toast.error('خطا') }
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
        <FileSpreadsheet size={22} />مدیریت فایل‌های گمرکی
      </h2>

      {/* Steps indicator */}
      <div className="flex items-center gap-2 text-sm">
        {[['upload','آپلود فایل'],['mapping','نگاشت ستون‌ها'],['preview','پیش‌نمایش'],['done','تکمیل']].map(([s, l], i, arr) => (
          <div key={s} className="flex items-center gap-2">
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${step === s ? 'bg-blue-600 text-white' : ['upload','mapping','preview','done'].indexOf(step) > i ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
              {['upload','mapping','preview','done'].indexOf(step) > i ? <CheckCircle size={12} /> : null}
              {l}
            </div>
            {i < arr.length - 1 && <ArrowRight size={14} className="text-gray-300" />}
          </div>
        ))}
      </div>

      {/* Step: Upload */}
      {step === 'upload' && (
        <div {...getRootProps()} className={`card border-2 border-dashed cursor-pointer text-center py-16 transition-colors ${isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-300'}`}>
          <input {...getInputProps()} />
          <Upload size={48} className="mx-auto mb-4 text-gray-300" />
          <p className="text-lg font-medium text-gray-600 mb-2">فایل گمرکی را اینجا بکشید یا کلیک کنید</p>
          <p className="text-sm text-gray-400">فرمت‌های پشتیبانی: XLSX، XLS، CSV</p>
          {loading && <p className="mt-4 text-blue-600 font-medium">در حال تحلیل فایل...</p>}
        </div>
      )}

      {/* Step: Mapping */}
      {step === 'mapping' && analysis && (
        <div className="space-y-4">
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">اطلاعات فایل: {file?.name}</h3>
              <span className="text-sm text-gray-500">{analysis.total_rows} ردیف، {analysis.total_columns} ستون</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="text-right text-gray-500 border-b">
                  <th className="pb-2 font-medium px-2">ستون فایل</th>
                  <th className="pb-2 font-medium px-2">نوع داده</th>
                  <th className="pb-2 font-medium px-2">نمونه</th>
                  <th className="pb-2 font-medium px-2">تکمیل</th>
                  <th className="pb-2 font-medium px-2">نگاشت به فیلد سیستمی</th>
                </tr></thead>
                <tbody>
                  {analysis.columns.map((col: any) => (
                    <tr key={col.original_name} className="border-b border-gray-50">
                      <td className="py-2 px-2 font-medium">{col.original_name}</td>
                      <td className="py-2 px-2"><span className="badge-blue">{col.detected_type}</span></td>
                      <td className="py-2 px-2 text-gray-400 text-xs">{col.sample_values.slice(0,2).join(', ')}</td>
                      <td className="py-2 px-2">
                        <span className={col.is_complete ? 'badge-green' : 'badge-yellow'}>{col.is_complete ? 'کامل' : `${col.null_count} خالی`}</span>
                      </td>
                      <td className="py-2 px-2">
                        <select className="input py-1 text-xs"
                          value={mapping[col.original_name] || ''}
                          onChange={e => setMapping(p => ({ ...p, [col.original_name]: e.target.value }))}>
                          <option value="">-- نگاشت نشود --</option>
                          {SYSTEM_FIELDS.map(f => <option key={f.key} value={f.key}>{f.label}</option>)}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <h3 className="font-semibold mb-3">ذخیره به عنوان قالب</h3>
            <div className="flex gap-3">
              <input className="input flex-1" placeholder="نام قالب..." value={templateName} onChange={e => setTemplateName(e.target.value)} />
              <button className="btn-secondary flex items-center gap-2" onClick={handleSaveTemplate}><Save size={16} />ذخیره قالب</button>
            </div>
          </div>

          <div className="flex gap-3">
            <button className="btn-primary flex-1 py-3" onClick={handleImport} disabled={loading}>
              {loading ? 'در حال ورود...' : 'ورود داده به سیستم'}
            </button>
            <button className="btn-secondary px-6" onClick={() => { setStep('upload'); setFile(null); setAnalysis(null) }}>بازگشت</button>
          </div>
        </div>
      )}

      {/* Step: Done */}
      {step === 'done' && importResult && (
        <div className="card text-center py-12">
          <CheckCircle size={64} className="mx-auto text-green-500 mb-4" />
          <h3 className="text-xl font-bold text-gray-800 mb-2">ورود داده با موفقیت انجام شد</h3>
          <p className="text-gray-500 mb-6">{importResult.imported} آیتم وارد سیستم شد</p>
          <div className="grid grid-cols-2 gap-4 max-w-xs mx-auto text-sm mb-6">
            <div className="bg-green-50 rounded-lg p-3"><div className="text-2xl font-bold text-green-600">{importResult.imported}</div><div className="text-gray-500">وارد شده</div></div>
            <div className="bg-blue-50 rounded-lg p-3"><div className="text-2xl font-bold text-blue-600">{importResult.total}</div><div className="text-gray-500">کل</div></div>
          </div>
          <button className="btn-primary" onClick={() => { setStep('upload'); setFile(null); setAnalysis(null); setImportResult(null) }}>ورود فایل جدید</button>
        </div>
      )}
    </div>
  )
}
