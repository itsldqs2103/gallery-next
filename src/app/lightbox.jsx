"use client";

import Lightbox, {
  CloseIcon,
  NextIcon,
  PreviousIcon,
  useController,
  useLoseFocus,
  useNavigationState,
} from "yet-another-react-lightbox";
import Download from "yet-another-react-lightbox/plugins/download";
import Zoom from "yet-another-react-lightbox/plugins/zoom";

import { Button } from "@/components/ui/button";

function LightboxNavigationButton({ direction, label }) {
  const isPrevious = direction === "previous";

  const { focus, next, prev } = useController();
  const { nextDisabled, prevDisabled } = useNavigationState();

  const disabled = isPrevious ? prevDisabled : nextDisabled;

  const { onBlur, onFocus } = useLoseFocus(focus, disabled);

  const className = isPrevious
    ? "yarl__button yarl__navigation_prev"
    : "yarl__button yarl__navigation_next";

  return (
    <Button
      aria-label={label}
      className={`${className} bg-transparent shadow-none hover:bg-transparent hover:text-white`}
      disabled={disabled}
      onBlur={onBlur}
      onClick={() => (isPrevious ? prev() : next())}
      onFocus={onFocus}
      size="icon"
      style={{ width: "auto", height: "auto" }}
      type="button"
      variant="ghost"
    >
      {isPrevious ? <PreviousIcon className="yarl__icon" /> : <NextIcon className="yarl__icon" />}
    </Button>
  );
}

function LightboxCloseButton({ label }) {
  const { close } = useController();

  return (
    <Button
      aria-label={label}
      className="yarl__button bg-transparent p-2 shadow-none hover:bg-transparent hover:text-white"
      onClick={close}
      size="icon"
      style={{ width: 48, height: 48, padding: 8 }}
      type="button"
      variant="ghost"
    >
      <CloseIcon className="yarl__icon" />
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
          "aria-label": slide.alt ?? "",
          decoding: "async",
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
      plugins={[Zoom, Download]}
      animation={{
        zoom: 500,
      }}
      zoom={{
        maxZoomPixelRatio: 5,
        zoomInMultiplier: 2,
        doubleClickDelay: 300,
        doubleClickMaxStops: 2,
        scrollToZoom: true,
        wheelZoomDistanceFactor: 100,
      }}
      download={{
        download: async ({ slide, saveAs }) => {
          try {
            const response = await fetch(slide.src);

            if (!response.ok) {
              throw new Error("Failed to download image");
            }

            const blob = await response.blob();

            const extension = blob.type.split("/")[1]?.split(";")[0] || "jpg";

            const filename = slide.alt?.trim()
              ? `${slide.alt.replace(/[<>:"/\\|?*]/g, "_")}.${extension}`
              : `image.${extension}`;

            saveAs(blob, filename);
          } catch (error) {
            console.error("Download failed:", error);
          }
        },
      }}
      render={{
        buttonPrev: () => (
          <LightboxNavigationButton
            direction="previous"
            key="lightbox-previous"
            label={labels.Previous}
          />
        ),
        buttonNext: () => (
          <LightboxNavigationButton direction="next" key="lightbox-next" label={labels.Next} />
        ),
        buttonClose: () => <LightboxCloseButton key="lightbox-close" label={labels.Close} />,
      }}
      slides={slides}
    />
  );
}
