import type { FxSnapshot, LocaleCode } from '../schema/manifest.schema';

export type CurrencyCode = 'TRY' | 'USD' | 'EUR';
export type AreaUnit = 'sqm' | 'sqft';

export const SQM_TO_SQFT = 10.7639;

const INTL_LOCALE_MAP: Record<LocaleCode, string> = {
  tr: 'tr-TR',
  en: 'en-US',
};

export function convertArea(areaSqm: number, unit: AreaUnit): number {
  if (!Number.isFinite(areaSqm) || areaSqm < 0) {
    return 0;
  }
  return unit === 'sqm' ? areaSqm : areaSqm * SQM_TO_SQFT;
}

export function formatArea(areaSqm: number, unit: AreaUnit, locale: LocaleCode): string {
  const converted = convertArea(areaSqm, unit);
  const formatter = new Intl.NumberFormat(INTL_LOCALE_MAP[locale], {
    maximumFractionDigits: unit === 'sqm' ? 1 : 0,
    minimumFractionDigits: 0,
  });
  const suffix = unit === 'sqm' ? 'm²' : 'sq ft';
  return `${formatter.format(converted)} ${suffix}`;
}

export function convertCurrency(
  priceTry: number,
  currency: CurrencyCode,
  fxSnapshot: FxSnapshot,
): number {
  if (!Number.isFinite(priceTry) || priceTry < 0) {
    return 0;
  }
  const rate = fxSnapshot.rates[currency];
  return priceTry * rate;
}

export function formatCurrency(
  priceTry: number,
  currency: CurrencyCode,
  fxSnapshot: FxSnapshot,
  locale: LocaleCode,
): string {
  const converted = convertCurrency(priceTry, currency, fxSnapshot);
  const formatter = new Intl.NumberFormat(INTL_LOCALE_MAP[locale], {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  });
  return formatter.format(Math.round(converted));
}
