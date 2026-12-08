// Receives one anonymous event from the site (sent with navigator.sendBeacon) and stores it.
// Always answers 204 so the page never notices problems; errors only go to the function log.
import {
  EVENTS,
  berlinDay,
  RETENTION_DAYS,
  TRACKED_HOSTS,
  clean,
  db,
  describeClient,
  ensureSchema,
  isBot,
  visitorId,
} from './_lib/shared.mjs';

const MAX_BODY = 2048;
const noContent = () => new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });

function hostOf(url) {
  try {
    return new URL(url).hostname;
  } catch {
    return '';
  }
}

export async function POST(request) {
  try {
    const ua = request.headers.get('user-agent') || '';
    const origin = hostOf(request.headers.get('origin') || request.headers.get('referer') || '');
    if (!TRACKED_HOSTS.includes(origin) || isBot(ua)) return noContent();

    const text = await request.text();
    if (!text || text.length > MAX_BODY) return noContent();
    const body = JSON.parse(text);

    const name = typeof body.n === 'string' ? body.n : '';
    if (!Object.hasOwn(EVENTS, name)) return noContent();

    const label = clean(body.l, EVENTS[name]);
    const value = Number.isFinite(body.v) ? Math.max(0, Math.min(Math.round(body.v), 86400)) : null;
    const width = Number.isFinite(body.w) ? body.w : 0;

    // The page sends the referrer host only on the pageview; drop it if it is our own site.
    let referrer = clean(body.r, 100);
    if (referrer && TRACKED_HOSTS.includes(referrer)) referrer = null;

    const ip = (request.headers.get('x-forwarded-for') || '').split(',')[0].trim();
    const visitor = visitorId(ip, ua, berlinDay());
    if (!visitor) {
      console.error('collect: VISITOR_SALT is missing or shorter than 32 characters; event dropped');
      return noContent();
    }
    const { device, browser, os } = describeClient(ua, width);
    let city = request.headers.get('x-vercel-ip-city');
    try {
      city = city ? decodeURIComponent(city) : null;
    } catch {
      /* malformed percent-encoding: keep the raw value */
    }

    await ensureSchema();
    const sql = db();
    await sql`INSERT INTO events (visitor, name, label, value, referrer, utm, country, city, device, browser, os, lang, theme)
      VALUES (${visitor}, ${name}, ${label}, ${value}, ${referrer}, ${clean(body.u, 60)},
              ${clean(request.headers.get('x-vercel-ip-country') || '', 2)},
              ${clean(city, 60)},
              ${device}, ${browser}, ${os}, ${clean(body.lang, 4)}, ${clean(body.t, 6)})`;

    // Housekeeping on roughly 1 in 200 requests: keep the table small.
    if (Math.random() < 0.005) {
      await sql`DELETE FROM events WHERE ts < now() - make_interval(days => ${RETENTION_DAYS})`;
    }
  } catch (err) {
    console.error('collect failed:', err?.message || err);
  }
  return noContent();
}
