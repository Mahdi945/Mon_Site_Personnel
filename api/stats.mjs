// Aggregated visitor statistics for the /mahdenstats dashboard. Needs the STATS_PASSWORD
// as a Bearer token; answers 401 otherwise. "days" means whole Berlin calendar days:
// today plus the days-1 days before it, so totals and the per-day chart cover the same span.
import { db, ensureSchema, isAuthorized, json } from './_lib/shared.mjs';

const TZ = 'Europe/Berlin';
const RECENT_VISITS = 40;
const MAX_EVENTS_PER_VISIT = 80;

export async function GET(request) {
  if (!isAuthorized(request)) {
    await new Promise((r) => setTimeout(r, 800)); // slows down password guessing
    return json({ error: 'unauthorized' }, 401);
  }

  const days = Math.min(Math.max(parseInt(new URL(request.url).searchParams.get('days') || '30', 10) || 30, 1), 400);

  try {
    await ensureSchema();
    const sql = db();
    const [totals, daily, breakdowns, events, recent, live] = await sql.transaction(
      [
        sql`WITH e AS (SELECT * FROM events WHERE ts >= (date_trunc('day', now() AT TIME ZONE ${TZ}) - make_interval(days => ${days - 1})) AT TIME ZONE ${TZ}),
               t AS (SELECT visitor, sum(value) AS s FROM e WHERE name = 'leave' GROUP BY visitor)
            SELECT
              (SELECT count(DISTINCT visitor) FROM e WHERE name = 'pageview')::int AS visits,
              (SELECT count(*) FROM e WHERE name = 'pageview')::int AS pageviews,
              (SELECT coalesce(round(avg(s)), 0) FROM t)::int AS avg_seconds,
              (SELECT count(*) FROM e WHERE name = 'cv_download')::int AS cv_downloads,
              (SELECT count(*) FROM e WHERE name = 'contact_sent')::int AS messages,
              (SELECT count(DISTINCT visitor) FROM e
                 WHERE visitor IN (SELECT visitor FROM e WHERE name = 'pageview')
                   AND name NOT IN ('pageview', 'leave', 'section'))::int AS engaged`,
        sql`SELECT to_char(ts AT TIME ZONE ${TZ}, 'YYYY-MM-DD') AS day,
                   count(DISTINCT visitor) FILTER (WHERE name = 'pageview')::int AS visits,
                   count(*) FILTER (WHERE name = 'pageview')::int AS pageviews
            FROM events WHERE ts >= (date_trunc('day', now() AT TIME ZONE ${TZ}) - make_interval(days => ${days - 1})) AT TIME ZONE ${TZ}
            GROUP BY 1 ORDER BY 1`,
        sql`WITH pv AS (SELECT * FROM events WHERE ts >= (date_trunc('day', now() AT TIME ZONE ${TZ}) - make_interval(days => ${days - 1})) AT TIME ZONE ${TZ} AND name = 'pageview')
            SELECT 'referrer' AS k, coalesce(referrer, 'Direct') AS v, count(DISTINCT visitor)::int AS n FROM pv GROUP BY 2
            UNION ALL SELECT 'utm', utm, count(DISTINCT visitor)::int FROM pv WHERE utm IS NOT NULL GROUP BY 2
            UNION ALL SELECT 'country', coalesce(country, '?'), count(DISTINCT visitor)::int FROM pv GROUP BY 2
            UNION ALL SELECT 'city', coalesce(city, '?') || ', ' || coalesce(country, '?'), count(DISTINCT visitor)::int FROM pv GROUP BY 2
            UNION ALL SELECT 'device', device, count(DISTINCT visitor)::int FROM pv GROUP BY 2
            UNION ALL SELECT 'browser', browser, count(DISTINCT visitor)::int FROM pv GROUP BY 2
            UNION ALL SELECT 'os', os, count(DISTINCT visitor)::int FROM pv GROUP BY 2
            UNION ALL SELECT 'lang', coalesce(lang, '?'), count(DISTINCT visitor)::int FROM pv GROUP BY 2
            UNION ALL SELECT 'theme', coalesce(theme, '?'), count(DISTINCT visitor)::int FROM pv GROUP BY 2`,
        sql`SELECT name AS k, coalesce(label, '') AS v, count(*)::int AS n, count(DISTINCT visitor)::int AS u
            FROM events WHERE ts >= (date_trunc('day', now() AT TIME ZONE ${TZ}) - make_interval(days => ${days - 1})) AT TIME ZONE ${TZ} AND name NOT IN ('pageview', 'leave')
            GROUP BY 1, 2`,
        sql`WITH v AS (
              SELECT visitor, max(ts) AS last FROM events
              WHERE ts >= (date_trunc('day', now() AT TIME ZONE ${TZ}) - make_interval(days => ${days - 1})) AT TIME ZONE ${TZ}
              GROUP BY visitor ORDER BY max(ts) DESC LIMIT ${RECENT_VISITS})
            SELECT e.visitor, e.ts, e.name, e.label, e.value, e.referrer, e.utm, e.country, e.city,
                   e.device, e.browser, e.os, e.lang
            FROM events e JOIN v USING (visitor)
            WHERE e.ts >= (date_trunc('day', now() AT TIME ZONE ${TZ}) - make_interval(days => ${days - 1})) AT TIME ZONE ${TZ}
            ORDER BY v.last DESC, e.ts ASC`,
        sql`SELECT count(DISTINCT visitor)::int AS n FROM events WHERE ts > now() - interval '5 minutes'`,
      ],
      { readOnly: true },
    );

    return json({
      days,
      generatedAt: new Date().toISOString(),
      live: live[0]?.n ?? 0,
      totals: totals[0],
      daily,
      breakdowns: group(breakdowns),
      events: groupEvents(events),
      visits: toVisits(recent),
    });
  } catch (err) {
    console.error('stats failed:', err?.message || err);
    return json({ error: 'database' }, 500);
  }
}

/** [{k, v, n}] -> { k: [{label, n}] } sorted by count. */
function group(rows) {
  const out = {};
  for (const r of rows) (out[r.k] ??= []).push({ label: r.v, n: r.n });
  for (const k in out) out[k].sort((a, b) => b.n - a.n);
  return out;
}

/** Event rows -> { name: [{label, n, visitors}] } sorted by count. */
function groupEvents(rows) {
  const out = {};
  for (const r of rows) (out[r.k] ??= []).push({ label: r.v, n: r.n, visitors: r.u });
  for (const k in out) out[k].sort((a, b) => b.n - a.n);
  return out;
}

/** One entry per visitor (= one person on one day), with the timeline of what they did. */
function toVisits(rows) {
  const byVisitor = new Map();
  for (const r of rows) {
    let v = byVisitor.get(r.visitor);
    if (!v) {
      v = {
        id: r.visitor.slice(0, 6),
        start: r.ts,
        end: r.ts,
        seconds: 0,
        pageviews: 0,
        country: r.country,
        city: r.city,
        device: r.device,
        browser: r.browser,
        os: r.os,
        referrer: null,
        utm: null,
        lang: r.lang,
        events: [],
      };
      byVisitor.set(r.visitor, v);
    }
    v.end = r.ts;
    if (r.name === 'leave') {
      v.seconds += r.value || 0;
      continue;
    }
    if (r.name === 'pageview') {
      v.pageviews++;
      v.referrer ??= r.referrer;
      v.utm ??= r.utm;
    }
    if (v.events.length < MAX_EVENTS_PER_VISIT) v.events.push({ ts: r.ts, name: r.name, label: r.label });
  }
  return [...byVisitor.values()];
}
