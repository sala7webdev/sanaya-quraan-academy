export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id)) fail('معلم غير موجود.')
  await query('UPDATE teachers SET name = $1, gender = $2, phone = $3, meeting_link = $4, active = $5 WHERE id = $6', [
    ...parseTeacher((await readBody(event)) || {}),
    id
  ])
  return { ok: true }
})
