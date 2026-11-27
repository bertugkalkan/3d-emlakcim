import type { LocaleCode, LocalizedText } from '../schema/manifest.schema';

export function resolveText(text: LocalizedText, locale: LocaleCode): string {
  return text[locale];
}

export function interpolate(
  template: string,
  variables: Record<string, string | number>,
): string {
  return template.replace(/\{(\w+)\}/g, (_match, key: string) => {
    const value = variables[key];
    return value !== undefined ? String(value) : `{${key}}`;
  });
}
