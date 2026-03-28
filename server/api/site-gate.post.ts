/**
 * 家族共有の「合言葉」検証。成功時に Cookie をセットする。
 * SITE_GATE_PASSWORD が未設定のときは 200（ゲート無効と同じ扱い）
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const secret = config.siteGatePassword as string
  if (!secret) {
    return { ok: true, disabled: true }
  }

  const body = await readBody<{ password?: string }>(event).catch(() => ({}))
  if (body?.password !== secret) {
    throw createError({ statusCode: 401, statusMessage: 'Invalid password' })
  }

  setCookie(event, 'fin_gate', '1', {
    httpOnly: false,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 365,
    path: '/'
  })

  return { ok: true }
})
