export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const { from, to } = getQuery(event)
  const start = parseDate(from).toISOString()
  const end = parseDate(to).toISOString()
  const [teachers, students, lessons] = await Promise.all([
    // Never send password hashes to the browser.
    query(
      `SELECT id, name, gender, phone, meeting_link, active, password_hash IS NOT NULL AS has_login
       FROM teachers ORDER BY active DESC, name`
    ),
    query(
      `SELECT u.id, u.name, u.age, u.phone, u.city, u.created_at,
         count(l.id) FILTER (WHERE l.status = 'scheduled' AND l.starts_at > now())::int AS upcoming,
         count(l.id) FILTER (WHERE l.status = 'done')::int AS done,
         count(l.id) FILTER (WHERE l.status = 'absent')::int AS absent
       FROM users u LEFT JOIN lessons l ON l.user_id = u.id
       GROUP BY u.id ORDER BY u.created_at DESC LIMIT 1000`
    ),
    query(
      `SELECT l.id, l.session_id, l.series_id, l.user_id, l.teacher_id, l.starts_at, l.duration_minutes,
         l.status, l.link, u.name AS student
       FROM lessons l JOIN users u ON u.id = l.user_id
       WHERE l.starts_at >= $1 AND l.starts_at < $2 ORDER BY l.starts_at, u.name`,
      [start, end]
    )
  ])
  return { teachers, students, lessons }
})
