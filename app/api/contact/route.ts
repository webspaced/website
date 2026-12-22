import { enquiry, newsletter } from '@/lib/schema'
import { createHash } from 'node:crypto'

const hits = new Map<string, number>()
async function allowed(req: Request) {
  const ip = process.env.VERCEL
    ? req.headers.get('x-vercel-forwarded-for') || req.headers.get('x-real-ip') || 'unknown'
    : 'local'
  const windowId = Math.floor(Date.now() / 600000)
  const key = 'ws:' + windowId + ':' + createHash('sha256').update(ip).digest('hex')
  const { UPSTASH_REDIS_REST_URL: url, UPSTASH_REDIS_REST_TOKEN: token } = process.env
  if (url && token) {
    const res = await fetch(url + '/multi-exec', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: JSON.stringify([
        ['INCR', key],
        ['EXPIRE', key, 610],
      ]),
      signal: AbortSignal.timeout(3500),
    })
    if (!res.ok) throw Error('Limiter unavailable')
    const [count] = await res.json()
    return Number.isInteger(count.result) && count.result <= 5
  }
  if (hits.size > 5000)
    for (const k of hits.keys()) if (!k.startsWith('ws:' + windowId + ':')) hits.delete(k)
  hits.set(key, (hits.get(key) || 0) + 1)
  return hits.get(key)! <= 5
}
const reply = (status: number) => Response.json({ ok: status === 200 }, { status })
function isValidGoogleScriptUrl(raw: string) {
  try {
    const parsed = new URL(raw)
    return (
      parsed.protocol === 'https:' &&
      parsed.hostname === 'script.google.com' &&
      parsed.pathname.startsWith('/macros/s/')
    )
  } catch {
    return false
  }
}
function cleanText(value: unknown, multiline = false) {
  const str = String(value ?? '')
  return multiline
    ? str.replace(/\r\n/g, '\n').replace(/[^\S\n]+/g, ' ').replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, '').trim()
    : str.replace(/\p{Cc}/gu, ' ').trim()
}
export async function POST(req: Request) {
  if (!req.headers.get('content-type')?.startsWith('application/json')) return reply(415)
  if (Number(req.headers.get('content-length')) > 24000) return reply(413)
  try {
    if (!(await allowed(req))) return reply(429)
    const reader = req.body?.getReader()
    if (!reader) return reply(400)
    const decoder = new TextDecoder()
    let size = 0,
      raw = ''
    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      size += value.length
      if (size > 24000) {
        await reader.cancel()
        return reply(413)
      }
      raw += decoder.decode(value, { stream: true })
    }
    raw += decoder.decode()
    const body = JSON.parse(raw)
    if (body?.website) return reply(200)
    const news = body?.kind === 'newsletter'
    const parsed = (news ? newsletter : enquiry).safeParse(body)
    if (!parsed.success) return reply(400)
    const {
      GOOGLE_SCRIPT_URL: scriptUrl,
      GOOGLE_SCRIPT_SECRET: scriptSecret,
      RESEND_API_KEY: resendKey,
      MAIL_FROM: from,
      CONTACT_TO: to,
    } = process.env
    const hasGoogleScript = Boolean(scriptUrl)
    const hasResend = Boolean(resendKey && from && to)
    if (hasGoogleScript && (!scriptSecret || !isValidGoogleScriptUrl(scriptUrl!))) {
      console.error('Contact API misconfigured: GOOGLE_SCRIPT_URL or GOOGLE_SCRIPT_SECRET invalid.')
      return reply(503)
    }
    if (!hasGoogleScript && !hasResend) return reply(503)
    const { email } = parsed.data
    if (hasGoogleScript) {
      const data = parsed.data as Record<string, unknown>
      const payload = {
        secret: scriptSecret,
        kind: news ? 'newsletter' : 'enquiry',
        submittedAt: new Date().toISOString(),
        sendEmail: !hasResend,
        source: 'website',
        email: cleanText(email),
        ...(news
          ? {}
          : {
              name: cleanText(data.name),
              phone: cleanText(data.phone),
              company: cleanText(data.company),
              service: cleanText(data.service),
              engagement: cleanText(data.engagement),
              budget: cleanText(data.budget),
              details: cleanText(data.details, true),
            }),
      }
      const scriptRes = await fetch(scriptUrl!, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
        redirect: 'follow',
        signal: AbortSignal.timeout(12000),
      })
      if (!scriptRes.ok) {
        console.error('Contact API: Google Apps Script returned HTTP', scriptRes.status)
        return reply(502)
      }
      const scriptJson = await scriptRes.json().catch(() => null)
      if (!scriptJson || scriptJson.ok !== true) {
        console.error('Contact API: Google Apps Script returned invalid or error response.')
        return reply(502)
      }
    }
    if (hasResend) {
      const text = Object.entries(parsed.data)
        .filter(([name]) => name !== 'website')
        .map(([name, value]) => name + ': ' + cleanText(value, name === 'details'))
        .join('\n')
      const messages = [
        {
          from,
          to: [to],
          reply_to: email,
          subject: news ? 'Newsletter signup request' : 'WebSpaced project enquiry',
          text,
        },
        {
          from,
          to: [email],
          subject: 'Thanks for contacting WebSpaced',
          text: news
            ? 'We received your newsletter request. Reply to cancel.'
            : 'Thanks for sharing your project. Our team will review your enquiry and follow up by email.',
        },
      ]
      const result = await fetch('https://api.resend.com/emails/batch', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + resendKey, 'Content-Type': 'application/json' },
        body: JSON.stringify(messages),
        signal: AbortSignal.timeout(10000),
      })
      if (!result.ok) {
        console.error('Contact API: Resend returned HTTP', result.status)
        return reply(502)
      }
    }
    return reply(200)
  } catch (e) {
    return reply(e instanceof SyntaxError ? 400 : 503)
  }
}
