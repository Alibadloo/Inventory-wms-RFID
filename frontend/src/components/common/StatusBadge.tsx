import { PermitStatus } from '../../types'

const STATUS_MAP: Record<string, { label: string; cls: string }> = {
  draft:       { label: 'پیش‌نویس',    cls: 'badge-gray'   },
  pending:     { label: 'در انتظار',   cls: 'badge-yellow' },
  approved:    { label: 'تأیید شده',   cls: 'badge-blue'   },
  in_progress: { label: 'در حال انجام',cls: 'badge-blue'   },
  completed:   { label: 'تکمیل شده',   cls: 'badge-green'  },
  cancelled:   { label: 'لغو شده',     cls: 'badge-red'    },
  online:      { label: 'آنلاین',      cls: 'badge-green'  },
  offline:     { label: 'آفلاین',      cls: 'badge-red'    },
  error:       { label: 'خطا',         cls: 'badge-red'    },
  active:      { label: 'فعال',        cls: 'badge-green'  },
  inactive:    { label: 'غیرفعال',     cls: 'badge-gray'   },
  unknown:     { label: 'ناشناس',      cls: 'badge-yellow' },
  unauthorized:{ label: 'غیرمجاز',    cls: 'badge-red'    },
  in_stock:    { label: 'موجود',       cls: 'badge-green'  },
  reserved:    { label: 'رزرو',        cls: 'badge-yellow' },
  shipped:     { label: 'ارسال شده',   cls: 'badge-blue'   },
  quarantine:  { label: 'قرنطینه',     cls: 'badge-yellow' },
  damaged:     { label: 'معیوب',       cls: 'badge-red'    },
  lost:        { label: 'مفقود',       cls: 'badge-red'    },
}

export default function StatusBadge({ status }: { status: string }) {
  const s = STATUS_MAP[status] ?? { label: status, cls: 'badge-gray' }
  return <span className={s.cls}>{s.label}</span>
}
