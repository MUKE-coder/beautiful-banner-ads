import {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ForwardedRef,
  type ReactNode,
} from "react";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { CustomBanner, type CustomBannerProps } from "../primitives/CustomBanner";
import { slotClass, useBannerContext } from "../primitives/banner-context";
import type { BannerConfig } from "../types/ad";
import { cn } from "../utils/cn";
import { MediaRenderer } from "./media-renderer";

export interface CarouselBannerProps
  extends Omit<CustomBannerProps, "children" | "componentType"> {
  /**
   * The creatives this one ad cycles through. Plain serializable configs,
   * so they can come straight from JSON or a CMS.
   */
  frames: readonly BannerConfig[];
  /** Milliseconds each frame is shown. Default `5000`. */
  interval?: number;
  /** Pause while the pointer or keyboard focus is inside. Default `true`. */
  pauseOnHover?: boolean;
  /** Show the clickable frame indicators. Default `true`. */
  dots?: boolean;
  /** Index shown first. Default `0`. */
  initial?: number;
  /** Fires whenever the visible frame changes. */
  onFrameChange?: (index: number, frame: BannerConfig) => void;
  /** Render a frame yourself instead of using the default layout. */
  children?: (frame: BannerConfig, index: number, active: boolean) => ReactNode;
}

function DefaultFrame({ frame }: { frame: BannerConfig }) {
  const ctx = useBannerContext();
  return (
    <>
      {frame.media && (
        <div className={slotClass(ctx, "bba-banner__media", "media")}>
          <MediaRenderer media={frame.media} componentName="<CarouselBanner>" />
        </div>
      )}
      <div className={slotClass(ctx, "bba-banner__body", "body")}>
        {frame.eyebrow && (
          <span className={slotClass(ctx, "bba-banner__eyebrow", "eyebrow")}>{frame.eyebrow}</span>
        )}
        {frame.title && (
          <p className={slotClass(ctx, "bba-banner__title", "title")}>{frame.title}</p>
        )}
        {(frame.subtitle ?? frame.text) && (
          <p className={slotClass(ctx, "bba-banner__subtitle", "subtitle")}>
            {frame.subtitle ?? frame.text}
          </p>
        )}
        {frame.finePrint && (
          <p className={slotClass(ctx, "bba-banner__fine-print", "finePrint")}>
            {frame.finePrint}
          </p>
        )}
      </div>
      {frame.cta && <CustomBanner.CTA {...frame.cta} />}
    </>
  );
}

function CarouselBannerInner(
  props: CarouselBannerProps,
  forwardedRef: ForwardedRef<HTMLDivElement>,
) {
  const {
    frames,
    interval = 5000,
    pauseOnHover = true,
    dots = true,
    initial = 0,
    onFrameChange,
    config,
    className,
    children,
    unstyled,
    ...customProps
  } = props;

  const list = useMemo(
    () => (frames.length > 0 ? frames : (config?.frames ?? [])),
    [frames, config?.frames],
  );
  const reducedMotion = usePrefersReducedMotion();
  const [index, setIndex] = useState(() => Math.min(Math.max(initial, 0), Math.max(list.length - 1, 0)));
  const [paused, setPaused] = useState(false);

  const onFrameChangeRef = useRef(onFrameChange);
  useEffect(() => {
    onFrameChangeRef.current = onFrameChange;
  });

  const go = useCallback(
    (next: number) => {
      setIndex(next);
      const frame = list[next];
      if (frame) onFrameChangeRef.current?.(next, frame);
    },
    [list],
  );

  useEffect(() => {
    if (list.length <= 1) return;
    // Auto-advance is motion: a visitor who asked for less of it gets a
    // static first frame and the dots to move through the rest by hand.
    if (reducedMotion) return;
    if (paused) return;

    const id = setInterval(() => {
      setIndex((current) => {
        const next = (current + 1) % list.length;
        const frame = list[next];
        if (frame) onFrameChangeRef.current?.(next, frame);
        return next;
      });
    }, interval);
    return () => clearInterval(id);
  }, [list, interval, reducedMotion, paused]);

  const hoverHandlers = pauseOnHover
    ? {
        onMouseEnter: () => setPaused(true),
        onMouseLeave: () => setPaused(false),
        onFocus: () => setPaused(true),
        onBlur: () => setPaused(false),
      }
    : {};

  const safeIndex = Math.min(index, Math.max(list.length - 1, 0));

  return (
    <CustomBanner
      ref={forwardedRef}
      componentType="CarouselBanner"
      config={config}
      unstyled={unstyled}
      className={cn(!unstyled && "bba-banner-carousel", className)}
      {...customProps}
    >
      <div
        className="bba-carousel"
        data-bba-frames={list.length}
        role="group"
        aria-roledescription="carousel"
        aria-label="Promotional messages"
        {...hoverHandlers}
      >
        {list.map((frame, i) => {
          const active = i === safeIndex;
          return (
            <div
              key={frame.id ?? i}
              className="bba-carousel__frame"
              data-bba-active={active ? "true" : undefined}
              // Inactive frames are hidden from assistive tech *and* taken
              // out of the tab order by `visibility: hidden` in the
              // stylesheet, so a hidden CTA can never steal focus.
              aria-hidden={active ? undefined : true}
            >
              {children ? children(frame, i, active) : <DefaultFrame frame={frame} />}
            </div>
          );
        })}
      </div>

      {dots && list.length > 1 && (
        <div className="bba-carousel__dots" role="tablist" aria-label="Choose promotion">
          {list.map((frame, i) => (
            <button
              key={frame.id ?? i}
              type="button"
              role="tab"
              className="bba-carousel__dot"
              data-bba-active={i === safeIndex ? "true" : undefined}
              aria-selected={i === safeIndex}
              aria-label={frame.title ? `Show: ${frame.title}` : `Show promotion ${i + 1}`}
              onClick={() => go(i)}
            />
          ))}
        </div>
      )}

      <CustomBanner.Close />
    </CustomBanner>
  );
}

/**
 * One ad unit that shows several creatives in turn.
 *
 * This is the in-banner slideshow served ads use — the box stays exactly
 * one size while the message inside it changes, so nothing on the page
 * moves between frames. Distinct from `<AdSlot rotate>`, which swaps whole
 * banners; here the shell, position and dismissal are shared and only the
 * contents cross-fade.
 */
const CarouselBanner = forwardRef<HTMLDivElement, CarouselBannerProps>(CarouselBannerInner);
CarouselBanner.displayName = "CarouselBanner";

export { CarouselBanner };
