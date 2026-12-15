export default defineEventHandler(async (event) => {
  const { user } = await requireUserSession(event)
  rateLimit(event, 'push-test', 5)
  const sent = await sendToUser(user.id, () => ({
    title: 'سنـايا أكاديمي',
    body: 'التذكيرات تعمل على هذا الجهاز.',
    url: '/account'
  }))
  return { sent }
})
