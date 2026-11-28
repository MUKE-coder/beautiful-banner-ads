import type { CSSProperties, ReactNode } from "react";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import type { MediaSpec } from "../types/ad";

export function isDev(): boolean {
  return typeof process !== "undefined" && process.env?.["NODE_ENV"] !== "production";
}

/**
 * Inline box reservation for a media asset.
 *
 * An `<img>` with no width/height is zero-high until the bytes arrive, then
 * suddenly isn't — the classic source of layout shift inside an ad. Given
 * `width` + `height` (or an explicit `aspectRatio`) the browser can reserve
 * the right shape from the first paint.
 */
export function mediaReservation(media: MediaSpec): CSSProperties | undefined {
  if (media.aspectRatio) return { aspectRatio: media.aspectRatio };
  if (media.width && media.height) {
    return { aspectRatio: `${media.width} / ${media.height}` };
  }
  return undefined;
}

function objectStyle(media: MediaSpec): CSSProperties | undefined {
  const style: CSSProperties = {};
  if (media.fit) style.objectFit = media.fit;
  if (media.position) style.objectPosition = media.position;
  return Object.keys(style).length > 0 ? style : undefined;
}

export interface MediaRendererProps {
  media: MediaSpec;
  /** Warn (dev only) with the name of the component that received bad media. */
  componentName?: string;
  className?: string;
}

/**
 * Render one `MediaSpec` as the right element: `<img>` for images and GIFs
 * (the browser animates a GIF far more cheaply than any JS could),
 * `<video>` for video, inline markup or `<img>` for SVG.
 *
 * Video honours `prefers-reduced-motion` by showing the poster instead of
 * autoplaying. Every branch reserves its box when dimensions are known.
 */
export function MediaRenderer({
  media,
  componentName = "<MediaBanner>",
  className,
}: MediaRendererProps): ReactNode {
  const reducedMotion = usePrefersReducedMotion();
  const reservation = mediaReservation(media);
  const loading = media.loading ?? "lazy";

  if (media.type === "svg") {
    if (media.svg) {
      return (
        <span
          className={className ?? "bba-banner-media__svg"}
          style={reservation}
          aria-hidden={media.alt ? undefined : true}
          {...(media.alt ? { role: "img", "aria-label": media.alt } : {})}
          dangerouslySetInnerHTML={{ __html: media.svg }}
        />
      );
    }
    if (media.src) {
      return (
        <img
          src={media.src}
          alt={media.alt ?? ""}
          width={media.width}
          height={media.height}
          className={className ?? "bba-banner-media__svg"}
          style={reservation}
          loading={loading}
        />
      );
    }
    if (isDev()) {
      console.warn(
        `[beautiful-banner-ads] ${componentName} media.type='svg' needs either \`svg\` (inline markup) or \`src\`.`,
      );
    }
    return null;
  }

  if (media.type === "image" || media.type === "gif") {
    if (!media.src) {
      if (isDev()) {
        console.warn(
          `[beautiful-banner-ads] ${componentName} media.type='${media.type}' requires \`src\`.`,
        );
      }
      return null;
    }
    return (
      <img
        src={media.src}
        alt={media.alt ?? ""}
        width={media.width}
        height={media.height}
        className={className ?? "bba-banner-media__img"}
        style={{ ...reservation, ...objectStyle(media) }}
        loading={loading}
        decoding="async"
      />
    );
  }

  if (media.type === "video") {
    if (!media.src) {
      if (isDev()) {
        console.warn(`[beautiful-banner-ads] ${componentName} media.type='video' requires \`src\`.`);
      }
      return null;
    }
    if (reducedMotion && media.poster) {
      return (
        <img
          src={media.poster}
          alt={media.alt ?? ""}
          width={media.width}
          height={media.height}
          className="bba-banner-media__video-poster"
          style={{ ...reservation, ...objectStyle(media) }}
          loading={loading}
        />
      );
    }
    return (
      <video
        src={media.src}
        poster={media.poster}
        width={media.width}
        height={media.height}
        autoPlay={!reducedMotion && (media.autoplay ?? true)}
        loop={media.loop ?? true}
        muted={media.muted ?? true}
        playsInline
        preload={media.poster ? "none" : "metadata"}
        className={className ?? "bba-banner-media__video"}
        style={{ ...reservation, ...objectStyle(media) }}
        {...(media.alt ? { "aria-label": media.alt } : { "aria-hidden": true })}
      />
    );
  }

  return null;
}
