// The signed-in teacher's own sessions that have not ended yet.
export default defineEventHandler(async (event) => {
  const teacher = await requireTeacher(event)
  const rows = await query(
    `SELECT l.session_id, l.starts_at, l.duration_minutes, l.link, u.name AS student
     FROM lessons l JOIN users u ON u.id = l.user_id
     WHERE l.teacher_id = $1 AND l.status <> 'cancelled'
       AND l.starts_at + make_interval(mins => l.duration_minutes) > now()
     ORDER BY l.starts_at, u.name LIMIT 100`,
    [teacher.id]
  )
  const sessions = new Map()
  for (const { student, ...row } of rows) {
    if (!sessions.has(row.session_id)) sessions.set(row.session_id, { ...row, students: [] })
    sessions.get(row.session_id).students.push(student)
  }
  return { name: teacher.name, sessions: [...sessions.values()] }
})
