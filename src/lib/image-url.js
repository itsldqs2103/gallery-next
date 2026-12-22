export function parseImageUrl(value) {
  if (typeof value !== "string") return null;

  const normalizedUrl = value.trim();
  if (!normalizedUrl || normalizedUrl.length > 2048) return null;

  try {
    const url = new URL(normalizedUrl);
    if (
      (url.protocol !== "http:" && url.protocol !== "https:") ||
      !url.hostname
    ) {
      return null;
    }
    return url;
  } catch {
    return null;
  }
}
