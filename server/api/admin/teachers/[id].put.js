export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id)) fail('معلم غير موجود.')
  const body = (await readBody(event)) || {}
  const values = parseTeacher(body)
  await query(
    `UPDATE teachers SET name = $1, gender = $2, phone = $3, meeting_link = $4, active = $5,
       password_hash = COALESCE($6, password_hash) WHERE id = $7`,
    [...values, await prepareLogin(body, id), id]
  )
  return { ok: true }
})
