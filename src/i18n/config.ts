import ar from "./ar.json";
import en from "./en.json";

export type Locale = "ar" | "en";

export const translations: Record<Locale, Record<string, any>> = { ar, en };

export function getTranslation(locale: Locale, key: string): string {
  const keys = key.split(".");
  let value: any = translations[locale];
  
  for (const k of keys) {
    if (value && typeof value === "object" && k in value) {
      value = value[k];
    } else {
      return key;
    }
  }
  
  return typeof value === "string" ? value : key;
}

export function t(locale: Locale, key: string, params?: Record<string, string>): string {
  let text = getTranslation(locale, key);
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      text = text.replace(`{{${k}}}`, v);
    }
  }
  return text;
}
