import nodemailer from 'nodemailer';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
  connectionTimeout: 10000,
  greetingTimeout: 10000,
  socketTimeout: 15000,
});

// Lightweight in-memory rate limiter — max 5 requests per IP per 10 minutes.
// Sufficient for a single-instance club site; swap for a shared store if scaled horizontally.
const RATE_LIMIT = 5;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_KEYS = 5000;
const hits = new Map();

function isRateLimited(ip) {
  const now = Date.now();
  const timestamps = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  if (timestamps.length >= RATE_LIMIT) {
    hits.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  hits.set(ip, timestamps);
  // Drop expired entries; then hard-cap total keys so a burst of unique IPs
  // (e.g. spoofed x-forwarded-for) can't grow the map unbounded within a window.
  if (hits.size > 1000) {
    for (const [key, times] of hits) {
      if (times.every((t) => now - t >= WINDOW_MS)) hits.delete(key);
    }
    while (hits.size > MAX_KEYS) {
      hits.delete(hits.keys().next().value); // evict oldest (insertion order)
    }
  }
  return false;
}

export async function POST(request) {
  // Prefer the platform-set x-real-ip; the leftmost x-forwarded-for entry is client-spoofable.
  const ip =
    request.headers.get('x-real-ip') ||
    request.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
    'unknown';

  if (isRateLimited(ip)) {
    return Response.json(
      { error: 'Zbyt wiele prób. Spróbuj ponownie za chwilę.' },
      { status: 429 }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Nieprawidłowe dane.' }, { status: 400 });
  }

  const { name, email, message, website } = body;

  // Honeypot — bots fill hidden fields; humans never see it. Feign success.
  if (website) {
    console.warn('[contact] honeypot triggered', { ip });
    return Response.json({ success: true });
  }

  if (!name || !email || !message) {
    return Response.json({ error: 'Wszystkie pola są wymagane.' }, { status: 400 });
  }

  if (!EMAIL_RE.test(email)) {
    return Response.json({ error: 'Nieprawidłowy adres email.' }, { status: 400 });
  }

  if (message.length > 5000) {
    return Response.json({ error: 'Wiadomość jest za długa.' }, { status: 400 });
  }

  // Sanitise name — strip newlines to prevent header injection
  const safeName = String(name).replace(/[\r\n]/g, ' ').slice(0, 100);

  try {
    await transporter.sendMail({
      from: `"${safeName}" <${process.env.SMTP_USER}>`,
      replyTo: email,
      to: process.env.CONTACT_EMAIL,
      subject: `Wiadomość od ${safeName} – KS HEKSA`,
      text: message,
    });
  } catch (err) {
    console.error('[contact] sendMail failed:', err);
    return Response.json({ error: 'Błąd wysyłania wiadomości. Spróbuj ponownie.' }, { status: 500 });
  }

  return Response.json({ success: true });
}
