export function formatDate(dateStr?: string | null): string {
  if (!dateStr) return '-'
  try {
    return new Date(dateStr).toLocaleDateString('fa-IR', {
      year: 'numeric', month: '2-digit', day: '2-digit',
    })
  } catch { return '-' }
}

export function formatDateTime(dateStr?: string | null): string {
  if (!dateStr) return '-'
  try {
    return new Date(dateStr).toLocaleString('fa-IR', {
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit',
    })
  } catch { return '-' }
}

export function formatNumber(n?: number | null): string {
  if (n == null) return '-'
  return n.toLocaleString('fa-IR')
}

export function truncate(str: string, max = 30): string {
  return str.length > max ? str.slice(0, max) + '...' : str
}

export function epcDisplay(epc: string): string {
  // Format EPC in groups of 4 for readability
  return epc.match(/.{1,4}/g)?.join(' ') ?? epc
}
