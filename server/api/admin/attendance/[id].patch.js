export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = Number(getRouterParam(event, 'id'))
  const { status } = (await readBody(event)) || {}
  if (!Number.isInteger(id) || !['scheduled', 'done', 'absent'].includes(status)) fail('قيمة غير صحيحة.')
  await query("UPDATE lessons SET status = $1 WHERE id = $2 AND status <> 'cancelled'", [status, id])
  return { ok: true }
})
