// Set the meeting link of one of the teacher's own upcoming sessions.
export default defineEventHandler(async (event) => {
  const teacher = await requireTeacher(event)
  const link = String((await readBody(event))?.link || '').trim()
  if (link.length > 500 || (link && !/^https:\/\/\S+$/.test(link))) fail('رابط الحصة يجب أن يبدأ بـ https://')

  const rows = await query(
    `UPDATE lessons SET link = $1
     WHERE session_id = $2 AND teacher_id = $3 AND status <> 'cancelled'
       AND starts_at + make_interval(mins => duration_minutes) > now()
     RETURNING id`,
    [link || teacher.meeting_link, getRouterParam(event, 'id'), teacher.id]
  )
  if (!rows.length) throw createError({ statusCode: 404, message: 'الحصة غير موجودة.' })
  return { link: link || teacher.meeting_link }
})
