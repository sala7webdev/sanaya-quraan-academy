export default defineNuxtPlugin(() => {
  // Offline support is for the public site, not the dashboard.
  if (import.meta.dev || !('serviceWorker' in navigator) || location.hostname.startsWith('admin.')) return
  // The build id gives every release its own cache.
  navigator.serviceWorker.register(`/sw.js?v=${useRuntimeConfig().app.buildId}`)
})
