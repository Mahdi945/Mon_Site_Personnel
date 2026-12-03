import { Pipe, PipeTransform } from '@angular/core';

/**
 * Formats 'yyyy-mm' as a localized short month + year using the browser's Intl API,
 * so no Angular locale data has to be registered for each language.
 * Usage: {{ '2025-08' | monthYear: lang }}
 */
@Pipe({ name: 'monthYear' })
export class MonthYearPipe implements PipeTransform {
  transform(value: string | undefined, lang: string): string {
    if (!value) return '';
    const [year, month] = value.split('-').map(Number);
    const date = new Date(Date.UTC(year, (month || 1) - 1, 1));
    const locale = lang === 'ar' ? 'ar-TN' : lang;
    return new Intl.DateTimeFormat(locale, { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(date);
  }
}
