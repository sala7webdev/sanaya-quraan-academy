import { randomUUID } from 'node:crypto'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const body = (await readBody(event)) || {}
  const { teacherId, duration, link } = parseSlot(body)
  const userIds = [...new Set((body.userIds || []).map(Number))]
  // The browser sends every weekly date, so local clock time survives daylight saving.
  const dates = (body.dates || []).map(parseDate)

  if (!userIds.length || userIds.length > 4 || !userIds.every(Number.isInteger)) fail('اختر من طالب إلى 4 طلاب.')
  if (!dates.length || dates.length > 12) fail('من أسبوع إلى 12 أسبوعًا.')
  if (dates.some((d) => d < new Date())) fail('اختر موعدًا في المستقبل.')
  const [teacher] = await query('SELECT meeting_link FROM teachers WHERE id = $1 AND active', [teacherId])
  if (!teacher) fail('المعلم غير موجود أو غير نشط.')
  const students = await query('SELECT id FROM users WHERE id = ANY($1::int[])', [userIds])
  if (students.length !== userIds.length) fail('طالب غير موجود.')

  // Check every week first, so a clash adds nothing.
  for (const start of dates) await assertFree({ teacherId, userIds, start, duration })

  const seriesId = randomUUID()
  for (const start of dates) {
    const sessionId = randomUUID()
    for (const userId of userIds) {
      await query(
        `INSERT INTO lessons (user_id, teacher_id, starts_at, duration_minutes, link, session_id, series_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [userId, teacherId, start.toISOString(), duration, link || teacher.meeting_link, sessionId, seriesId]
      )
    }
  }
  return { ok: true }
})
