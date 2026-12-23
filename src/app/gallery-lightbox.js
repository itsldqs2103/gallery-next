"use client";

import Lightbox, {
  CloseIcon,
  NextIcon,
  PreviousIcon,
  useController,
  useLoseFocus,
  useNavigationState,
} from "yet-another-react-lightbox";

import { Button } from "@/components/ui/button";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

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
    <Tooltip>
      <TooltipTrigger
        render={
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
            {isPrevious ? (
              <PreviousIcon className="yarl__icon" />
            ) : (
              <NextIcon className="yarl__icon" />
            )}
          </Button>
        }
      />

      <TooltipContent
        className="z-[999999]"
        positionerClassName="z-[999999]"
        side="bottom"
      >
        {label}
      </TooltipContent>
    </Tooltip>
  );
}

function LightboxCloseButton({ label }) {
  const { close } = useController();

  return (
    <Tooltip>
      <TooltipTrigger
        render={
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
        }
      />

      <TooltipContent
        className="z-[999999]"
        positionerClassName="z-[999999]"
        side="bottom"
      >
        {label}
      </TooltipContent>
    </Tooltip>
  );
}

export default function GalleryLightbox({
  index,
  labels,
  onClose,
  onView,
  slides,
}) {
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
      render={{
        buttonPrev: () => (
          <LightboxNavigationButton
            direction="previous"
            key="lightbox-previous"
            label={labels.Previous}
          />
        ),

        buttonNext: () => (
          <LightboxNavigationButton
            direction="next"
            key="lightbox-next"
            label={labels.Next}
          />
        ),

        buttonClose: () => (
          <LightboxCloseButton key="lightbox-close" label={labels.Close} />
        ),
      }}
      slides={slides}
    />
  );
}
