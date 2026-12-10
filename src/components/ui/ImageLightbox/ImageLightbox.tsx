"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import type * as React from "react";
import { useEffect, useState } from "react";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  XIcon,
} from "@/components/icons.v2";
import { cn } from "@/lib/utils";
import { IconButton } from "../IconButton";

const MIN_ZOOM = 1;
const CLICK_ZOOM = 2.5;
const WHEEL_ZOOM_INTENSITY = 0.002;

export interface ImageLightboxProps {
  /** Image or video source URL */
  src: string;
  /**
   * What `src` points at. A video plays in place with the browser's own
   * controls, at the same full screen size as an image, and is not zoomable.
   * Defaults to an image.
   */
  kind?: "image" | "video";
  /** Poster of a video, shown while it loads. Ignored by an image. */
  poster?: string;
  /** Alt text for the image (also used as the accessible dialog title) */
  alt: string;
  /** Whether the lightbox is open (controlled) */
  open: boolean;
  /** Called when the lightbox requests to open or close */
  onOpenChange: (open: boolean) => void;
  /** Maximum zoom level (default: 4) */
  maxZoom?: number;
  /** Additional CSS classes for the image or the video */
  className?: string;
  /**
   * Additional CSS classes for the backdrop overlay — use it to change the
   * scrim color/transparency (e.g. "bg-white/60"). Merged over the default
   * `bg-black/80`.
   */
  overlayClassName?: string;
  /**
   * Custom close control rendered in the top-right corner (wrapped in the
   * dialog Close slot, so clicking it closes the lightbox). Defaults to a
   * ghost IconButton with the XIcon.
   */
  closeButton?: React.ReactElement;
  /**
   * Shows a "previous" control on the left edge and runs this on click or on
   * the Left arrow key. Leave it out when there is nothing before this image:
   * the control is not rendered.
   */
  onPrevious?: () => void;
  /**
   * Shows a "next" control on the right edge and runs this on click or on the
   * Right arrow key. Leave it out when there is nothing after this image.
   */
  onNext?: () => void;
  /**
   * Controls beside the close button (a download, say). They are not wrapped
   * in the dialog Close slot, so clicking one keeps the lightbox open.
   */
  actions?: React.ReactNode;
  /**
   * Where to portal the lightbox. Defaults to `document.body`; pass the host
   * element when the app runs inside one (an iframe or a shadow root).
   */
  container?: HTMLElement | null;
}

interface Transform {
  scale: number;
  x: number;
  y: number;
}

const INITIAL_TRANSFORM: Transform = { scale: 1, x: 0, y: 0 };

/**
 * Zooms to `nextScale` keeping the point under the cursor stationary.
 * `point` is measured from the center of the lightbox container.
 */
function zoomTo(
  prev: Transform,
  point: { x: number; y: number },
  nextScale: number,
  maxZoom: number
): Transform {
  const scale = Math.min(
    Math.max(nextScale, MIN_ZOOM),
    Math.max(maxZoom, MIN_ZOOM)
  );
  if (scale === MIN_ZOOM) {
    return INITIAL_TRANSFORM;
  }
  const ratio = scale / prev.scale;
  return {
    scale,
    x: point.x - (point.x - prev.x) * ratio,
    y: point.y - (point.y - prev.y) * ratio,
  };
}

/**
 * Point measured from the viewport center. The lightbox content is fixed
 * inset-0 (fullscreen), so the viewport center is also the untransformed
 * center of the image.
 */
function getPointFromCenter(clientX: number, clientY: number) {
  return {
    x: clientX - window.innerWidth / 2,
    y: clientY - window.innerHeight / 2,
  };
}

/**
 * Fullscreen viewer: the image opens at full screen height and can be zoomed
 * by clicking it or with the mouse wheel (cursor-anchored zoom). With
 * `kind="video"` the same screen plays the video instead, with the browser's
 * controls and no zoom.
 */
export function ImageLightbox({
  src,
  kind = "image",
  poster,
  alt,
  open,
  onOpenChange,
  maxZoom = 4,
  className,
  overlayClassName,
  closeButton,
  onPrevious,
  onNext,
  actions,
  container: portalContainer,
}: ImageLightboxProps) {
  // Callback-ref state: the Radix portal mounts the content a commit after
  // this component mounts, so a plain ref would be null in the effect below.
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [transform, setTransform] = useState<Transform>(INITIAL_TRANSFORM);
  const isZoomed = transform.scale > MIN_ZOOM;

  useEffect(() => {
    if (!open) {
      setTransform(INITIAL_TRANSFORM);
    }
  }, [open]);

  useEffect(() => {
    if (!container || kind === "video") {
      return;
    }

    // Native listener: React wheel handlers can be passive, which would
    // ignore preventDefault and scroll the page behind the lightbox.
    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();
      const point = getPointFromCenter(event.clientX, event.clientY);
      setTransform((prev) =>
        zoomTo(
          prev,
          point,
          prev.scale * Math.exp(-event.deltaY * WHEEL_ZOOM_INTENSITY),
          maxZoom
        )
      );
    };

    container.addEventListener("wheel", handleWheel, { passive: false });
    return () => container.removeEventListener("wheel", handleWheel);
  }, [container, maxZoom, kind]);

  const handleImageClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (isZoomed) {
      setTransform(INITIAL_TRANSFORM);
      return;
    }
    const point = getPointFromCenter(event.clientX, event.clientY);
    setTransform((prev) => zoomTo(prev, point, CLICK_ZOOM, maxZoom));
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowLeft" && onPrevious) {
      event.preventDefault();
      onPrevious();
      return;
    }
    if (event.key === "ArrowRight" && onNext) {
      event.preventDefault();
      onNext();
    }
  };

  const handleBackdropClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      onOpenChange(false);
    }
  };

  return (
    <DialogPrimitive.Root onOpenChange={onOpenChange} open={open}>
      <DialogPrimitive.Portal
        container={portalContainer}
        data-slot="image-lightbox-portal"
      >
        <DialogPrimitive.Overlay
          className={cn(
            "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 bg-black/80 data-[state=closed]:animate-out data-[state=open]:animate-in",
            overlayClassName
          )}
          data-slot="image-lightbox-overlay"
        />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 fixed inset-0 z-50 flex items-center justify-center overflow-hidden duration-200 focus-visible:outline-none data-[state=closed]:animate-out data-[state=open]:animate-in"
          data-slot="image-lightbox-content"
          onClick={handleBackdropClick}
          onKeyDown={handleKeyDown}
          ref={setContainer}
        >
          <DialogPrimitive.Title className="sr-only">
            {alt}
          </DialogPrimitive.Title>
          <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
            {actions}
            <DialogPrimitive.Close asChild>
              {closeButton ?? (
                <IconButton
                  aria-label="Fechar"
                  shape="circular"
                  size="medium"
                  variant="overlayDark"
                >
                  <XIcon className="size-5" />
                </IconButton>
              )}
            </DialogPrimitive.Close>
          </div>
          {onPrevious && (
            <div className="-translate-y-1/2 absolute top-1/2 left-4 z-10">
              <IconButton
                aria-label={
                  kind === "video" ? "Vídeo anterior" : "Imagem anterior"
                }
                onClick={onPrevious}
                shape="circular"
                size="medium"
                variant="overlayDark"
              >
                <ChevronLeftIcon className="size-5" />
              </IconButton>
            </div>
          )}
          {onNext && (
            <div className="-translate-y-1/2 absolute top-1/2 right-4 z-10">
              <IconButton
                aria-label={
                  kind === "video" ? "Próximo vídeo" : "Próxima imagem"
                }
                onClick={onNext}
                shape="circular"
                size="medium"
                variant="overlayDark"
              >
                <ChevronRightIcon className="size-5" />
              </IconButton>
            </div>
          )}
          {kind === "video" ? (
            // biome-ignore lint/a11y/useMediaCaption: the chat has no captions for the media people send
            <video
              className={cn("h-full max-w-full object-contain", className)}
              controls
              poster={poster}
              src={src}
            >
              {alt}
            </video>
          ) : (
            <button
              aria-label={isZoomed ? "Reduzir imagem" : "Ampliar imagem"}
              className={cn(
                "flex h-full max-w-full items-center justify-center transition-transform duration-200 ease-out will-change-transform focus-visible:outline-none",
                isZoomed ? "cursor-zoom-out" : "cursor-zoom-in"
              )}
              onClick={handleImageClick}
              style={{
                transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
              }}
              type="button"
            >
              <img
                alt={alt}
                className={cn(
                  "pointer-events-none h-full max-w-full select-none object-contain",
                  className
                )}
                draggable={false}
                src={src}
              />
            </button>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
