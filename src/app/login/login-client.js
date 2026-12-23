"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { useSiteLocale } from "../site-shell";
import { Checkbox } from "@/components/ui/checkbox";

const messages = {
  en: {
    documentTitle: "GalleryNext — Sign in",
    errorTitle: "Something went wrong",
    loginHeading: "Sign in to manage images",
    loginDescription: "Sign in to upload images and delete images you added.",
    usernameLabel: "Username",
    usernamePlaceholder: "Enter your username",
    passwordLabel: "Password",
    signIn: "Sign in",
    signingIn: "Signing in...",
    invalidCredentials: "Invalid username or password.",
    loginFailed: "Could not sign in. Please try again.",
    createAccount: "Create an account",
    noAccount: "New to GalleryNext?",
    showPassword: "Show password",
    rememberLogin: "Remember me",
  },
  vi: {
    documentTitle: "GalleryNext — Đăng nhập",
    errorTitle: "Đã xảy ra lỗi",
    loginHeading: "Đăng nhập để quản lý hình ảnh",
    loginDescription: "Đăng nhập để tải ảnh lên và xóa ảnh do bạn thêm.",
    usernameLabel: "Tên người dùng",
    usernamePlaceholder: "Nhập tên người dùng",
    passwordLabel: "Mật khẩu",
    signIn: "Đăng nhập",
    signingIn: "Đang đăng nhập...",
    invalidCredentials: "Tên người dùng hoặc mật khẩu không đúng.",
    loginFailed: "Không thể đăng nhập. Vui lòng thử lại.",
    createAccount: "Tạo tài khoản",
    noAccount: "Bạn mới dùng GalleryNext?",
    showPassword: "Hiển thị mật khẩu",
    rememberLogin: "Ghi nhớ đăng nhập",
  },
};

function showErrorToast(locale, message) {
  toast.add({
    title: messages[locale].errorTitle,
    description: messages[locale][message],
    type: "error",
  });
}

export default function LoginClient() {
  const router = useRouter();
  const { locale } = useSiteLocale();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [signingIn, setSigningIn] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberLogin, setRememberLogin] = useState(false);

  const t = messages[locale];

  useEffect(() => {
    document.title = t.documentTitle;
  }, [locale, t.documentTitle]);

  async function signIn(event) {
    event.preventDefault();

    if (!username.trim() || !password || signingIn) return;

    setSigningIn(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username.trim(),
          password,
          rememberLogin,
        }),
      });

      if (response.status === 401) {
        showErrorToast(locale, "invalidCredentials");
        setPassword("");
        setSigningIn(false);
        return;
      }

      if (!response.ok) {
        throw new Error("loginFailed");
      }

      setUsername("");
      setPassword("");

      router.replace("/");
    } catch {
      showErrorToast(locale, "loginFailed");
      setPassword("");
      setSigningIn(false);
    }
  }

  return (
    <main className="flex flex-1 items-center justify-center py-8 text-foreground sm:py-12">
      <section aria-labelledby="login-heading" className="w-full max-w-4xl">
        <Card className="mx-auto grid overflow-hidden rounded-[1.75rem] border-white/10 bg-card shadow-[0_30px_100px_-50px_rgba(0,0,0,0.95)] md:grid-cols-2">
          <CardHeader className="relative flex flex-col items-start gap-6 space-y-0 bg-transparent px-7 pb-8 pt-7 sm:px-9 sm:pb-10 sm:pt-9">
            <div className="mt-auto min-w-0">
              <h1
                className="font-heading text-2xl font-semibold leading-tight tracking-tight sm:text-3xl"
                id="login-heading"
              >
                {t.loginHeading}
              </h1>
              <p className="mt-3 max-w-sm text-sm leading-6 text-muted-foreground">
                {t.loginDescription}
              </p>
            </div>
          </CardHeader>

          <CardContent className="flex items-center border-t border-white/8 px-6 py-7 sm:px-8 sm:py-9 md:border-l md:border-t-0">
            <form
              aria-busy={signingIn}
              aria-label={t.loginHeading}
              autoComplete="off"
              className="grid w-full gap-4"
              onSubmit={signIn}
            >
              <div className="grid gap-1.5">
                <label
                  className="text-xs font-medium text-foreground/80"
                  htmlFor="login-username"
                >
                  {t.usernameLabel}
                </label>

                <Input
                  autoFocus
                  autoComplete="username"
                  disabled={signingIn}
                  id="login-username"
                  onChange={(event) => setUsername(event.target.value)}
                  placeholder={t.usernamePlaceholder}
                  value={username}
                />
              </div>

              <div className="grid gap-1.5">
                <label
                  className="text-xs font-medium text-foreground/80"
                  htmlFor="login-password"
                >
                  {t.passwordLabel}
                </label>

                <Input
                  autoComplete="current-password"
                  disabled={signingIn}
                  id="login-password"
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder={t.passwordLabel}
                  type={showPassword ? "text" : "password"}
                  value={password}
                />

                <div className="mt-1 flex items-center gap-2">
                  <Checkbox
                    id="show-password"
                    checked={showPassword}
                    onCheckedChange={(checked) =>
                      setShowPassword(checked === true)
                    }
                    disabled={signingIn}
                  />

                  <label
                    htmlFor="show-password"
                    className="cursor-pointer text-xs text-muted-foreground"
                  >
                    {t.showPassword}
                  </label>
                </div>

                <div className="mt-1 flex items-center gap-2">
                  <Checkbox
                    id="remember-login"
                    checked={rememberLogin}
                    onCheckedChange={(checked) =>
                      setRememberLogin(checked === true)
                    }
                    disabled={signingIn}
                  />

                  <label
                    htmlFor="remember-login"
                    className="cursor-pointer text-xs text-muted-foreground"
                  >
                    {t.rememberLogin}
                  </label>
                </div>
              </div>

              <Button
                className="w-full"
                disabled={signingIn || !username.trim() || !password}
                size="lg"
                type="submit"
              >
                {signingIn ? (
                  <LoaderCircle
                    aria-hidden="true"
                    className="size-4 animate-spin"
                  />
                ) : null}

                {signingIn ? t.signingIn : t.signIn}
              </Button>

              <p className="text-center text-xs text-muted-foreground">
                {t.noAccount}{" "}
                <a
                  aria-disabled={signingIn}
                  className={`font-medium text-primary underline-offset-4 hover:underline ${
                    signingIn ? "pointer-events-none opacity-50" : ""
                  }`}
                  href="/register"
                  tabIndex={signingIn ? -1 : 0}
                >
                  {t.createAccount}
                </a>
              </p>
            </form>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
