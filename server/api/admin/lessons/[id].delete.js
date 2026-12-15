export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const sessionId = getRouterParam(event, 'id')
  if (getQuery(event).following === '1') {
    await query(
      `DELETE FROM lessons l USING (SELECT series_id, starts_at FROM lessons WHERE session_id = $1 LIMIT 1) s
       WHERE l.series_id = s.series_id AND l.starts_at >= s.starts_at`,
      [sessionId]
    )
  } else {
    await query('DELETE FROM lessons WHERE session_id = $1', [sessionId])
  }
  return { ok: true }
})
