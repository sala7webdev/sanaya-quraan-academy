export default defineEventHandler(async (event) => {
  rateLimit(event, 'register')
  const body = (await readBody(event)) || {}
  const name = String(body.name || '').trim()
  const city = String(body.city || '').trim()
  const age = Number(body.age)
  const phone = normalizePhone(body.phone)
  const password = String(body.password || '')

  if (name.length < 2 || name.length > 80) fail('اكتب الاسم.')
  if (!Number.isInteger(age) || age < 4 || age > 100) fail('العمر من 4 إلى 100.')
  if (!phone) fail('رقم الهاتف غير صحيح. خارج مصر اكتب رمز الدولة.')
  if (!isEgyptCity(city)) fail('اختر المدينة من القائمة.')
  if (password.length < 8 || password.length > 100) fail('كلمة المرور 8 أحرف على الأقل.')

  const [user] = await query(
    `INSERT INTO users (name, age, phone, city, password_hash) VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (phone) DO NOTHING RETURNING id, name`,
    [name, age, phone, city, await hashPassword(password)]
  )
  if (!user) fail('هذا الرقم مسجل بالفعل، سجّل الدخول.')
  await replaceUserSession(event, { user: { id: user.id, name: user.name } })
  return { ok: true }
})
