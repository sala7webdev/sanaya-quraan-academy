export function parseTeacher(body) {
  const name = String(body.name || '').trim()
  const link = String(body.meetingLink || '').trim()
  if (name.length < 2 || name.length > 80) fail('اكتب اسم المعلم.')
  if (!['male', 'female'].includes(body.gender)) fail('اختر معلم أو معلمة.')
  if (link && !/^https:\/\//.test(link)) fail('رابط الحصة يجب أن يبدأ بـ https://')
  return [name, body.gender, String(body.phone || '').trim().slice(0, 30), link.slice(0, 500), body.active !== false]
}

// Teachers sign in with their phone, so it must be valid and theirs alone.
// Returns the new password hash, or null when the password is not being changed.
export async function prepareLogin(body, id = 0) {
  const password = String(body.password || '')
  const [current] = id ? await query('SELECT password_hash FROM teachers WHERE id = $1', [id]) : []
  if (!password && !current?.password_hash) return null
  if (password && (password.length < 8 || password.length > 100)) fail('كلمة المرور 8 أحرف على الأقل.')
  const phone = normalizePhone(body.phone)
  if (!phone) fail('اكتب رقم هاتف صحيحًا ليدخل به المعلم.')
  const others = await query('SELECT phone FROM teachers WHERE id <> $1 AND password_hash IS NOT NULL', [id])
  if (others.some((t) => normalizePhone(t.phone) === phone)) fail('هذا الرقم مستخدم لدخول معلم آخر.')
  return password ? hashPassword(password) : null
}

// The signed-in teacher. Deactivating them or changing their password signs them out.
export const loginStamp = (passwordHash) => passwordHash.slice(-16)

export async function requireTeacher(event) {
  const session = await getUserSession(event)
  if (session.teacher) {
    const [teacher] = await query(
      'SELECT id, name, meeting_link, password_hash FROM teachers WHERE id = $1 AND active AND password_hash IS NOT NULL',
      [session.teacher.id]
    )
    if (teacher && loginStamp(teacher.password_hash) === session.teacher.stamp) return teacher
    await clearUserSession(event)
  }
  throw createError({ statusCode: 401, message: 'سجّل الدخول.' })
}
