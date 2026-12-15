export function parseTeacher(body) {
  const name = String(body.name || '').trim()
  const link = String(body.meetingLink || '').trim()
  if (name.length < 2 || name.length > 80) fail('اكتب اسم المعلم.')
  if (!['male', 'female'].includes(body.gender)) fail('اختر معلم أو معلمة.')
  if (link && !/^https:\/\//.test(link)) fail('رابط الحصة يجب أن يبدأ بـ https://')
  return [name, body.gender, String(body.phone || '').trim().slice(0, 30), link.slice(0, 500), body.active !== false]
}
