import test from 'node:test'
import assert from 'node:assert/strict'
import { POST } from '../app/api/contact/route'
import { contact } from '../data/site'

const SCRIPT_URL = 'https://script.google.com/macros/s/test-deployment/exec'
const sample = {
  name: 'Example',
  email: 'test@example.com',
  website: '',
  phone: '+91 98435 82000',
  company: 'Acme',
  service: contact.options.service[0],
  engagement: contact.options.engagement[0],
  budget: contact.options.budget[0],
  details: 'We would like to discuss a booking flow.',
}

async function post(body: unknown, ip: string, mime = 'application/json') {
  return (
    await POST(
      new Request('https://example.com/api/contact', {
        method: 'POST',
        headers: { 'content-type': mime, 'x-vercel-forwarded-for': ip },
        body: typeof body === 'string' ? body : JSON.stringify(body),
      }),
    )
  ).status
}

test('contact endpoint handles Google Sheets + Gmail webhook, validation, and rate limits', async (t) => {
  const original = process.env
  process.env = {
    ...original,
    VERCEL: '1',
    GOOGLE_SCRIPT_URL: '',
    GOOGLE_SCRIPT_SECRET: '',
    RESEND_API_KEY: '',
    MAIL_FROM: '',
    CONTACT_TO: '',
    UPSTASH_REDIS_REST_URL: '',
    UPSTASH_REDIS_REST_TOKEN: '',
  }
  t.after(() => {
    process.env = original
  })

  let captured: Record<string, unknown>[] = []
  let scriptStatus = 200
  let scriptBody = JSON.stringify({ ok: true })
  let resendSent: { to: string[]; reply_to?: string; text: string }[] = []

  t.mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => {
    if (url === SCRIPT_URL) {
      captured.push(JSON.parse(String(init.body)))
      return new Response(scriptBody, { status: scriptStatus })
    }
    if (url === 'https://api.resend.com/emails/batch') {
      resendSent = JSON.parse(String(init.body))
      return new Response('{}', { status: 200 })
    }
    throw new Error('Unexpected fetch URL: ' + url)
  })

  let id = 100
  const nextIp = () => String(++id)

  assert.equal(await post(sample, '0', 'text/plain'), 415)
  assert.equal(await post('{', nextIp()), 400)
  assert.equal(await post('x'.repeat(24001), nextIp()), 413)
  assert.equal(await post(sample, nextIp()), 503)

  // Invalid URL or missing secret returns 503
  process.env.GOOGLE_SCRIPT_URL = 'https://evil.example.com/hook'
  process.env.GOOGLE_SCRIPT_SECRET = 'top-secret'
  assert.equal(await post(sample, nextIp()), 503)

  process.env.GOOGLE_SCRIPT_URL = SCRIPT_URL
  process.env.GOOGLE_SCRIPT_SECRET = ''
  assert.equal(await post(sample, nextIp()), 503)

  // Valid Google Sheets + Gmail configuration
  process.env.GOOGLE_SCRIPT_SECRET = 'top-secret'
  assert.equal(await post({ ...sample, website: 'spam' }, nextIp()), 200)
  assert.equal(captured.length, 0)

  for (const invalid of [
    { name: 'a\nb' },
    { email: 'broken' },
    { details: 'short' },
    { budget: 'invalid' },
    { service: '' },
    { phone: 'abcdefg' },
    { phone: '-------' },
  ]) {
    assert.equal(await post({ ...sample, ...invalid }, nextIp()), 400)
  }
  const { name, email, company, service, details, website } = sample
  assert.equal(await post({ name, email, company, service, details, website }, nextIp()), 400)
  assert.equal(captured.length, 0)

  // Successful enquiry via Google Apps Script (handles both Sheet + Gmail)
  assert.equal(await post(sample, nextIp()), 200)
  assert.equal(captured.length, 1)
  assert.equal(captured.at(-1)?.secret, 'top-secret')
  assert.equal(captured.at(-1)?.kind, 'enquiry')
  assert.equal(captured.at(-1)?.sendEmail, true)
  assert.equal(captured.at(-1)?.email, sample.email)
  assert.equal(captured.at(-1)?.phone, sample.phone)
  assert.equal(resendSent.length, 0)

  // Newsletter signup via Google Apps Script
  assert.equal(await post({ kind: 'newsletter', email: sample.email, website: '' }, nextIp()), 200)
  assert.equal(captured.at(-1)?.kind, 'newsletter')
  assert.equal(captured.at(-1)?.sendEmail, true)

  // Google Apps Script error handling (HTTP error, HTML login page, { ok: false })
  scriptStatus = 500
  assert.equal(await post(sample, nextIp()), 502)
  scriptStatus = 200
  scriptBody = '<html>Sign in</html>'
  assert.equal(await post(sample, nextIp()), 502)
  scriptBody = JSON.stringify({ ok: false, error: 'Unauthorized' })
  assert.equal(await post(sample, nextIp()), 502)

  // Dual mode: Google Sheets logs row (sendEmail: false) and Resend sends emails
  scriptBody = JSON.stringify({ ok: true })
  process.env.RESEND_API_KEY = 'test-resend-key'
  process.env.MAIL_FROM = 'team@example.com'
  process.env.CONTACT_TO = 'webspaced.work@gmail.com'
  assert.equal(await post(sample, nextIp()), 200)
  assert.equal(captured.at(-1)?.sendEmail, false)
  assert.equal(resendSent.length, 2)
  assert.equal(resendSent[0].reply_to, sample.email)
  assert.deepEqual(resendSent[0].to, ['webspaced.work@gmail.com'])
  assert.deepEqual(resendSent[1].to, [sample.email])
  assert.ok(!resendSent[1].text.includes(sample.details))

  // Legacy Resend-only mode
  process.env.GOOGLE_SCRIPT_URL = ''
  process.env.GOOGLE_SCRIPT_SECRET = ''
  captured = []
  resendSent = []
  assert.equal(await post({ kind: 'newsletter', email: sample.email, website: '' }, nextIp()), 200)
  assert.equal(captured.length, 0)
  assert.match(resendSent[1].text, /newsletter/i)

  // Rate limit (5 requests per 10-minute window per IP)
  for (let i = 0; i < 5; i++) assert.equal(await post({}, 'same-ip'), 400)
  assert.equal(await post({}, 'same-ip'), 429)
})
