export const DURATIONS = [30, 45, 60]

// The week starts on Saturday.
export function weekStart(date = new Date()) {
  const start = new Date(date)
  start.setHours(0, 0, 0, 0)
  start.setDate(start.getDate() - ((start.getDay() + 1) % 7))
  return start
}

// Six full weeks (Saturday first) covering the month.
export function monthDays(month) {
  const first = weekStart(new Date(month.getFullYear(), month.getMonth(), 1))
  return Array.from({ length: 42 }, (_, i) => addDays(first, i))
}

// Calendar arithmetic keeps the same clock time across daylight-saving changes.
export function addDays(date, days) {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

// Value for <input type="datetime-local"> in the viewer's time zone.
export function toLocalInput(value) {
  const d = new Date(value)
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
}

export const formatTime = (value) => new Intl.DateTimeFormat('ar-EG', { timeStyle: 'short' }).format(new Date(value))
export const formatDay = (value) =>
  new Intl.DateTimeFormat('ar-EG', { weekday: 'long', day: 'numeric', month: 'short' }).format(value)

// One entry per time slot, with all of its students.
export function toSessions(lessons) {
  const map = new Map()
  for (const lesson of lessons) {
    if (!map.has(lesson.session_id)) map.set(lesson.session_id, { ...lesson, students: [] })
    map.get(lesson.session_id).students.push(lesson)
  }
  return [...map.values()]
}
