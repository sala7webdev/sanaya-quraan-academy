export default defineEventHandler(async (event) => {
  requireAdminHost(event)
  await clearUserSession(event)
  return { ok: true }
})
