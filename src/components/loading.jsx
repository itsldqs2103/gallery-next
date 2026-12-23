"use client";

import { useSiteLocale } from "../app/site-shell";

export default function Loading() {
  const { locale } = useSiteLocale();

  return <div>{locale === "vi" ? "Đang tải..." : "Loading..."}</div>;
}
