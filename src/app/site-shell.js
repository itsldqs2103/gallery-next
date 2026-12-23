"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { ChevronDown, Copyright } from "lucide-react";
import { parseLocale } from "@/lib/locale-cookie";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast, Toaster } from "@/components/ui/toast";
import moment from "moment";

const localeFlags = { en: "us", vi: "vn" };
const messages = {
  en: {
    errorTitle: "Something went wrong",
    language: "Language",
    localeNames: { en: "English", vi: "Vietnamese" },
    localeSaveFailed: "Could not save your language preference.",
    localeChanged: "Language changed.",
    dismissToast: "Dismiss notification",
    build: "Build",
    license: "MIT License",
  },
  vi: {
    errorTitle: "Đã xảy ra lỗi",
    language: "Ngôn ngữ",
    localeNames: { en: "Tiếng Anh", vi: "Tiếng Việt" },
    localeSaveFailed: "Không thể lưu tùy chọn ngôn ngữ.",
    localeChanged: "Đã đổi ngôn ngữ.",
    dismissToast: "Đóng thông báo",
    build: "Bản dựng",
    license: "Giấy phép MIT",
  },
};

const LocaleContext = createContext(null);

export function useSiteLocale() {
  const localeContext = useContext(LocaleContext);
  if (!localeContext) {
    throw new Error("useSiteLocale must be used within SiteShell.");
  }
  return localeContext;
}

export default function SiteShell({ children, initialLocale }) {
  const [locale, setLocale] = useState(initialLocale);
  const [localeMenuOpen, setLocaleMenuOpen] = useState(false);
  const [hasChangedLocale, setHasChangedLocale] = useState(false);
  const t = messages[locale];

  function preventSelectionAndDragging(event) {
    event.preventDefault();
  }

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  async function changeLocale(nextLocale) {
    if (nextLocale === locale) return;
    setHasChangedLocale(true);
    setLocale(nextLocale);

    try {
      const response = await fetch("/api/locale", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale: nextLocale }),
      });
      if (!response.ok) {
        toast.add({
          title: messages[nextLocale].errorTitle,
          description: messages[nextLocale].localeSaveFailed,
          type: "error",
        });
        return;
      }
      toast.add({
        title: messages[nextLocale].localeChanged,
        type: "success",
      });
    } catch {
      toast.add({
        title: messages[nextLocale].errorTitle,
        description: messages[nextLocale].localeSaveFailed,
        type: "error",
      });
    }
  }

  const buildVersion = process.env.NEXT_PUBLIC_BUILD_VERSION;

  return (
    <LocaleContext.Provider value={{ hasChangedLocale, locale }}>
      <Toaster closeLabel={t.dismissToast} />
      <div
        className="flex min-h-svh flex-col bg-background text-foreground"
        onDragStart={preventSelectionAndDragging}
        onSelectStart={preventSelectionAndDragging}
      >
        <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 pb-4 pt-5 sm:px-8 sm:pb-6 sm:pt-7">
          <div className="flex items-center gap-2.5">
            <span className="grid size-8 place-items-center rounded-full bg-primary text-primary-foreground">
              <span className="block size-2.5 rounded-full border-2 border-current" />
            </span>
            <span className="font-heading text-sm font-bold tracking-tight">
              GalleryNext
            </span>
          </div>
          <DropdownMenu onOpenChange={setLocaleMenuOpen} open={localeMenuOpen}>
            <DropdownMenuTrigger
              render={
                <Button
                  aria-label={`${t.language}: ${t.localeNames[locale]}`}
                  className="h-9 rounded-full border-border/70 bg-muted/35 px-3 text-xs font-medium text-foreground shadow-inner hover:bg-muted/60"
                  size="sm"
                  type="button"
                  variant="outline"
                >
                  <span
                    aria-hidden="true"
                    className={`fi fi-${localeFlags[locale]}`}
                  />
                  {t.localeNames[locale]}
                  <ChevronDown
                    aria-hidden="true"
                    className="size-3.5 text-muted-foreground"
                  />
                </Button>
              }
            />
            <DropdownMenuContent
              align="end"
              className="min-w-52"
              sideOffset={8}
            >
              <DropdownMenuGroup>
                <DropdownMenuLabel>{t.language}</DropdownMenuLabel>
                <DropdownMenuRadioGroup
                  onValueChange={(value) => {
                    const nextLocale = parseLocale(value);
                    if (!nextLocale || nextLocale === locale) return;
                    setLocaleMenuOpen(false);
                    void changeLocale(nextLocale);
                  }}
                  value={locale}
                >
                  <DropdownMenuRadioItem value="en">
                    <span aria-hidden="true" className="fi fi-us" />
                    {t.localeNames.en}
                  </DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="vi">
                    <span aria-hidden="true" className="fi fi-vn" />
                    {t.localeNames.vi}
                  </DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>
        <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-5 pb-8 sm:px-8">
          {children}
        </div>
        <footer className="mx-auto mt-auto flex w-full max-w-7xl flex-wrap items-center justify-center gap-x-2 gap-y-1 border-t border-border/50 px-5 py-5 text-center text-xs text-muted-foreground sm:px-8">
          <span className="flex items-center gap-1">
            <Copyright size={12} />
            {moment().year()}
          </span>
          <a
            className="font-medium text-foreground/80 underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            href="https://github.com/itsldqs2103"
            rel="noopener noreferrer"
            target="_blank"
          >
            @itsldqs2103
          </a>
          <span aria-hidden="true" className="mx-1 text-muted-foreground/50">
            ·
          </span>
          <a
            className="font-medium text-foreground/80 underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            href="https://nextjs.org"
            rel="noopener noreferrer"
            target="_blank"
          >
            Next.js
          </a>
          <span aria-hidden="true" className="mx-1 text-muted-foreground/50">
            ·
          </span>
          <a
            className="font-medium text-foreground/80 underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            href="https://github.com/features/copilot"
            rel="noopener noreferrer"
            target="_blank"
          >
            Copilot
          </a>
          <span aria-hidden="true" className="mx-1 text-muted-foreground/50">
            ·
          </span>
          <a
            className="font-medium text-foreground/80 underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            href="https://raw.githubusercontent.com/itsldqs2103/gallery-next/refs/heads/master/LICENSE"
            rel="noopener noreferrer"
            target="_blank"
          >
            {t.license}
          </a>
          {buildVersion ? (
            <>
              <span
                aria-hidden="true"
                className="mx-1 text-muted-foreground/50"
              >
                ·
              </span>
              <span>{t.build}</span>
              <span className="font-medium text-foreground/80">
                {buildVersion}
              </span>
            </>
          ) : null}
        </footer>
      </div>
    </LocaleContext.Provider>
  );
}
