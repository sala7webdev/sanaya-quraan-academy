export default defineEventHandler(async (event) => {
  const { user } = await requireUserSession(event)
  return query(
    `SELECT l.id, l.starts_at, COALESCE(t.name, l.teacher) AS teacher, l.link FROM lessons l
     LEFT JOIN teachers t ON t.id = l.teacher_id
     WHERE l.user_id = $1 AND l.status = 'scheduled' AND l.starts_at > now() - interval '1 hour'
     ORDER BY l.starts_at LIMIT 30`,
    [user.id]
  )
})
