export default defineEventHandler(async (event) => {
  rateLimit(event, 'teacher')
  const body = (await readBody(event)) || {}
  const phone = normalizePhone(body.phone)
  const teachers = await query('SELECT id, phone, password_hash FROM teachers WHERE active AND password_hash IS NOT NULL')
  const teacher = phone && teachers.find((t) => normalizePhone(t.phone) === phone)
  if (!teacher || !(await verifyPassword(teacher.password_hash, String(body.password || '').slice(0, 100)))) {
    throw createError({ statusCode: 401, message: 'رقم الهاتف أو كلمة المرور غير صحيحة.' })
  }
  await replaceUserSession(event, { teacher: { id: teacher.id, stamp: loginStamp(teacher.password_hash) } })
  return { ok: true }
})
