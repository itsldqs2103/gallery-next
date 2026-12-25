"use client";

import {
  ChevronLeft,
  ChevronRight,
  DownloadIcon,
  ShareIcon,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useEffect } from "react";
import Lightbox from "yet-another-react-lightbox";
import Download from "yet-another-react-lightbox/plugins/download";
import Fullscreen from "yet-another-react-lightbox/plugins/fullscreen";
import Share from "yet-another-react-lightbox/plugins/share";
import Zoom from "yet-another-react-lightbox/plugins/zoom";

export default function GalleryLightbox({ index, onClose, onView, slides }) {
  useEffect(() => {
    if (index < 0) return;

    const removeTitles = () => {
      document
        .querySelectorAll(".yarl__button[title]")
        .forEach((button) => button.removeAttribute("title"));
    };

    removeTitles();

    const observer = new MutationObserver(removeTitles);

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => observer.disconnect();
  }, [index]);

  return (
    <Lightbox
      open={index >= 0}
      close={onClose}
      index={index}
      slides={slides}
      render={{
        iconPrev: () => <ChevronLeft />,
        iconNext: () => <ChevronRight />,
        iconClose: () => <X />,
        iconDownload: () => <DownloadIcon />,
        iconShare: () => <ShareIcon />,
        iconZoomIn: () => <ZoomIn />,
        iconZoomOut: () => <ZoomOut />,
      }}
      on={{
        view: ({ index: nextIndex }) => onView(nextIndex),
      }}
      plugins={[Download, Fullscreen, Share, Zoom]}
    />
  );
}
