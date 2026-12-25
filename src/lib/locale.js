const supportedLocales = new Set(["en", "vi"]);
export const localeCookieName = "stillroom-locale";

export function parseLocale(value) {
  return typeof value === "string" && supportedLocales.has(value)
    ? value
    : null;
}
