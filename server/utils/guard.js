import { createHash, timingSafeEqual } from 'node:crypto'

const hits = new Map()

// Per-address limit for password and admin-key attempts (in memory, one server).
export function rateLimit(event, name, max = 10, windowMs = 10 * 60_000) {
  const key = `${name}:${getRequestIP(event, { xForwardedFor: true }) || 'local'}`
  const now = Date.now()
  const recent = (hits.get(key) || []).filter((t) => now - t < windowMs)
  if (recent.length >= max) {
    throw createError({ statusCode: 429, message: 'محاولات كثيرة، حاول بعد قليل.' })
  }
  recent.push(now)
  hits.set(key, recent)
}

export function isAdminKey(event, given) {
  const expected = useRuntimeConfig(event).adminKey
  const hash = (value) => createHash('sha256').update(value).digest()
  return !!expected && timingSafeEqual(hash(String(given || '')), hash(expected))
}

// Admin endpoints exist only on the admin.<domain> address.
export function requireAdminHost(event) {
  if (!getRequestHost(event).startsWith('admin.')) {
    throw createError({ statusCode: 404, message: 'Not found' })
  }
}

export async function requireAdmin(event) {
  requireAdminHost(event)
  const session = await getUserSession(event)
  if (!session.admin) {
    throw createError({ statusCode: 401, message: 'سجّل دخول الإدارة.' })
  }
}

export function fail(message) {
  throw createError({ statusCode: 400, message })
}

// Egyptian local numbers (01…) get the country code; others must include it.
export function normalizePhone(value) {
  let digits = String(value || '')
    .replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
    .replace(/\D/g, '')
    .replace(/^00/, '')
  if (/^01\d{9}$/.test(digits)) digits = `2${digits}`
  return /^[1-9]\d{7,14}$/.test(digits) ? digits : ''
}
