/** Shape of the JSON returned by api/stats.mjs. */
export interface StatsResponse {
  days: number;
  generatedAt: string;
  live: number;
  totals: {
    visits: number;
    pageviews: number;
    avg_seconds: number;
    cv_downloads: number;
    messages: number;
    engaged: number;
  };
  daily: { day: string; visits: number; pageviews: number }[];
  breakdowns: Partial<Record<BreakdownKey, Row[]>>;
  events: Partial<Record<string, EventRow[]>>;
  visits: Visit[];
}

export type BreakdownKey = 'referrer' | 'utm' | 'country' | 'city' | 'device' | 'browser' | 'os' | 'lang' | 'theme';

export interface Row {
  label: string;
  n: number;
}

export interface EventRow extends Row {
  visitors: number;
}

export interface Visit {
  id: string;
  start: string;
  end: string;
  seconds: number;
  pageviews: number;
  country: string | null;
  city: string | null;
  device: string;
  browser: string;
  os: string;
  referrer: string | null;
  utm: string | null;
  lang: string | null;
  events: { ts: string; name: string; label: string | null }[];
}

/** A bar in the visits-per-day chart (one day, or one week for long ranges). */
export interface Bucket {
  key: string;
  label: string;
  visits: number;
  pageviews: number;
}
