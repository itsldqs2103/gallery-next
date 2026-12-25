"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useInView } from "react-intersection-observer";
import { useSiteLocale } from "./frame";
import {
  ChevronDown,
  Images,
  KeyRound,
  LoaderCircle,
  LogOut,
  Plus,
  Trash2,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
} from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "@/components/ui/toast";
import { Spinner } from "@/components/ui/spinner";
import { upload } from "@vercel/blob/client";

const MAX_IMAGE_SIZE = 1 * 1024 * 1024;

const GalleryLightbox = dynamic(() => import("./lightbox"), {
  ssr: false,
});

async function fetchGalleryImages() {
  const response = await fetch("/api/images", { cache: "no-store" });
  if (!response.ok) throw new Error("loadFailed");

  const body = await response.json();
  if (!Array.isArray(body.images)) throw new Error("loadFailed");
  return body.images;
}

function haveSameImages(currentImages, nextImages) {
  return (
    currentImages.length === nextImages.length &&
    currentImages.every(
      (image, index) =>
        image.image_id === nextImages[index].image_id &&
        image.image_url === nextImages[index].image_url &&
        image.can_delete === nextImages[index].can_delete,
    )
  );
}

const messages = {
  en: {
    documentTitle: "GalleryNext — Image gallery",
    uploadHeading: "Add an image",
    uploadDescription:
      "Select an image file from your device. It will be uploaded to secure cloud storage. Maximum file size: 1 MB.",
    signOut: "Sign out",
    changeUsername: "Change username",
    changePassword: "Change password",
    newUsername: "New username",
    currentPassword: "Current password",
    newPassword: "New password",
    confirmPassword: "Confirm new password",
    saveUsername: "Save username",
    savePassword: "Save password",
    usernameChanged: "Username changed.",
    passwordChanged: "Password changed.",
    passwordsMismatch: "Passwords do not match.",
    accountUpdateFailed: "Could not update your account.",
    usernameDialogDescription:
      "Enter a new username and confirm with your current password.",
    passwordDialogDescription:
      "Enter your current password and choose a new password.",
    signedInAs: (username) => `Signed in as ${username}`,
    logoutFailed: "Could not sign out. Please try again.",
    logoutSuccess: "Signed out successfully.",
    authChecking: "Checking sign-in",

    imageUrlLabel: "Image file",
    imageUrlPlaceholder: "Choose an image file",
    uploadFormLabel: "Add an image from your device",
    enterUrl: "Please select an image file.",
    urlTooLong: "Image file must be 1 MB or smaller.",
    invalidUrl: "Please select a valid image file.",
    httpOnly: "Only JPEG, PNG, WEBP, GIF, and AVIF images are supported.",
    imageLoadFailed:
      "Image upload failed. Please check your file and try again.",

    loadFailed: "Could not load your images.",
    addFailed: "Could not add this image.",
    deleteFailed: "Could not delete this image.",
    imageNotFound: "This image could not be found.",
    deleteDialogTitle: "Delete this image?",
    deleteDialogDescription:
      "This action cannot be undone. The image will be removed from your gallery.",
    cancelDelete: "Cancel",
    confirmDelete: "Delete",
    errorTitle: "Something went wrong",
    imageAdded: "Image uploaded successfully.",
    imageDeleted: "Image deleted",
    galleryHeading: "Saved images",
    loadingImages: "Loading saved images...",
    emptyImages: "Your image grid is empty.",
    checkingImage: "Uploading image...",
    savingImage: "Uploading...",
    addImage: "Upload image",

    deleteImage: (index) => `Delete image ${index}`,
    viewImage: (index) => `View image ${index}`,
    imageAlt: (index) => `Saved gallery image ${index}`,

    lightboxLabels: {
      Previous: "Previous image",
      Next: "Next image",
      Close: "Close image viewer",
      Slide: "Slide",
      Carousel: "Image carousel",
      Lightbox: "Image viewer",
      "Photo gallery": "Image gallery",
      "{index} of {total}": "{index} of {total}",
    },
  },

  vi: {
    documentTitle: "GalleryNext — Thư viện ảnh",
    uploadHeading: "Thêm hình ảnh",
    uploadDescription:
      "Chọn tệp hình ảnh từ thiết bị của bạn để tải lên bộ nhớ đám mây. Dung lượng tối đa: 1 MB.",
    signOut: "Đăng xuất",
    changeUsername: "Đổi tên người dùng",
    changePassword: "Đổi mật khẩu",
    newUsername: "Tên người dùng mới",
    currentPassword: "Mật khẩu hiện tại",
    newPassword: "Mật khẩu mới",
    confirmPassword: "Nhập lại mật khẩu mới",
    saveUsername: "Lưu tên người dùng",
    savePassword: "Lưu mật khẩu",
    usernameChanged: "Đã đổi tên người dùng.",
    passwordChanged: "Đã đổi mật khẩu.",
    passwordsMismatch: "Mật khẩu nhập lại không khớp.",
    accountUpdateFailed: "Không thể cập nhật tài khoản.",
    usernameDialogDescription:
      "Nhập tên người dùng mới và xác nhận bằng mật khẩu hiện tại.",
    passwordDialogDescription: "Nhập mật khẩu hiện tại và chọn mật khẩu mới.",
    signedInAs: (username) => `Đã đăng nhập với tên ${username}`,
    logoutFailed: "Không thể đăng xuất. Vui lòng thử lại.",
    logoutSuccess: "Đăng xuất thành công.",
    authChecking: "Đang kiểm tra đăng nhập",

    imageUrlLabel: "Tệp hình ảnh",
    imageUrlPlaceholder: "Chọn tệp hình ảnh",
    uploadFormLabel: "Thêm hình ảnh từ thiết bị",
    enterUrl: "Vui lòng chọn một tệp hình ảnh.",
    urlTooLong: "Dung lượng hình ảnh không được vượt quá 1 MB.",
    invalidUrl: "Vui lòng chọn một tệp hình ảnh hợp lệ.",
    httpOnly: "Chỉ hỗ trợ hình ảnh JPEG, PNG, WEBP, GIF và AVIF.",
    imageLoadFailed: "Tải hình ảnh thất bại. Vui lòng kiểm tra tệp và thử lại.",

    loadFailed: "Không thể tải hình ảnh.",
    addFailed: "Không thể thêm hình ảnh này.",
    deleteFailed: "Không thể xóa hình ảnh này.",
    imageNotFound: "Không tìm thấy hình ảnh này.",
    deleteDialogTitle: "Xóa hình ảnh này?",
    deleteDialogDescription:
      "Bạn không thể hoàn tác thao tác này. Hình ảnh sẽ bị xóa khỏi thư viện.",
    cancelDelete: "Hủy",
    confirmDelete: "Xóa",
    errorTitle: "Đã xảy ra lỗi",
    imageAdded: "Đã tải hình ảnh lên thành công.",
    imageDeleted: "Đã xóa hình ảnh",
    galleryHeading: "Hình ảnh đã lưu",
    loadingImages: "Đang tải hình ảnh...",
    emptyImages: "Thư viện hình ảnh đang trống.",
    checkingImage: "Đang tải hình ảnh lên...",
    savingImage: "Đang tải lên...",
    addImage: "Tải hình ảnh lên",

    deleteImage: (index) => `Xóa hình ảnh ${index}`,
    viewImage: (index) => `Xem hình ảnh ${index}`,
    imageAlt: (index) => `Hình ảnh đã lưu ${index}`,

    lightboxLabels: {
      Previous: "Hình ảnh trước",
      Next: "Hình ảnh tiếp theo",
      Close: "Đóng trình xem hình ảnh",
      Slide: "Trang chiếu",
      Carousel: "Băng chuyền hình ảnh",
      Lightbox: "Trình xem hình ảnh",
      "Photo gallery": "Thư viện ảnh",
      "{index} of {total}": "{index} trên {total}",
    },
  },
};

function showErrorToast(locale, messageKey) {
  const t = messages[locale];
  toast.add({
    title: t.errorTitle,
    description: t[messageKey],
    type: "error",
  });
}

function showSuccessToast(locale, messageKey) {
  toast.add({
    title: messages[locale][messageKey],
    type: "success",
  });
}

function SignedInLabel({ label, username }) {
  if (!username) {
    return label;
  }

  const usernameIndex = label.indexOf(username);
  if (usernameIndex === -1) {
    return label;
  }

  return (
    <>
      {label.slice(0, usernameIndex)}
      <strong className="text-foreground/80 font-medium">{username}</strong>
      {label.slice(usernameIndex + username.length)}
    </>
  );
}

function LocaleText({
  animateLocale,
  children,
  delay = 0,
  locale,
  reduceMotion,
}) {
  return (
    <motion.span
      animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
      className="inline-block max-w-full"
      initial={
        animateLocale && !reduceMotion
          ? { opacity: 0, y: 8, scale: 0.98, filter: "blur(5px)" }
          : false
      }
      key={locale}
      transition={{
        delay: reduceMotion ? 0 : delay,
        duration: reduceMotion ? 0 : 0.3,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </motion.span>
  );
}

function LazyGalleryImage({ alt, onLoad, onError, reduceMotion, src }) {
  const { ref, inView } = useInView({
    fallbackInView: true,
    rootMargin: "250px",
    triggerOnce: true,
  });

  return (
    <div className="h-full w-full" ref={ref}>
      {inView ? (
        <motion.img
          alt={alt}
          aria-label={alt}
          className="block h-full w-full object-cover"
          decoding="async"
          onLoad={onLoad}
          onError={onError}
          src={src}
          transition={{ duration: 0.35, ease: "easeOut" }}
          whileHover={reduceMotion ? undefined : { scale: 1.04 }}
        />
      ) : null}
    </div>
  );
}

export default function GalleryClient() {
  const router = useRouter();
  const { hasChangedLocale, locale } = useSiteLocale();
  const [images, setImages] = useState([]);
  const [loadedImageIds, setLoadedImageIds] = useState(() => new Set());
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [selectedFile, setSelectedFile] = useState(null);
  const fileInputRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(-1);
  const [deletingId, setDeletingId] = useState(null);
  const [deleteDialogImageId, setDeleteDialogImageId] = useState(null);
  const [usernameDialogOpen, setUsernameDialogOpen] = useState(false);
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [newUsername, setNewUsername] = useState("");
  const [accountPassword, setAccountPassword] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [updatingAccount, setUpdatingAccount] = useState(false);
  const isGalleryBusy = isSubmitting || deletingId !== null;
  const isMutationBusy = isGalleryBusy || updatingAccount;
  const galleryRefreshFailedRef = useRef(false);
  const reduceMotion = useReducedMotion();
  const t = messages[locale];
  const slides = useMemo(
    () =>
      images.map((image, index) => ({
        src: image.image_url,
        alt: t.imageAlt(index + 1),
      })),
    [images, t],
  );

  useEffect(() => {
    document.title = t.documentTitle;
  }, [t.documentTitle]);

  useEffect(() => {
    let active = true;

    async function initializeGallery() {
      try {
        const sessionResponse = await fetch("/api/auth/session");
        if (!sessionResponse.ok) throw new Error("sessionFailed");
        const sessionBody = await sessionResponse.json();
        if (sessionBody.user) {
          const galleryImages = await fetchGalleryImages();
          if (active) {
            setUser(sessionBody.user);
            setImages(galleryImages);
          }
        } else if (active) {
          setImages([]);
          router.replace("/login");
        }
      } catch {
        if (active) showErrorToast(locale, "loadFailed");
      } finally {
        if (active) {
          setAuthLoading(false);
          setLoading(false);
        }
      }
    }

    initializeGallery();
    return () => {
      active = false;
    };
  }, [locale, router]);

  useEffect(() => {
    if (!user) {
      galleryRefreshFailedRef.current = false;
      return;
    }

    let active = true;
    let requestInFlight = false;

    async function refreshGallery() {
      if (document.visibilityState !== "visible" || requestInFlight) return;
      requestInFlight = true;

      try {
        const latestImages = await fetchGalleryImages();
        if (active) {
          setImages((currentImages) =>
            haveSameImages(currentImages, latestImages)
              ? currentImages
              : latestImages,
          );
          galleryRefreshFailedRef.current = false;
        }
      } catch {
        if (active && !galleryRefreshFailedRef.current) {
          showErrorToast(locale, "loadFailed");
          galleryRefreshFailedRef.current = true;
        }
      } finally {
        requestInFlight = false;
      }
    }

    const intervalId = window.setInterval(() => {
      void refreshGallery();
    }, 5000);
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") void refreshGallery();
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      active = false;
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [locale, user]);

  async function signOut() {
    try {
      const response = await fetch("/api/auth/session", { method: "POST" });
      if (!response.ok) throw new Error("logoutFailed");
      setUser(null);
      setImages([]);
      setSelectedFile(null);
      setDeleteDialogImageId(null);
      setLightboxIndex(-1);
      setUsernameDialogOpen(false);
      setPasswordDialogOpen(false);
      showSuccessToast(locale, "logoutSuccess");
      router.replace("/login");
    } catch {
      showErrorToast(locale, "logoutFailed");
    }
  }

  function openUsernameDialog() {
    setNewUsername(user?.username ?? "");
    setAccountPassword("");
    setUsernameDialogOpen(true);
  }

  function openPasswordDialog() {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPasswordDialogOpen(true);
  }

  async function changeUsername(event) {
    event.preventDefault();
    if (isMutationBusy) return;
    setUpdatingAccount(true);
    try {
      const response = await fetch("/api/auth/username", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: newUsername,
          password: accountPassword,
        }),
      });
      const body = await response.json().catch(() => null);
      if (!response.ok) {
        toast.add({
          title: t.errorTitle,
          description: body?.error || t.accountUpdateFailed,
          type: "error",
        });
        return;
      }
      setUser(body.user);
      setUsernameDialogOpen(false);
      toast.add({ title: t.usernameChanged, type: "success" });
    } catch {
      showErrorToast(locale, "accountUpdateFailed");
    } finally {
      setUpdatingAccount(false);
    }
  }

  async function changePassword(event) {
    event.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.add({
        title: t.errorTitle,
        description: t.passwordsMismatch,
        type: "error",
      });
      return;
    }
    if (isMutationBusy) return;
    setUpdatingAccount(true);
    try {
      const response = await fetch("/api/auth/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
      });
      const body = await response.json().catch(() => null);
      if (!response.ok) {
        toast.add({
          title: t.errorTitle,
          description: body?.error || t.accountUpdateFailed,
          type: "error",
        });
        return;
      }
      setPasswordDialogOpen(false);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast.add({ title: t.passwordChanged, type: "success" });
    } catch {
      showErrorToast(locale, "accountUpdateFailed");
    } finally {
      setUpdatingAccount(false);
    }
  }

  const addImage = async (event) => {
    event.preventDefault();

    if (!selectedFile || isSubmitting) return;

    if (selectedFile.size > MAX_IMAGE_SIZE) {
      toast.add({
        title: t.errorTitle,
        description: t.urlTooLong,
        type: "error",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const blob = await upload(selectedFile.name, selectedFile, {
        access: "public",
        handleUploadUrl: "/api/images/upload",
      });

      console.log("Blob uploaded:", blob.url);

      const response = await fetch("/api/images", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          image_url: blob.url,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to save image");
      }

      console.log("Image saved:", result.image);

      setImages((previous) => [result.image, ...previous]);
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      toast.add({ title: t.imageAdded, type: "success" });
    } catch (error) {
      console.error("Image upload error:", error);
      toast.add({
        title: t.errorTitle,
        description: error.message || t.imageLoadFailed,
        type: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  async function deleteImage(imageId) {
    if (isMutationBusy) return;
    setDeletingId(imageId);

    try {
      const response = await fetch(`/api/images/${imageId}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        showErrorToast(
          locale,
          response.status === 404 ? "imageNotFound" : "deleteFailed",
        );
        return;
      }

      setImages((current) =>
        current.filter((image) => image.image_id !== imageId),
      );
      setDeleteDialogImageId(null);
      showSuccessToast(locale, "imageDeleted");
      try {
        setImages(await fetchGalleryImages());
      } catch {
        showErrorToast(locale, "loadFailed");
      }
    } catch {
      showErrorToast(locale, "deleteFailed");
    } finally {
      setDeletingId(null);
    }
  }

  function confirmDeleteImage() {
    if (!deleteDialogImageId) return;
    void deleteImage(deleteDialogImageId);
  }

  return (
    <main className="flex flex-1 flex-col text-foreground">
      <div className="mx-auto w-full max-w-7xl flex-1">
        <section aria-labelledby="upload-heading">
          <motion.div
            animate={{ opacity: 1, y: 0 }}
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            transition={{
              duration: reduceMotion ? 0 : 0.35,
              ease: "easeOut",
            }}
          >
            <Card className="overflow-hidden rounded-3xl border border-white/10 bg-card shadow-[0_24px_80px_-48px_rgba(0,0,0,.95)]">
              <CardHeader className="flex flex-row items-center gap-3 space-y-0 px-5 pb-3 pt-5 sm:px-6 sm:pt-6">
                <div className="min-w-0">
                  <h1
                    id="upload-heading"
                    className="font-heading text-base font-semibold"
                  >
                    <LocaleText
                      animateLocale={hasChangedLocale}
                      delay={0}
                      locale={locale}
                      reduceMotion={reduceMotion}
                    >
                      {t.uploadHeading}
                    </LocaleText>
                  </h1>
                  <p
                    id="image-url-description"
                    className="mt-1.5 text-sm leading-5 text-muted-foreground"
                  >
                    <LocaleText
                      animateLocale={hasChangedLocale}
                      delay={0.05}
                      locale={locale}
                      reduceMotion={reduceMotion}
                    >
                      {t.uploadDescription}
                    </LocaleText>
                  </p>
                </div>
                {user ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      render={
                        <Button
                          aria-label={t.signedInAs(user.username)}
                          className="ml-auto max-w-56 shrink-0 gap-2 rounded-full border-border/70 bg-muted/35 px-3 text-xs font-medium text-foreground shadow-inner hover:bg-muted/60"
                          size="sm"
                          type="button"
                          variant="outline"
                        >
                          <span className="max-w-36 truncate">
                            {user.username}
                          </span>
                          <ChevronDown
                            aria-hidden="true"
                            className="size-3.5 shrink-0 text-muted-foreground"
                          />
                        </Button>
                      }
                    />
                    <DropdownMenuContent align="end" className="min-w-48">
                      <DropdownMenuGroup>
                        <DropdownMenuLabel className="px-2 py-2 font-normal">
                          <SignedInLabel
                            label={t.signedInAs(user.username)}
                            username={user.username}
                          />
                        </DropdownMenuLabel>
                      </DropdownMenuGroup>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        disabled={isMutationBusy}
                        onClick={openUsernameDialog}
                      >
                        <UserRound aria-hidden="true" />
                        {t.changeUsername}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        disabled={isMutationBusy}
                        onClick={openPasswordDialog}
                      >
                        <KeyRound aria-hidden="true" />
                        {t.changePassword}
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        disabled={isMutationBusy}
                        onClick={signOut}
                      >
                        <LogOut aria-hidden="true" />
                        {t.signOut}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : null}
              </CardHeader>

              <CardContent className="px-5 pb-5 pt-2 sm:px-6 sm:pb-6">
                {authLoading || !user ? (
                  <div
                    className="flex items-center justify-start gap-1.5 text-sm text-foreground/50"
                    role="status"
                  >
                    <Spinner />
                    {authLoading ? t.authChecking : t.loadFailed}
                  </div>
                ) : (
                  <form
                    aria-busy={isSubmitting}
                    aria-label={t.uploadFormLabel}
                    autoComplete="off"
                    className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center"
                    noValidate
                    onSubmit={addImage}
                  >
                    <div className="min-w-0 w-full flex-1 sm:w-auto">
                      <label className="sr-only" htmlFor="image-file">
                        {t.imageUrlLabel}
                      </label>

                      <Input
                        ref={fileInputRef}
                        id="image-file"
                        name="image"
                        type="file"
                        accept=".jpg, .jpeg, .png, .webp"
                        disabled={isMutationBusy}
                        aria-describedby="image-url-description"
                        onChange={(event) => {
                          const file = event.target.files?.[0] ?? null;
                          if (file && file.size > MAX_IMAGE_SIZE) {
                            setSelectedFile(null);
                            event.target.value = "";
                            toast.add({
                              title: t.errorTitle,
                              description: t.urlTooLong,
                              type: "error",
                            });
                            return;
                          }
                          setSelectedFile(file);
                        }}
                        className="cursor-pointer"
                      />
                    </div>

                    <motion.div
                      className="w-full sm:w-auto"
                      whileHover={
                        !isMutationBusy && !reduceMotion
                          ? { scale: 1.03 }
                          : undefined
                      }
                      whileTap={!reduceMotion ? { scale: 0.97 } : undefined}
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 24,
                      }}
                    >
                      <Button
                        className="w-full sm:w-auto"
                        disabled={isMutationBusy || !selectedFile}
                        size="lg"
                        type="submit"
                      >
                        {isSubmitting ? (
                          <LoaderCircle
                            aria-hidden="true"
                            className="size-4 animate-spin"
                          />
                        ) : (
                          <Plus aria-hidden="true" className="size-4" />
                        )}
                        <LocaleText
                          animateLocale={hasChangedLocale}
                          delay={0.08}
                          locale={locale}
                          reduceMotion={reduceMotion}
                        >
                          {saving ? t.savingImage : t.addImage}
                        </LocaleText>
                      </Button>
                    </motion.div>
                  </form>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </section>

        {user ? (
          <section
            aria-busy={loading}
            aria-labelledby="gallery-heading"
            className="mt-7"
          >
            <h2 id="gallery-heading" className="sr-only">
              {t.galleryHeading}
            </h2>
            {loading ? (
              <div
                aria-label={t.loadingImages}
                className="flex min-h-56 items-center justify-center"
                role="status"
              >
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <LoaderCircle
                    aria-hidden="true"
                    className="size-5 animate-spin text-primary"
                  />
                  <span>{t.loadingImages}</span>
                </div>
              </div>
            ) : images.length === 0 ? (
              <Empty className="min-h-56 rounded-[1.25rem] border border-dashed border-white/10 bg-white/[0.018] px-6">
                <EmptyHeader>
                  <EmptyMedia
                    variant="icon"
                    className="size-11 rounded-xl border border-white/8 bg-white/3 text-muted-foreground"
                  >
                    <Images className="size-5" strokeWidth={1.5} />
                  </EmptyMedia>

                  <EmptyDescription className="text-xs">
                    <LocaleText
                      animateLocale={hasChangedLocale}
                      delay={0.08}
                      locale={locale}
                      reduceMotion={reduceMotion}
                    >
                      {t.emptyImages}
                    </LocaleText>
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                <AnimatePresence initial={false}>
                  {images.map((image, index) => (
                    <motion.div
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      className="min-w-0"
                      exit={
                        reduceMotion
                          ? { opacity: 0 }
                          : { opacity: 0, scale: 0.96, y: 8 }
                      }
                      initial={
                        reduceMotion
                          ? false
                          : { opacity: 0, scale: 0.97, y: 12 }
                      }
                      key={image.image_id}
                      site-shell={!reduceMotion}
                      transition={{
                        duration: reduceMotion ? 0 : 0.28,
                        ease: "easeOut",
                      }}
                    >
                      <motion.div
                        whileHover={!reduceMotion ? { y: -3 } : undefined}
                        whileTap={!reduceMotion ? { scale: 0.99 } : undefined}
                        transition={{
                          type: "spring",
                          stiffness: 350,
                          damping: 28,
                        }}
                      >
                        <Card className="group h-full w-full overflow-hidden rounded-[1.25rem] border-white/8 bg-card py-0 transition-all duration-200 hover:border-primary/30 hover:shadow-[0_18px_50px_-28px_rgba(0,0,0,0.95)]">
                          <div className="relative aspect-square overflow-hidden bg-muted">
                            <button
                              aria-haspopup="dialog"
                              aria-label={t.viewImage(index + 1)}
                              className="block h-full w-full cursor-zoom-in border-0 bg-transparent p-0 focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                              onClick={() => setLightboxIndex(index)}
                              type="button"
                            >
                              <LazyGalleryImage
                                alt={t.imageAlt(index + 1)}
                                reduceMotion={reduceMotion}
                                src={image.image_url}
                                onLoad={() => {
                                  setLoadedImageIds((previous) => {
                                    const next = new Set(previous);
                                    next.add(
                                      `${image.image_id}:${image.image_url}`,
                                    );
                                    return next;
                                  });
                                }}
                                onError={() => {
                                  setLoadedImageIds((previous) => {
                                    const next = new Set(previous);
                                    next.delete(
                                      `${image.image_id}:${image.image_url}`,
                                    );
                                    return next;
                                  });
                                }}
                              />
                            </button>
                            {user &&
                            image.can_delete &&
                            loadedImageIds.has(
                              `${image.image_id}:${image.image_url}`,
                            ) ? (
                              <motion.div
                                className="absolute right-3 top-3 transition-all duration-200 ease-out sm:pointer-events-none sm:translate-y-1 sm:scale-95 sm:opacity-0 sm:group-hover:pointer-events-auto sm:group-hover:translate-y-0 sm:group-hover:scale-100 sm:group-hover:opacity-100 sm:group-focus-within:pointer-events-auto sm:group-focus-within:translate-y-0 sm:group-focus-within:scale-100 sm:group-focus-within:opacity-100"
                                transition={{ duration: 0.16 }}
                                whileHover={
                                  !reduceMotion ? { scale: 1.08 } : undefined
                                }
                                whileTap={
                                  !reduceMotion ? { scale: 0.94 } : undefined
                                }
                              >
                                <Button
                                  aria-label={t.deleteImage(index + 1)}
                                  aria-busy={deletingId === image.image_id}
                                  disabled={isMutationBusy}
                                  onClick={() =>
                                    setDeleteDialogImageId(image.image_id)
                                  }
                                  size="icon"
                                  type="button"
                                  variant="secondary"
                                >
                                  {deletingId === image.image_id ? (
                                    <LoaderCircle
                                      aria-hidden="true"
                                      className="size-4 animate-spin text-destructive"
                                    />
                                  ) : (
                                    <Trash2
                                      aria-hidden="true"
                                      className="size-4 text-destructive"
                                    />
                                  )}
                                </Button>
                              </motion.div>
                            ) : null}
                          </div>
                        </Card>
                      </motion.div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
            {lightboxIndex >= 0 && (
              <GalleryLightbox
                index={lightboxIndex}
                labels={t.lightboxLabels}
                onClose={() => setLightboxIndex(-1)}
                onView={setLightboxIndex}
                slides={slides}
              />
            )}
          </section>
        ) : null}
        <Dialog
          onOpenChange={(open) => {
            setUsernameDialogOpen(open);
            if (!open) setAccountPassword("");
          }}
          open={usernameDialogOpen}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t.changeUsername}</DialogTitle>
              <DialogDescription>
                {t.usernameDialogDescription}
              </DialogDescription>
            </DialogHeader>
            <form className="grid gap-3" onSubmit={changeUsername}>
              <div className="grid gap-1.5">
                <label className="text-xs font-medium" htmlFor="new-username">
                  {t.newUsername}
                </label>
                <Input
                  autoComplete="off"
                  disabled={isMutationBusy}
                  id="new-username"
                  maxLength={64}
                  minLength={3}
                  value={newUsername}
                  onChange={(event) => setNewUsername(event.target.value)}
                />
              </div>
              <div className="grid gap-1.5">
                <label
                  className="text-xs font-medium"
                  htmlFor="username-current-password"
                >
                  {t.currentPassword}
                </label>
                <Input
                  autoComplete="off"
                  disabled={isMutationBusy}
                  id="username-current-password"
                  type="password"
                  value={accountPassword}
                  onChange={(event) => setAccountPassword(event.target.value)}
                />
              </div>
              <DialogFooter>
                <DialogClose
                  render={
                    <Button disabled={isMutationBusy} variant="outline" />
                  }
                >
                  {t.cancelDelete}
                </DialogClose>
                <Button
                  disabled={
                    isMutationBusy ||
                    newUsername.trim().length < 3 ||
                    !accountPassword
                  }
                  type="submit"
                >
                  {updatingAccount ? (
                    <LoaderCircle
                      aria-hidden="true"
                      className="size-4 animate-spin"
                    />
                  ) : null}
                  {t.saveUsername}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
        <Dialog
          onOpenChange={(open) => {
            setPasswordDialogOpen(open);
            if (!open) {
              setCurrentPassword("");
              setNewPassword("");
              setConfirmPassword("");
            }
          }}
          open={passwordDialogOpen}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t.changePassword}</DialogTitle>
              <DialogDescription>
                {t.passwordDialogDescription}
              </DialogDescription>
            </DialogHeader>
            <form className="grid gap-3" onSubmit={changePassword}>
              <div className="grid gap-1.5">
                <label
                  className="text-xs font-medium"
                  htmlFor="account-current-password"
                >
                  {t.currentPassword}
                </label>
                <Input
                  autoComplete="off"
                  disabled={isMutationBusy}
                  id="account-current-password"
                  type="password"
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                />
              </div>
              <div className="grid gap-1.5">
                <label
                  className="text-xs font-medium"
                  htmlFor="account-new-password"
                >
                  {t.newPassword}
                </label>
                <Input
                  autoComplete="off"
                  disabled={isMutationBusy}
                  id="account-new-password"
                  minLength={8}
                  type="password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                />
              </div>
              <div className="grid gap-1.5">
                <label
                  className="text-xs font-medium"
                  htmlFor="account-confirm-password"
                >
                  {t.confirmPassword}
                </label>
                <Input
                  autoComplete="off"
                  disabled={isMutationBusy}
                  id="account-confirm-password"
                  minLength={8}
                  type="password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                />
              </div>
              <DialogFooter>
                <DialogClose
                  render={
                    <Button disabled={isMutationBusy} variant="outline" />
                  }
                >
                  {t.cancelDelete}
                </DialogClose>
                <Button
                  disabled={
                    isMutationBusy ||
                    !currentPassword ||
                    newPassword.length < 8 ||
                    confirmPassword !== newPassword
                  }
                  type="submit"
                >
                  {updatingAccount ? (
                    <LoaderCircle
                      aria-hidden="true"
                      className="size-4 animate-spin"
                    />
                  ) : null}
                  {t.savePassword}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
        <Dialog
          onOpenChange={(open) => {
            if (!open && deletingId !== null) return;
            if (!open) setDeleteDialogImageId(null);
          }}
          open={deleteDialogImageId !== null}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t.deleteDialogTitle}</DialogTitle>
              <DialogDescription>{t.deleteDialogDescription}</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose
                render={
                  <Button disabled={deletingId !== null} variant="outline" />
                }
              >
                {t.cancelDelete}
              </DialogClose>
              <Button
                disabled={isMutationBusy || !deleteDialogImageId}
                onClick={confirmDeleteImage}
                variant="destructive"
              >
                {deletingId === deleteDialogImageId ? (
                  <LoaderCircle
                    aria-hidden="true"
                    className="size-4 animate-spin"
                  />
                ) : null}
                {t.confirmDelete}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </main>
  );
}
