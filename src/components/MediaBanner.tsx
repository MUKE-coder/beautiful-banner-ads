import { forwardRef, type ForwardedRef } from "react";
import { CustomBanner, type CustomBannerProps } from "../primitives/CustomBanner";
import type { CTA, MediaSpec } from "../types/ad";
import { cn } from "../utils/cn";
import { MediaRenderer, isDev } from "./media-renderer";

export interface MediaBannerProps
  extends Omit<CustomBannerProps, "children" | "componentType"> {
  title?: string;
  subtitle?: string;
  eyebrow?: string;
  finePrint?: string;
  cta?: CTA;
  /**
   * Hero media — image, video, GIF, or inline/external SVG. Required.
   * Give `width` + `height` (or `aspectRatio`) so the slot is reserved
   * before the asset loads and the page never jumps.
   */
  media: MediaSpec;
  /**
   * Let the media fill the whole unit, edge to edge, with no padding and
   * no text beside it — a bought display creative where the artwork *is*
   * the ad. Pair with `href` to make the whole thing one click target.
   */
  fullBleed?: boolean;
}

function MediaBannerInner(
  props: MediaBannerProps,
  forwardedRef: ForwardedRef<HTMLDivElement>,
) {
  const {
    title,
    subtitle,
    eyebrow,
    finePrint,
    cta,
    media,
    fullBleed,
    config,
    className,
    unstyled,
    ...customProps
  } = props;

  const mergedTitle = title ?? config?.title;
  const mergedSubtitle = subtitle ?? config?.subtitle;
  const mergedEyebrow = eyebrow ?? config?.eyebrow;
  const mergedCta = cta ?? config?.cta;
  const mergedFinePrint = finePrint ?? config?.finePrint;
  const mergedMedia = media ?? config?.media;

  if (!mergedMedia && isDev()) {
    console.warn("[beautiful-banner-ads] <MediaBanner> requires a `media` prop (or config.media).");
  }

  return (
    <CustomBanner
      ref={forwardedRef}
      componentType="MediaBanner"
      config={config}
      unstyled={unstyled}
      className={cn(
        !unstyled && "bba-banner-media",
        !unstyled && fullBleed && "bba-banner-media--bleed",
        className,
      )}
      {...customProps}
    >
      {mergedMedia && (
        <CustomBanner.Media>
          <MediaRenderer media={mergedMedia} />
        </CustomBanner.Media>
      )}
      <CustomBanner.Body>
        {mergedEyebrow && <CustomBanner.Eyebrow>{mergedEyebrow}</CustomBanner.Eyebrow>}
        {mergedTitle && <CustomBanner.Title>{mergedTitle}</CustomBanner.Title>}
        {mergedSubtitle && <CustomBanner.Subtitle>{mergedSubtitle}</CustomBanner.Subtitle>}
        {mergedFinePrint && <CustomBanner.FinePrint>{mergedFinePrint}</CustomBanner.FinePrint>}
      </CustomBanner.Body>
      {mergedCta && <CustomBanner.CTA {...mergedCta} />}
      <CustomBanner.Close />
    </CustomBanner>
  );
}

const MediaBanner = forwardRef<HTMLDivElement, MediaBannerProps>(MediaBannerInner);
MediaBanner.displayName = "MediaBanner";

export { MediaBanner };
