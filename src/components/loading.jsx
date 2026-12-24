"use client";

import { useSiteLocale } from "../app/site-shell";
import { Spinner } from "./ui/spinner";

export default function Loading() {
  const { locale } = useSiteLocale();

  return (
    <div
      className="flex items-center justify-center gap-1.5 text-sm text-foreground/50"
      role="status"
    >
      <Spinner />
      {locale === "vi" ? "Đang tải" : "Loading"}
    </div>
  );
}
