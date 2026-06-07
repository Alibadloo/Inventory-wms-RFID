import { PermitStatus } from '../../types'
import { CheckCircle, Circle, XCircle } from 'lucide-react'

const STEPS: { status: PermitStatus; label: string }[] = [
  { status: 'draft',       label: 'پیش‌نویس' },
  { status: 'pending',     label: 'در انتظار' },
  { status: 'approved',    label: 'تأیید' },
  { status: 'in_progress', label: 'در حال انجام' },
  { status: 'completed',   label: 'تکمیل' },
]

const ORDER = ['draft','pending','approved','in_progress','completed','cancelled']

export default function PermitWorkflow({ currentStatus }: { currentStatus: PermitStatus }) {
  if (currentStatus === 'cancelled') {
    return (
      <div className="flex items-center gap-2 text-red-600 text-sm py-2">
        <XCircle size={18} /><span>مجوز لغو شده است</span>
      </div>
    )
  }

  const currentIdx = ORDER.indexOf(currentStatus)

  return (
    <div className="flex items-center gap-0">
      {STEPS.map((step, i) => {
        const stepIdx = ORDER.indexOf(step.status)
        const isDone = stepIdx < currentIdx
        const isCurrent = step.status === currentStatus
        const isNext = stepIdx > currentIdx

        return (
          <div key={step.status} className="flex items-center">
            <div className="flex flex-col items-center gap-1">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${isDone ? 'bg-green-500' : isCurrent ? 'bg-blue-600' : 'bg-gray-200'}`}>
                {isDone
                  ? <CheckCircle size={16} className="text-white" />
                  : <Circle size={16} className={isCurrent ? 'text-white' : 'text-gray-400'} />
                }
              </div>
              <span className={`text-xs whitespace-nowrap ${isDone ? 'text-green-600' : isCurrent ? 'text-blue-600 font-semibold' : 'text-gray-400'}`}>
                {step.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`h-0.5 w-8 mb-4 transition-colors ${isDone ? 'bg-green-400' : 'bg-gray-200'}`} />
            )}
          </div>
        )
      })}
    </div>
  )
}
