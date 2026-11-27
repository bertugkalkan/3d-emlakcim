import { useCallback, useEffect, useState } from 'react';
import type { AreaUnit, CurrencyCode } from '../domain/formatting/unitCurrency';
import type { LocaleCode } from '../domain/schema/manifest.schema';

const STORAGE_KEY = 'vespera.preferences.v1';

export interface UserPreferences {
  readonly locale: LocaleCode;
  readonly currency: CurrencyCode;
  readonly areaUnit: AreaUnit;
}

const DEFAULT_PREFERENCES: UserPreferences = {
  locale: 'tr',
  currency: 'TRY',
  areaUnit: 'sqm',
};

function readStoredPreferences(): UserPreferences {
  if (typeof window === 'undefined') {
    return DEFAULT_PREFERENCES;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    return {
      locale: parsed.locale === 'en' ? 'en' : 'tr',
      currency:
        parsed.currency === 'USD' || parsed.currency === 'EUR' ? parsed.currency : 'TRY',
      areaUnit: parsed.areaUnit === 'sqft' ? 'sqft' : 'sqm',
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export interface PreferencesApi extends UserPreferences {
  readonly setLocale: (locale: LocaleCode) => void;
  readonly setCurrency: (currency: CurrencyCode) => void;
  readonly setAreaUnit: (areaUnit: AreaUnit) => void;
}

export function usePreferences(): PreferencesApi {
  const [prefs, setPrefs] = useState<UserPreferences>(readStoredPreferences);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = prefs.locale;
    }
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
      } catch {
        // Storage quota / privacy mode is non-fatal
      }
    }
  }, [prefs]);

  const setLocale = useCallback((locale: LocaleCode) => {
    setPrefs((prev) => (prev.locale === locale ? prev : { ...prev, locale }));
  }, []);

  const setCurrency = useCallback((currency: CurrencyCode) => {
    setPrefs((prev) => (prev.currency === currency ? prev : { ...prev, currency }));
  }, []);

  const setAreaUnit = useCallback((areaUnit: AreaUnit) => {
    setPrefs((prev) => (prev.areaUnit === areaUnit ? prev : { ...prev, areaUnit }));
  }, []);

  return {
    ...prefs,
    setLocale,
    setCurrency,
    setAreaUnit,
  };
}
