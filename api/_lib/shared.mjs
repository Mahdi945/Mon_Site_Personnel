// Shared code for the visitor statistics functions (api/collect.mjs, api/stats.mjs).
// Files in api/ whose name starts with "_" are not deployed as functions of their own.
import { createHmac, timingSafeEqual } from 'node:crypto';
import { neon } from '@neondatabase/serverless';

/** Hosts whose visits are counted; anything else (previews, localhost, foreign sites) is ignored. */
export const TRACKED_HOSTS = ['mahdibey-portfolio.vercel.app', 'mahdibey.tech', 'www.mahdibey.tech'];

/** Events the site may send, with the longest label each may carry. */
export const EVENTS = {
  pageview: 0,
  section: 20, // section id that scrolled into view
  leave: 0, // value = seconds the page was visible, label unused
  cv_download: 4, // CV language
  certificate: 80, // certificate file name
  project_link: 60, // "<PROJECT_ID>:<live|code|backend>"
  outbound: 60, // host of an external link (GitHub, LinkedIn…)
  email: 0,
  phone: 0,
  copy_email: 0,
  contact_sent: 20, // topic
  lang: 4,
  theme: 6,
  filter: 20, // project filter
};

/** Rows older than this are deleted (now and then, by api/collect). */
export const RETENTION_DAYS = 400;

let sqlClient;
export function db() {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!url) throw new Error('DATABASE_URL is not set');
  sqlClient ??= neon(url);
  return sqlClient;
}

let schemaReady;
/** Creates the table on first use, so no separate migration step is needed. */
export function ensureSchema() {
  schemaReady ??= (async () => {
    const sql = db();
    await sql`CREATE TABLE IF NOT EXISTS events (
      id bigserial PRIMARY KEY,
      ts timestamptz NOT NULL DEFAULT now(),
      visitor text NOT NULL,
      name text NOT NULL,
      label text,
      value integer,
      referrer text,
      utm text,
      country text,
      city text,
      device text,
      browser text,
      os text,
      lang text,
      theme text
    )`;
    await sql`CREATE INDEX IF NOT EXISTS events_ts_idx ON events (ts)`;
    await sql`CREATE INDEX IF NOT EXISTS events_visitor_idx ON events (visitor, ts)`;
  })().catch((err) => {
    schemaReady = undefined; // try again on the next request
    throw err;
  });
  return schemaReady;
}

/**
 * Anonymous visitor id: an HMAC of IP + browser + today's date. The IP itself is never
 * stored, and because the date is part of the input the same person gets a new id every
 * day, so visits cannot be linked across days (same approach as Plausible).
 */
export function visitorId(ip, userAgent, day) {
  const key = process.env.VISITOR_SALT;
  if (!key || key.length < 32) return null; // never hash with a weak or guessable key
  return createHmac('sha256', key).update(`${day}|${ip}|${userAgent}`).digest('hex').slice(0, 16);
}

/** Today's date (YYYY-MM-DD) in Berlin time, the day boundary the dashboard uses. */
export const berlinDay = (d = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin' }).format(d);

/** Shortest STATS_PASSWORD accepted: guessing must stay hopeless even with parallel requests. */
const MIN_PASSWORD_LENGTH = 20;

/** Constant-time password check for the dashboard API. */
export function isAuthorized(request) {
  const expected = process.env.STATS_PASSWORD;
  if (!expected || expected.length < MIN_PASSWORD_LENGTH) return false;
  const header = request.headers.get('authorization') || '';
  const given = header.startsWith('Bearer ') ? header.slice(7) : '';
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

const BOT_UA = /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|facebookexternalhit|embedly|whatsapp|telegram|discord|curl|wget|python|node-fetch|axios|go-http|java\//i;
export const isBot = (ua) => !ua || BOT_UA.test(ua);

/** Coarse device / browser / OS from the user agent and the window width the page reported. */
export function describeClient(ua, width) {
  const tablet = /ipad|tablet|(android(?!.*mobile))/i.test(ua);
  const mobile = !tablet && /mobi|iphone|ipod|android/i.test(ua);
  let device = tablet ? 'Tablet' : mobile ? 'Mobile' : 'Desktop';
  if (device === 'Desktop' && width > 0 && width < 700) device = 'Mobile';

  const browser = /edg\//i.test(ua)
    ? 'Edge'
    : /opr\/|opera/i.test(ua)
      ? 'Opera'
      : /samsungbrowser/i.test(ua)
        ? 'Samsung Internet'
        : /firefox|fxios/i.test(ua)
          ? 'Firefox'
          : /chrome|crios/i.test(ua)
            ? 'Chrome'
            : /safari/i.test(ua)
              ? 'Safari'
              : 'Other';

  const os = /windows/i.test(ua)
    ? 'Windows'
    : /iphone|ipad|ipod/i.test(ua)
      ? 'iOS'
      : /android/i.test(ua)
        ? 'Android'
        : /mac os|macintosh/i.test(ua)
          ? 'macOS'
          : /cros/i.test(ua)
            ? 'ChromeOS'
            : /linux/i.test(ua)
              ? 'Linux'
              : 'Other';

  return { device, browser, os };
}

/** Trims a value to a short single-line string, or null. */
export function clean(value, max) {
  if (typeof value !== 'string' || max <= 0) return null;
  const v = value.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, max);
  return v || null;
}

export const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
