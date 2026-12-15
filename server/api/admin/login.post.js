export default defineEventHandler(async (event) => {
  requireAdminHost(event)
  const body = (await readBody(event)) || {}
  if (!isAdminKey(event, body.key)) {
    rateLimit(event, 'admin')
    throw createError({ statusCode: 401, message: 'مفتاح الإدارة غير صحيح.' })
  }
  await replaceUserSession(event, { admin: true }, { maxAge: 60 * 60 * 12 })
  return { ok: true }
})
