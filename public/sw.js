const VERSION = new URL(self.location).searchParams.get('v') || 'dev'
const CACHE = `sanaya-${VERSION}`
const SHELL = ['/', '/offline']
const EXTRAS = [
  '/manifest.webmanifest',
  '/images/emblem.png',
  '/images/emblem.webp',
  '/icons/icon-192.png'
]
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com']

// Fetch the two public pages without cookies (no personal data in the cache)
// together with every script, style and font they need.
async function precache() {
  const cache = await caches.open(CACHE)
  const assets = new Set(EXTRAS)
  const fontSheets = new Set()
  for (const path of SHELL) {
    const response = await fetch(path, { credentials: 'omit', cache: 'reload' })
    if (!response.ok) throw new Error(`precache ${path}`)
    const html = await response.clone().text()
    for (const [url] of html.matchAll(/\/_nuxt\/[^"'\s)]+\.(?:js|css|json)/g)) assets.add(url)
    for (const [, url] of html.matchAll(/href="(https:\/\/fonts\.googleapis\.com\/css2[^"]+)"/g)) {
      fontSheets.add(url.replace(/&amp;/g, '&'))
    }
    await cache.put(path, response)
  }
  await Promise.allSettled([...assets].map((url) => cache.add(url)))
  for (const sheet of fontSheets) {
    try {
      const response = await fetch(sheet)
      const css = await response.clone().text()
      await cache.put(sheet, response)
      await Promise.allSettled([...css.matchAll(/url\((https:[^)]+)\)/g)].map(([, url]) => cache.add(url)))
    } catch {}
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(precache().then(() => self.skipWaiting()))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  )
})

async function cacheFirst(request) {
  const cached = await caches.match(request)
  if (cached) return cached
  const response = await fetch(request)
  if (response.ok || response.type === 'opaque') {
    const cache = await caches.open(CACHE)
    cache.put(request, response.clone())
  }
  return response
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)

  if (FONT_HOSTS.includes(url.hostname)) return event.respondWith(cacheFirst(request))
  if (url.origin !== self.location.origin) return

  if (request.mode === 'navigate') {
    // Always the network when online; personal pages are never stored.
    event.respondWith(
      fetch(request).catch(() => {
        if (url.pathname === '/') return caches.match('/')
        if (url.pathname === '/offline') return caches.match('/offline')
        return Response.redirect('/offline')
      })
    )
    return
  }

  const isStatic = /^\/(_nuxt|images|icons|api\/_nuxt_icon)\//.test(url.pathname)
  if (isStatic) event.respondWith(cacheFirst(request))
})

self.addEventListener('push', (event) => {
  const data = event.data?.json() || {}
  event.waitUntil(
    self.registration.showNotification(data.title || 'سنـايا أكاديمي', {
      body: data.body || '',
      tag: data.tag,
      dir: 'rtl',
      lang: 'ar',
      icon: '/icons/icon-192.png',
      data: { url: data.url || '/account' }
    })
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  event.waitUntil(self.clients.openWindow(event.notification.data.url))
})
