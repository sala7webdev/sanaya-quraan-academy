import { sendNotification } from 'web-push'

// Only real browser push services, so a saved address cannot point elsewhere.
const PUSH_HOSTS = /(^|\.)(fcm\.googleapis\.com|push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)$/

export function isPushEndpoint(value) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && PUSH_HOSTS.test(url.hostname)
  } catch {
    return false
  }
}

export async function sendToUser(userId, build) {
  const config = useRuntimeConfig()
  if (!config.public.vapidPublicKey || !config.vapidPrivateKey) return 0
  const subs = await query('SELECT * FROM push_subscriptions WHERE user_id = $1', [userId])
  let sent = 0
  for (const sub of subs) {
    try {
      await sendNotification(
        { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
        JSON.stringify(build(sub.time_zone)),
        {
          vapidDetails: {
            subject: config.vapidSubject,
            publicKey: config.public.vapidPublicKey,
            privateKey: config.vapidPrivateKey
          }
        }
      )
      sent++
    } catch (error) {
      if (error.statusCode === 404 || error.statusCode === 410) {
        await query('DELETE FROM push_subscriptions WHERE endpoint = $1', [sub.endpoint])
      } else {
        console.error('push failed', error.statusCode || error.message)
      }
    }
  }
  return sent
}
