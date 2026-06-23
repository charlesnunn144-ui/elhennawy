"use client";

import { LocaleContext } from "@/i18n/client";
import type { Locale } from "@/i18n/config";

export function LocaleProvider({
  children,
  locale,
}: {
  children: React.ReactNode;
  locale: string;
}) {
  return (
    <LocaleContext.Provider value={locale as Locale}>
      {children}
    </LocaleContext.Provider>
  );
}
