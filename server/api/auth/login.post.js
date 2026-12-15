export default defineEventHandler(async (event) => {
  rateLimit(event, 'login')
  const body = (await readBody(event)) || {}
  const [user] = await query('SELECT id, name, password_hash FROM users WHERE phone = $1', [
    normalizePhone(body.phone)
  ])
  if (!user || !(await verifyPassword(user.password_hash, String(body.password || '').slice(0, 100)))) {
    throw createError({ statusCode: 401, message: 'رقم الهاتف أو كلمة المرور غير صحيحة.' })
  }
  await replaceUserSession(event, { user: { id: user.id, name: user.name } })
  return { ok: true }
})
