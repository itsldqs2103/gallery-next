"use client";

import { Download as DownloadIcon, Maximize, Minimize, X, ZoomIn, ZoomOut } from "lucide-react";
import Lightbox, {
  NextIcon,
  PreviousIcon,
  useController,
  useLoseFocus,
  useNavigationState,
} from "yet-another-react-lightbox";
import Counter from "yet-another-react-lightbox/plugins/counter";
import Download from "yet-another-react-lightbox/plugins/download";
import Fullscreen from "yet-another-react-lightbox/plugins/fullscreen";
import Zoom from "yet-another-react-lightbox/plugins/zoom";

import { Button } from "@/components/ui/button";

function LightboxActionButton({ action, label, icon, disabled = false }) {
  const { focus, next, prev, close, download, zoomIn, zoomOut } = useController();

  const { nextDisabled, prevDisabled } = useNavigationState();

  const actionMap = {
    previous: { handler: prev, disabled: prevDisabled },
    next: { handler: next, disabled: nextDisabled },
    download: { handler: download },
    zoomIn: { handler: zoomIn },
    zoomOut: { handler: zoomOut },
    close: { handler: close },
  };

  const currentAction = actionMap[action];
  const isDisabled = disabled || currentAction.disabled === true;

  const { onBlur, onFocus } = useLoseFocus(focus, isDisabled);

  return (
    <Button
      type="button"
      aria-label={label}
      disabled={isDisabled}
      className={`yarl__button ${
        action === "previous"
          ? "yarl__navigation_prev"
          : action === "next"
            ? "yarl__navigation_next"
            : ""
      } bg-transparent shadow-none hover:bg-transparent hover:text-white`}
      onBlur={onBlur}
      onFocus={onFocus}
      onClick={currentAction.handler}
      size="icon"
      style={{ width: "auto", height: "auto" }}
      variant="ghost"
    >
      {action === "previous" ? (
        <PreviousIcon className="yarl__icon" aria-hidden="true" />
      ) : action === "next" ? (
        <NextIcon className="yarl__icon" aria-hidden="true" />
      ) : (
        icon
      )}
    </Button>
  );
}

function LightboxFullscreenButton({ fullscreen, disabled, enter, exit }) {
  const { focus } = useController();

  const { onBlur, onFocus } = useLoseFocus(focus, disabled);

  return (
    <Button
      key="lightbox-fullscreen"
      type="button"
      aria-label={fullscreen ? "Exit fullscreen" : "Enter fullscreen"}
      aria-pressed={fullscreen}
      disabled={disabled}
      className="yarl__button bg-transparent shadow-none hover:bg-transparent hover:text-white"
      onBlur={onBlur}
      onFocus={onFocus}
      onClick={fullscreen ? exit : enter}
      size="icon"
      style={{ width: "auto", height: "auto" }}
      variant="ghost"
    >
      {fullscreen ? (
        <Minimize className="yarl__icon" aria-hidden="true" />
      ) : (
        <Maximize className="yarl__icon" aria-hidden="true" />
      )}
    </Button>
  );
}

export default function GalleryLightbox({ index, labels, onClose, onView, slides }) {
  return (
    <Lightbox
      carousel={{
        finite: true,
        preload: 1,
        imageProps: (slide) => ({
          alt: slide.alt ?? "",
        }),
      }}
      close={onClose}
      controller={{
        closeOnBackdropClick: true,
      }}
      index={index}
      labels={labels}
      on={{
        view: ({ index: nextIndex }) => onView(nextIndex),
      }}
      open={index >= 0}
      plugins={[Zoom, Download, Fullscreen, Counter]}
      counter={{
        container: {
          style: { top: 0, bottom: "unset" },
        },
      }}
      zoom={{
        maxZoomPixelRatio: 5,
        zoomInMultiplier: 2,
        doubleClickDelay: 300,
        doubleClickMaxStops: 2,
        scrollToZoom: true,
      }}
      download={{
        download: async ({ slide, saveAs }) => {
          try {
            const response = await fetch(slide.src);

            if (!response.ok) {
              throw new Error("Failed to download image");
            }

            const blob = await response.blob();

            const filename = slide.alt?.trim()
              ? `${slide.alt.replace(/[<>:"/\\|?*]/g, "_")}.jpg`
              : "image.jpg";

            saveAs(blob, filename);
          } catch (error) {
            console.error("Download failed:", error);
          }
        },
      }}
      render={{
        buttonPrev: () => (
          <LightboxActionButton key="lightbox-previous" action="previous" label={labels.Previous} />
        ),
        buttonNext: () => (
          <LightboxActionButton key="lightbox-next" action="next" label={labels.Next} />
        ),
        buttonDownload: () => (
          <LightboxActionButton
            key="lightbox-download"
            action="download"
            label={labels.Download}
            icon={<DownloadIcon className="yarl__icon" aria-hidden="true" />}
          />
        ),
        buttonZoomIn: () => (
          <LightboxActionButton
            key="lightbox-zoom-in"
            action="zoomIn"
            label={labels.ZoomIn}
            icon={<ZoomIn className="yarl__icon" aria-hidden="true" />}
          />
        ),
        buttonZoomOut: () => (
          <LightboxActionButton
            key="lightbox-zoom-out"
            action="zoomOut"
            label={labels.ZoomOut}
            icon={<ZoomOut className="yarl__icon" aria-hidden="true" />}
          />
        ),
        buttonFullscreen: (props) => <LightboxFullscreenButton {...props} />,
        buttonClose: () => (
          <LightboxActionButton
            key="lightbox-close"
            action="close"
            label={labels.Close}
            icon={<X className="yarl__icon" aria-hidden="true" />}
          />
        ),
      }}
      slides={slides}
    />
  );
}
