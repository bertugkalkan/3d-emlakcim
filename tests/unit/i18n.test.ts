import { describe, expect, it } from 'vitest';
import {
  DICTIONARIES,
  enDictionary,
  getStatusLabel,
  getStyleLabel,
  t,
  trDictionary,
} from '@/domain/i18n/dictionary';
import { interpolate, resolveText } from '@/domain/i18n/resolveText';

describe('i18n dictionary and localization', () => {
  it('maintains 100% key parity between TR and EN dictionaries', () => {
    const trKeys = Object.keys(trDictionary).sort();
    const enKeys = Object.keys(enDictionary).sort();
    expect(trKeys).toEqual(enKeys);
  });

  it('contains no empty strings in either TR or EN dictionary', () => {
    for (const [locale, dict] of Object.entries(DICTIONARIES)) {
      for (const [key, value] of Object.entries(dict)) {
        expect(value.trim().length, `${locale}.${key} must be non-empty`).toBeGreaterThan(0);
      }
    }
  });

  it('enforces Zero AI-Vibe terminology across all copy', () => {
    const forbidden = [/ai\s+powered/i, /yapay\s+zeka/i, /✨/];
    for (const dict of Object.values(DICTIONARIES)) {
      for (const value of Object.values(dict)) {
        for (const pattern of forbidden) {
          expect(pattern.test(value)).toBe(false);
        }
      }
    }
    expect(t('tr', 'interiorConceptLabel')).toBe('İç Mekan Konsepti');
    expect(t('en', 'interiorConceptLabel')).toBe('Interior Concept');
  });

  it('resolves LocalizedText and interpolates template placeholders cleanly', () => {
    expect(resolveText({ tr: 'Boğaz Salonu', en: 'Bosphorus Living' }, 'tr')).toBe('Boğaz Salonu');
    expect(resolveText({ tr: 'Boğaz Salonu', en: 'Bosphorus Living' }, 'en')).toBe(
      'Bosphorus Living',
    );
    expect(
      interpolate(t('tr', 'ariaSelectUnit'), {
        code: '1201',
        typology: '1+1',
        status: getStatusLabel('available', 'tr'),
      }),
    ).toBe('1201 numaralı 1+1 daireyi seç (Satılık)');
  });

  it('translates all 3 room styles and 3 unit statuses', () => {
    expect(getStyleLabel('modern-luxury', 'tr')).toBe('Modern Lüks');
    expect(getStyleLabel('minimalist', 'en')).toBe('Minimalist');
    expect(getStyleLabel('japandi', 'tr')).toBe('Japandi');
    expect(getStatusLabel('reserved', 'tr')).toBe('Rezerve');
    expect(getStatusLabel('sold', 'en')).toBe('Sold');
  });
});
