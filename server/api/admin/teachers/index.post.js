export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const body = (await readBody(event)) || {}
  const values = parseTeacher(body)
  await query(
    'INSERT INTO teachers (name, gender, phone, meeting_link, active, password_hash) VALUES ($1, $2, $3, $4, $5, $6)',
    [...values, await prepareLogin(body)]
  )
  return { ok: true }
})
