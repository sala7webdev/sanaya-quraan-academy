// Small shared helpers for the dashboard.

// Teacher identity colours (colour-blind checked). Names are always shown too.
const PALETTE = [
  { dot: 'bg-[#2a78d6]', chip: 'border-[#2a78d6] bg-[#2a78d6]/10', soft: 'bg-[#2a78d6]/15 text-[#1c5598]' },
  { dot: 'bg-[#eb6834]', chip: 'border-[#eb6834] bg-[#eb6834]/10', soft: 'bg-[#eb6834]/15 text-[#a5431a]' },
  { dot: 'bg-[#1baf7a]', chip: 'border-[#1baf7a] bg-[#1baf7a]/10', soft: 'bg-[#1baf7a]/15 text-[#0f6b4b]' },
  { dot: 'bg-[#eda100]', chip: 'border-[#eda100] bg-[#eda100]/10', soft: 'bg-[#eda100]/15 text-[#865b00]' },
  { dot: 'bg-[#e87ba4]', chip: 'border-[#e87ba4] bg-[#e87ba4]/10', soft: 'bg-[#e87ba4]/15 text-[#a23d65]' },
  { dot: 'bg-[#008300]', chip: 'border-[#008300] bg-[#008300]/10', soft: 'bg-[#008300]/15 text-[#006300]' }
]
const NEUTRAL = { dot: 'bg-stone-400', chip: 'border-stone-400 bg-stone-100', soft: 'bg-stone-200 text-stone-700' }

export const teacherColor = (id) => (id ? PALETTE[(id - 1) % PALETTE.length] : NEUTRAL)

export const num = (value) => Number(value).toLocaleString('ar-EG')
export const initials = (name = '') =>
  name.replace(/^(المعلمة|المعلم)\s+/, '').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join(' ')

export const sameDay = (a, b) => new Date(a).toDateString() === new Date(b).toDateString()
export const endOf = (s) => new Date(new Date(s.starts_at).getTime() + s.duration_minutes * 60_000)

export function relativeTime(date, now) {
  const minutes = Math.round((new Date(date) - now) / 60_000)
  const format = new Intl.RelativeTimeFormat('ar-EG', { numeric: 'auto' })
  if (Math.abs(minutes) < 60) return format.format(minutes, 'minute')
  if (Math.abs(minutes) < 60 * 24) return format.format(Math.round(minutes / 60), 'hour')
  return format.format(Math.round(minutes / 1440), 'day')
}

// Class strings shared by every dashboard screen.
export const ui = {
  card: 'rounded-3xl border border-stone-200/80 bg-white shadow-[0_1px_2px_rgb(15_60_45/0.04),0_16px_40px_-28px_rgb(15_60_45/0.35)]',
  primary: 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-green-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-green-500 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600',
  secondary: 'inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-stone-200 bg-white px-3.5 text-sm font-semibold text-stone-700 transition hover:border-green-300 hover:bg-green-50 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600',
  icon: 'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-stone-500 transition hover:bg-stone-100 hover:text-stone-900 focus-visible:outline-2 focus-visible:outline-green-600',
  field: 'w-full min-h-11 rounded-xl border border-stone-200 bg-white px-3.5 text-sm font-normal text-stone-900 transition placeholder:text-stone-400 focus:border-green-500 focus:outline-4 focus:outline-green-500/15'
}

export function useToasts() {
  const toasts = useState('admin-toasts', () => [])
  function toast(text, tone = 'success') {
    const id = Date.now() + Math.random()
    toasts.value.push({ id, text, tone })
    setTimeout(() => (toasts.value = toasts.value.filter((t) => t.id !== id)), 4000)
  }
  return { toasts, toast }
}
