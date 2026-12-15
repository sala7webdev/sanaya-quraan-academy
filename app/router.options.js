// The dashboard lives on its own address (admin.<domain>), at "/".
export default {
  routes: (routes) => {
    const isAdminHost = useRequestURL().hostname.startsWith('admin.')
    return isAdminHost
      ? routes.filter((r) => r.name === 'admin').map((r) => ({ ...r, path: '/' }))
      : routes.filter((r) => r.name !== 'admin')
  }
}
