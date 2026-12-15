export default defineEventHandler(async (event) => {
  const { user } = await requireUserSession(event)
  const { subscription, timeZone } = (await readBody(event)) || {}
  const { endpoint, keys } = subscription || {}
  if (!isPushEndpoint(endpoint) || !keys?.p256dh || !keys?.auth) fail('اشتراك غير صالح.')

  let zone = 'Africa/Cairo'
  try {
    new Intl.DateTimeFormat('en', { timeZone })
    zone = timeZone || zone
  } catch {}

  await query(
    `INSERT INTO push_subscriptions (endpoint, user_id, p256dh, auth, time_zone) VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (endpoint) DO UPDATE SET user_id = $2, p256dh = $3, auth = $4, time_zone = $5`,
    [endpoint, user.id, String(keys.p256dh), String(keys.auth), zone]
  )
  return { ok: true }
})
