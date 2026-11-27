import { describe, expect, it } from 'vitest';
import {
  SQM_TO_SQFT,
  convertArea,
  convertCurrency,
  formatArea,
  formatCurrency,
} from '@/domain/formatting/unitCurrency';
import type { FxSnapshot } from '@/domain/schema/manifest.schema';

const FX_SNAPSHOT: FxSnapshot = {
  baseCurrency: 'TRY',
  rates: {
    TRY: 1,
    USD: 0.0285,
    EUR: 0.0265,
  },
  asOfIso: '2026-11-22T12:00:00Z',
  isIndicative: true,
};

describe('unitCurrency', () => {
  it('converts square meters to square feet accurately using 10.7639 factor', () => {
    expect(convertArea(100, 'sqm')).toBe(100);
    expect(convertArea(100, 'sqft')).toBeCloseTo(100 * SQM_TO_SQFT, 4);
    expect(convertArea(1, 'sqft')).toBeCloseTo(10.7639, 4);
  });

  it('handles negative or non-finite area inputs safely', () => {
    expect(convertArea(-15, 'sqft')).toBe(0);
    expect(convertArea(Number.NaN, 'sqm')).toBe(0);
  });

  it('formats areas with locale-specific separators and units', () => {
    expect(formatArea(168.5, 'sqm', 'tr')).toBe('168,5 m²');
    expect(formatArea(168.5, 'sqm', 'en')).toBe('168.5 m²');
    expect(formatArea(100, 'sqft', 'en')).toBe('1,076 sq ft');
  });

  it('converts TRY base prices into TRY, USD, and EUR using fxSnapshot', () => {
    expect(convertCurrency(100_000_000, 'TRY', FX_SNAPSHOT)).toBe(100_000_000);
    expect(convertCurrency(100_000_000, 'USD', FX_SNAPSHOT)).toBeCloseTo(2_850_000, 2);
    expect(convertCurrency(100_000_000, 'EUR', FX_SNAPSHOT)).toBeCloseTo(2_650_000, 2);
  });

  it('handles negative or non-finite currency amounts safely', () => {
    expect(convertCurrency(-500, 'USD', FX_SNAPSHOT)).toBe(0);
    expect(convertCurrency(Number.POSITIVE_INFINITY, 'EUR', FX_SNAPSHOT)).toBe(0);
  });

  it('formats TRY, USD, and EUR with Intl.NumberFormat for TR and EN locales', () => {
    const trTry = formatCurrency(44_500_000, 'TRY', FX_SNAPSHOT, 'tr');
    const enUsd = formatCurrency(100_000_000, 'USD', FX_SNAPSHOT, 'en');
    const enEur = formatCurrency(100_000_000, 'EUR', FX_SNAPSHOT, 'en');

    expect(trTry).toContain('44.500.000');
    expect(enUsd).toContain('$2,850,000');
    expect(enEur).toContain('€2,650,000');
  });
});
