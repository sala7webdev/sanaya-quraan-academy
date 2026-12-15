const toBytes = (base64) => {
  const padded = base64.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (base64.length % 4)) % 4)
  return Uint8Array.from(atob(padded), (c) => c.charCodeAt(0))
}

export function usePush() {
  const publicKey = useRuntimeConfig().public.vapidPublicKey

  const supported = () =>
    'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && !!publicKey

  async function current() {
    const registration = await navigator.serviceWorker.getRegistration()
    return (await registration?.pushManager.getSubscription()) || null
  }

  async function enable() {
    if ((await Notification.requestPermission()) !== 'granted') {
      throw new Error('لم يتم السماح بالإشعارات.')
    }
    const registration = await navigator.serviceWorker.getRegistration()
    if (!registration) throw new Error('الإشعارات تعمل في النسخة المنشورة من الموقع فقط.')
    await navigator.serviceWorker.ready
    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: toBytes(publicKey)
    })
    await $fetch('/api/push/subscribe', {
      method: 'POST',
      body: { subscription: subscription.toJSON(), timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone }
    })
  }

  // Used on logout so a shared device stops receiving this account's reminders.
  async function disable() {
    if (!supported()) return
    const subscription = await current()
    if (!subscription) return
    await $fetch('/api/push/unsubscribe', { method: 'POST', body: { endpoint: subscription.endpoint } })
    await subscription.unsubscribe()
  }

  return { supported, current, enable, disable }
}
