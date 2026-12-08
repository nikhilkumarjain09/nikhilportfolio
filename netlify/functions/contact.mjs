import { sendContact } from '../../server/sendContact.mjs'

// Netlify Function (v2). Served at /api/contact.
// Set GMAIL_USER and GMAIL_APP_PASSWORD (and optionally CONTACT_TO) in
// Netlify → Site configuration → Environment variables.
export default async (req) => {
  if (req.method !== 'POST') {
    return Response.json({ ok: false, error: 'Method not allowed' }, { status: 405 })
  }
  let body
  try {
    body = await req.json()
  } catch {
    return Response.json({ ok: false, error: 'Invalid JSON' }, { status: 400 })
  }
  const result = await sendContact(body, process.env)
  return Response.json(result.body, { status: result.status })
}

export const config = { path: '/api/contact' }
