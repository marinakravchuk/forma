import { IntlMessageFormat } from 'intl-messageformat';

export function formatMessage(template: string, values: Record<string, string | number>, locale: string): string {
  const result = new IntlMessageFormat(template, locale).format(values);
  if (typeof result !== 'string') throw new Error('Expected a plain-text message.');
  return result;
}

export function formatMoney(cents: number, options: { locale: string; currency: string }): string {
  return new Intl.NumberFormat(options.locale, {
    style: 'currency',
    currency: options.currency,
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}
