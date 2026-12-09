import { en } from "./en";

export type SupportedLocale = "en";

const dictionaries = {
  en,
};

export function getDictionary(locale: SupportedLocale = "en") {
  return dictionaries[locale] ?? dictionaries.en;
}
