import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';

import { AppModule } from './app/app.module';

/** Path of the private visitor dashboard. Not linked anywhere on the site. */
const STATS_PATH = '/mahdenstats';

// The dashboard is its own small module in a separate chunk, so the portfolio
// does not get bigger and regular visitors never download it.
const module =
  location.pathname.replace(/\/+$/, '') === STATS_PATH
    ? import('./app/stats/stats.module').then((m) => m.StatsModule)
    : Promise.resolve(AppModule);

module
  .then((m) => platformBrowserDynamic().bootstrapModule(m, { ngZoneEventCoalescing: true }))
  .catch((err) => console.error(err));
