export default defineEventHandler(async (event) => {
  const { user } = await requireUserSession(event)
  const { endpoint } = (await readBody(event)) || {}
  await query('DELETE FROM push_subscriptions WHERE endpoint = $1 AND user_id = $2', [String(endpoint || ''), user.id])
  return { ok: true }
})
