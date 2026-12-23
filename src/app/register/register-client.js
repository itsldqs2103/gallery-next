"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { useSiteLocale } from "../site-shell";

const messages = {
  en: {
    documentTitle: "GalleryNext — Create account",
    errorTitle: "Something went wrong",
    registerHeading: "Create your GalleryNext account",
    registerDescription:
      "Register to upload images and manage the images you add.",
    usernameLabel: "Username",
    usernamePlaceholder: "Choose a username",
    passwordLabel: "Password",
    confirmPasswordLabel: "Confirm password",
    createAccount: "Create account",
    creatingAccount: "Creating account...",
    passwordMismatch: "Passwords do not match.",
    registerFailed: "Could not create your account. Please try again.",
    alreadyAccount: "Already have an account?",
    signIn: "Sign in",
  },
  vi: {
    documentTitle: "GalleryNext — Tạo tài khoản",
    errorTitle: "Đã xảy ra lỗi",
    registerHeading: "Tạo tài khoản GalleryNext",
    registerDescription:
      "Đăng ký để tải ảnh lên và quản lý những ảnh do bạn thêm.",
    usernameLabel: "Tên người dùng",
    usernamePlaceholder: "Chọn tên người dùng",
    passwordLabel: "Mật khẩu",
    confirmPasswordLabel: "Nhập lại mật khẩu",
    createAccount: "Tạo tài khoản",
    creatingAccount: "Đang tạo tài khoản...",
    passwordMismatch: "Mật khẩu nhập lại không khớp.",
    registerFailed: "Không thể tạo tài khoản. Vui lòng thử lại.",
    alreadyAccount: "Đã có tài khoản?",
    signIn: "Đăng nhập",
  },
};

export default function RegisterClient() {
  const router = useRouter();
  const { locale } = useSiteLocale();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [creatingAccount, setCreatingAccount] = useState(false);

  const registrationInProgress = useRef(false);

  const t = messages[locale];

  useEffect(() => {
    document.title = t.documentTitle;
  }, [t.documentTitle]);

  function showError(description) {
    toast.add({
      title: t.errorTitle,
      description,
      type: "error",
    });
  }

  async function register(event) {
    event.preventDefault();

    // Prevent multiple submissions immediately.
    if (registrationInProgress.current) return;

    const trimmedUsername = username.trim();

    // Validate form.
    if (
      !trimmedUsername ||
      trimmedUsername.length < 3 ||
      password.length < 8 ||
      confirmPassword !== password
    ) {
      if (confirmPassword !== password) {
        showError(t.passwordMismatch);
      }
      return;
    }

    // Lock submission before starting the request.
    registrationInProgress.current = true;
    setCreatingAccount(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: trimmedUsername,
          password,
          confirmPassword,
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        showError(data?.error || t.registerFailed);

        // Allow another attempt after failure.
        registrationInProgress.current = false;
        setCreatingAccount(false);
        return;
      }

      // Registration successful.
      // Keep the form disabled while navigating.
      router.replace("/");
      router.refresh();
    } catch {
      showError(t.registerFailed);

      // Allow another attempt after network failure.
      registrationInProgress.current = false;
      setCreatingAccount(false);
    }
  }

  const formInvalid =
    username.trim().length < 3 ||
    password.length < 8 ||
    confirmPassword !== password;

  return (
    <main className="flex flex-1 items-center justify-center py-8 text-foreground sm:py-12">
      <section aria-labelledby="register-heading" className="w-full max-w-4xl">
        <Card className="mx-auto grid overflow-hidden rounded-[1.75rem] border-white/10 bg-card/90 bg-[radial-gradient(circle_at_top_left,rgba(255,190,72,.18),transparent_42%),linear-gradient(145deg,rgba(255,255,255,.055),transparent_65%)] shadow-[0_30px_100px_-50px_rgba(0,0,0,0.95)] md:grid-cols-2">
          <CardHeader className="relative flex min-h-72 flex-col items-start gap-6 space-y-0 bg-transparent px-7 pb-8 pt-7 sm:px-9 sm:pb-10 sm:pt-9">
            <span
              aria-hidden="true"
              className="grid size-12 shrink-0 place-items-center rounded-2xl border border-primary/15 bg-primary/10 text-primary shadow-inner"
            >
              <ImagePlus className="size-5" strokeWidth={1.7} />
            </span>

            <div className="mt-auto min-w-0">
              <h1
                className="font-heading text-2xl font-semibold leading-tight tracking-tight sm:text-3xl"
                id="register-heading"
              >
                {t.registerHeading}
              </h1>

              <p className="mt-3 max-w-sm text-sm leading-6 text-muted-foreground">
                {t.registerDescription}
              </p>
            </div>
          </CardHeader>

          <CardContent className="flex items-center border-t border-white/8 px-6 py-7 sm:px-8 sm:py-9 md:border-l md:border-t-0">
            <form
              aria-busy={creatingAccount}
              aria-label={t.registerHeading}
              autoComplete="off"
              className="grid w-full gap-4"
              onSubmit={register}
            >
              {/* Username */}
              <div className="grid gap-1.5">
                <label
                  className="text-xs font-medium text-foreground/80"
                  htmlFor="register-username"
                >
                  {t.usernameLabel}
                </label>

                <Input
                  autoComplete="off"
                  className="h-12 rounded-full border-white/10 bg-black/20 px-4 text-sm focus-visible:border-primary/50 focus-visible:ring-primary/20"
                  disabled={creatingAccount}
                  id="register-username"
                  maxLength={64}
                  minLength={3}
                  onChange={(event) => setUsername(event.target.value)}
                  placeholder={t.usernamePlaceholder}
                  value={username}
                />
              </div>

              {/* Password */}
              <div className="grid gap-1.5">
                <label
                  className="text-xs font-medium text-foreground/80"
                  htmlFor="register-password"
                >
                  {t.passwordLabel}
                </label>

                <Input
                  autoComplete="new-password"
                  className="h-12 rounded-full border-white/10 bg-black/20 px-4 text-sm focus-visible:border-primary/50 focus-visible:ring-primary/20"
                  disabled={creatingAccount}
                  id="register-password"
                  minLength={8}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder={t.passwordLabel}
                  type="password"
                  value={password}
                />
              </div>

              {/* Confirm Password */}
              <div className="grid gap-1.5">
                <label
                  className="text-xs font-medium text-foreground/80"
                  htmlFor="register-confirm-password"
                >
                  {t.confirmPasswordLabel}
                </label>

                <Input
                  autoComplete="new-password"
                  className="h-12 rounded-full border-white/10 bg-black/20 px-4 text-sm focus-visible:border-primary/50 focus-visible:ring-primary/20"
                  disabled={creatingAccount}
                  id="register-confirm-password"
                  minLength={8}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder={t.confirmPasswordLabel}
                  type="password"
                  value={confirmPassword}
                />
              </div>

              {/* Submit Button */}
              <Button
                aria-busy={creatingAccount}
                className="w-full"
                disabled={creatingAccount || formInvalid}
                size="lg"
                type="submit"
              >
                {creatingAccount ? (
                  <>
                    <LoaderCircle
                      aria-hidden="true"
                      className="size-4 animate-spin"
                    />
                    {t.creatingAccount}
                  </>
                ) : (
                  t.createAccount
                )}
              </Button>

              {/* Login Link */}
              <p className="text-center text-xs text-muted-foreground">
                {t.alreadyAccount}{" "}
                <a
                  aria-disabled={creatingAccount}
                  className={`font-medium text-primary underline-offset-4 hover:underline ${
                    creatingAccount ? "pointer-events-none opacity-50" : ""
                  }`}
                  href="/login"
                  tabIndex={creatingAccount ? -1 : undefined}
                >
                  {t.signIn}
                </a>
              </p>
            </form>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
