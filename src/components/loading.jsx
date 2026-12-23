"use client";

import { useSiteLocale } from "../app/site-shell";

export default function Loading() {
  const { locale } = useSiteLocale();

  return (
    <p className="text-sm text-muted-foreground" role="status">
      {locale === "vi" ? "Đang tải..." : "Loading..."}
    </p>
  );
}
