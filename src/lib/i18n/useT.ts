
"use client";

import { en } from "./en";
import { ar } from "./ar";
import { useLocale } from "./LocaleProvider";

export function useT() {
  const { lang } = useLocale();

  const dict = lang === "ar" ? ar : en;

  return (key: string) => dict[key] ?? en[key] ?? key;
}
