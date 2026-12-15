export function parseDate(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) fail('موعد غير صحيح.')
  return date
}

export function parseSlot(body) {
  const teacherId = Number(body.teacherId)
  const duration = Number(body.duration)
  const link = String(body.link || '').trim().slice(0, 500)
  if (!Number.isInteger(teacherId)) fail('اختر المعلم.')
  if (![30, 45, 60].includes(duration)) fail('مدة الحصة غير صحيحة.')
  if (link && !/^https:\/\//.test(link)) fail('رابط الحصة يجب أن يبدأ بـ https://')
  return { teacherId, duration, link }
}

// Stop a teacher or a student being booked twice for overlapping times.
export async function assertFree({ teacherId, userIds, start, duration, sessionId = '' }) {
  const end = new Date(start.getTime() + duration * 60_000)
  const clashes = await query(
    `SELECT l.starts_at, l.teacher_id, l.user_id, u.name FROM lessons l
     JOIN users u ON u.id = l.user_id
     WHERE l.status <> 'cancelled' AND l.session_id <> $1
       AND l.starts_at < $3::timestamptz
       AND l.starts_at + make_interval(mins => l.duration_minutes) > $2::timestamptz`,
    [sessionId, start.toISOString(), end.toISOString()]
  )
  const clash = clashes.find((c) => c.teacher_id === teacherId || userIds.includes(c.user_id))
  if (!clash) return
  const when = new Intl.DateTimeFormat('ar-EG', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Cairo' }).format(new Date(clash.starts_at))
  throw createError({
    statusCode: 409,
    message: `${clash.teacher_id === teacherId ? 'المعلم مشغول' : `الطالب ${clash.name} لديه حصة`} في ${when} (بتوقيت القاهرة).`
  })
}
