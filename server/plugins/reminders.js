// Every minute: send the 24-hour and 1-hour lesson reminders.
export default defineNitroPlugin((nitro) => {
  if (import.meta.prerender) return

  const due = (column, from, to) =>
    query(
      `UPDATE lessons SET ${column} = true
       WHERE NOT ${column} AND status = 'scheduled' AND starts_at > now() + $1::interval AND starts_at <= now() + $2::interval
       RETURNING id, user_id, starts_at,
         COALESCE((SELECT name FROM teachers t WHERE t.id = lessons.teacher_id), teacher) AS teacher`,
      [from, to]
    )

  async function notify(lesson, title) {
    await sendToUser(lesson.user_id, (timeZone) => ({
      title,
      body: `${new Intl.DateTimeFormat('ar-EG', { dateStyle: 'full', timeStyle: 'short', timeZone }).format(new Date(lesson.starts_at))}${lesson.teacher ? ` — ${lesson.teacher}` : ''}`,
      url: '/account',
      tag: `lesson-${lesson.id}`
    }))
  }

  let running = false
  async function tick() {
    if (running) return
    running = true
    try {
      for (const lesson of await due('reminded_day', '1 hour', '24 hours')) {
        await notify(lesson, 'تذكير بحصتك القادمة')
      }
      for (const lesson of await due('reminded_hour', '0 seconds', '1 hour')) {
        await notify(lesson, 'حصتك تبدأ خلال ساعة')
      }
    } catch (error) {
      console.error('reminders:', error.message)
    } finally {
      running = false
    }
  }

  const timer = setInterval(tick, 60_000)
  nitro.hooks.hook('close', () => clearInterval(timer))
})
