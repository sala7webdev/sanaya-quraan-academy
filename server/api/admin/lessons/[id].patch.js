// Reschedule, reassign, cancel or restore one session ([id] is its session_id).
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const sessionId = getRouterParam(event, 'id')
  const body = (await readBody(event)) || {}
  const rows = await query('SELECT user_id, starts_at, status FROM lessons WHERE session_id = $1', [sessionId])
  if (!rows.length) fail('الحصة غير موجودة.')

  const { teacherId, duration, link } = parseSlot(body)
  const start = parseDate(body.startsAt)
  const cancelled = body.cancelled === true
  if (!cancelled) {
    await assertFree({ teacherId, userIds: rows.map((r) => r.user_id), start, duration, sessionId })
  }
  // A new time, or a restored session, needs its reminders again.
  const remindAgain =
    start.getTime() !== new Date(rows[0].starts_at).getTime() || (!cancelled && rows[0].status === 'cancelled')

  await query(
    `UPDATE lessons SET teacher_id = $1, starts_at = $2, duration_minutes = $3,
       link = COALESCE(NULLIF($4, ''), (SELECT meeting_link FROM teachers WHERE id = $1), ''),
       status = CASE WHEN $5::boolean THEN 'cancelled' WHEN status = 'cancelled' OR $6::boolean THEN 'scheduled' ELSE status END,
       reminded_day = CASE WHEN $6::boolean THEN false ELSE reminded_day END,
       reminded_hour = CASE WHEN $6::boolean THEN false ELSE reminded_hour END
     WHERE session_id = $7`,
    [teacherId, start.toISOString(), duration, link, cancelled, remindAgain, sessionId]
  )
  return { ok: true }
})
