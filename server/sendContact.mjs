// Shared contact-form handler: used by the Netlify Function in production
// and by the Vite dev middleware locally. Sends through Gmail SMTP with an
// App Password, so credentials never reach the browser.
import nodemailer from 'nodemailer'

const MAX = { name: 100, email: 200, subject: 200, message: 5000 }

const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

/**
 * @param {Record<string, unknown>} body  parsed JSON from the form
 * @param {Record<string, string | undefined>} env  GMAIL_USER, GMAIL_APP_PASSWORD, CONTACT_TO
 * @returns {Promise<{ status: number, body: { ok: boolean, error?: string } }>}
 */
export async function sendContact(body, env) {
  const user = env.GMAIL_USER?.trim()
  const pass = env.GMAIL_APP_PASSWORD?.replace(/\s+/g, '') // Google shows it as "abcd efgh ijkl mnop"
  if (!user || !pass) {
    return { status: 500, body: { ok: false, error: 'Email is not configured on the server.' } }
  }

  const name = String(body?.name ?? '').trim()
  const email = String(body?.email ?? '').trim()
  const subject = String(body?.subject ?? '').trim() || 'Portfolio enquiry'
  const message = String(body?.message ?? '').trim()

  // Honeypot: real visitors never fill this hidden field
  if (body?.website) return { status: 200, body: { ok: true } }

  if (!name || !email || !message) return { status: 400, body: { ok: false, error: 'Name, email and message are required.' } }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { status: 400, body: { ok: false, error: 'Please enter a valid email address.' } }
  if (name.length > MAX.name || email.length > MAX.email || subject.length > MAX.subject || message.length > MAX.message) {
    return { status: 400, body: { ok: false, error: 'Message is too long.' } }
  }

  const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: { user, pass },
  })

  const date = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' })
  const cleanSubject = subject.replace(/[\r\n]+/g, ' ')

  try {
    await transporter.sendMail({
      from: { name: `${name.replace(/[\r\n"<>]+/g, ' ')} via Portfolio`, address: user },
      to: env.CONTACT_TO?.trim() || user,
      replyTo: { name: name.replace(/[\r\n"<>]+/g, ' '), address: email },
      subject: `Portfolio: ${cleanSubject}`,
      text: `New message from ${name} <${email}>\nSent: ${date}\n\n${message}`,
      html: `<div style="font-family:system-ui,sans-serif;line-height:1.5">
        <h2 style="margin:0 0 8px">New portfolio message</h2>
        <p style="margin:0;color:#555"><b>${escapeHtml(name)}</b> &lt;${escapeHtml(email)}&gt; · ${escapeHtml(date)}</p>
        <p style="margin:4px 0 16px;color:#555">Subject: ${escapeHtml(cleanSubject)}</p>
        <div style="white-space:pre-wrap;padding:12px 16px;background:#f5f7fb;border-radius:8px">${escapeHtml(message)}</div>
        <p style="color:#888;font-size:12px">Reply to this email to answer ${escapeHtml(name)} directly.</p>
      </div>`,
    })
    return { status: 200, body: { ok: true } }
  } catch (err) {
    console.error('[contact] send failed:', err?.code || err?.message || err)
    const authFailed = err?.code === 'EAUTH' || err?.responseCode === 535
    return {
      status: 502,
      body: { ok: false, error: authFailed ? 'Email login failed on the server.' : 'Could not send the email right now.' },
    }
  }
}
