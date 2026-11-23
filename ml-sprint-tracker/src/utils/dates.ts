export function daysUntil(dateStr: string): number {
  const target = new Date(dateStr)
  const now = new Date()
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
  return (target.getTime() - today) / 86_400_000
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    timeZone: 'UTC',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function urgencyClass(days: number): string {
  if (days < 0) return 'text-slate-500'
  if (days <= 3) return 'text-rose-400'
  if (days <= 7) return 'text-amber-400'
  return 'text-emerald-400'
}

export function urgencyLabel(days: number): string {
  if (days < 0) return `${Math.abs(days)}d overdue`
  if (days === 0) return 'Due today'
  if (days === 1) return '1 day left'
  return `${days} days left`
}
