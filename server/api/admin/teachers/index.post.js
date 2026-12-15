export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  await query(
    'INSERT INTO teachers (name, gender, phone, meeting_link, active) VALUES ($1, $2, $3, $4, $5)',
    parseTeacher((await readBody(event)) || {})
  )
  return { ok: true }
})
