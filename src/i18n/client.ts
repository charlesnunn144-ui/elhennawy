"use client";

import { createContext, useContext } from "react";
import type { Locale } from "./config";

export const LocaleContext = createContext<Locale>("ar");

export function useLocale() {
  return useContext(LocaleContext);
}
