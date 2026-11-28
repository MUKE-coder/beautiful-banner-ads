import {
  forwardRef,
  useCallback,
  useId,
  useMemo,
  useRef,
  type CSSProperties,
  type ForwardedRef,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react";
import { useDismiss, useInjectStyles, useInView } from "../hooks";
import { useFrequencyCap } from "../hooks/useFrequencyCap";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { useTheme } from "../theme/theme-context";
import type {
  AdMeta,
  AnimationInput,
  BadgeInput,
  BannerClassNames,
  BannerConfig,
  CTA,
  FrequencyCap,
  OnClick,
  OnClose,
  OnView,
  Position,
  SizePreset,
  SponsorSpec,
  StorageAdapter,
} from "../types/ad";
import type { ThemeMode } from "../types/theme";
import { animationStyle, resolveAnimation } from "../utils/animation";
import { cn } from "../utils/cn";
import { composeRefs } from "../utils/compose-refs";
import { computeLayout, type Corner } from "../utils/layout";
import { mergeConfigAndProps } from "../utils/merge-config";
import { getReservationStyle } from "../utils/size-presets";
import { AdBadge, normalizeBadge } from "./AdBadge";
import { BannerSponsor } from "./BannerSponsor";
import { BannerContext, slotClass, useBannerContext } from "./banner-context";
import { useSlotContext } from "./slot-context";

export interface CustomBannerProps {
  /** Stable id used in callbacks and as the default dismiss-storage key. */
  id?: string;
  /** Theme mode. Falls back to ThemeProvider, then `"system"`. */
  theme?: ThemeMode;
  /** Show a close button and handle dismissal. */
  dismissible?: boolean;
  /** Storage adapter for remembering dismissal across reloads. */
  storage?: StorageAdapter;
  /** Override the dismiss storage key. Defaults to `bba-dismissed:${id}`. */
  storageKey?: string;
  /** Accessible label for the banner. Default `"Advertisement"`. */
  ariaLabel?: string;
  /** Fires once when the banner reaches 50% intersection. */
  onView?: OnView;
  /** Fires when a CTA inside is activated. */
  onClick?: OnClick;
  /** Fires when the banner is dismissed. */
  onClose?: OnClose;
  /** Optional serializable config object. Explicit props always override these. */
  config?: BannerConfig;
  /** Where to place the banner. Default `"inline"`. */
  position?: Position;
  /** When `position` is `"top"` or `"bottom"`, make the banner sticky to the edge. */
  sticky?: boolean;
  /** When `position === "corner"`, which corner to dock to. Default `"bottom-right"`. */
  corner?: Corner;
  /** Edge offset (px) for corner/custom positioning. Default `20`. */
  offset?: number;
  /** Any CSS width value: `"full"` (= 100%), `"80%"`, `"600px"`. */
  width?: string;
  /** Named size preset or `sm`/`md`/`lg`. See `design-style-guide.md` §8. */
  size?: SizePreset;
  /** Text alignment within the body slot. Default `"start"`. */
  align?: "start" | "center" | "end";
  /** Where the media slot sits relative to the body. Default `"left"`. */
  mediaPosition?: "left" | "right" | "background";
  /**
   * Entrance / exit animation. Defaults to one chosen from `position`;
   * pass `false` to opt out. Always skipped under `prefers-reduced-motion`.
   * Only `transform` and `opacity` are animated, so nothing reflows.
   */
  animation?: AnimationInput;
  /** AdChoices-style disclosure badge. `true` renders a plain "Ad" marker. */
  badge?: BadgeInput;
  /**
   * Makes the whole banner one click target, the way a bought display
   * creative is. Rendered as a stretched link behind the content, so inner
   * CTAs, the close button and the badge still work, and a screen reader
   * gets one labelled link instead of a wall of nested ones.
   */
  href?: string;
  /** Target for `href`. `_blank` gets `rel="noopener noreferrer"`. */
  target?: "_self" | "_blank" | "_parent" | "_top";
  /** Accessible label for the whole-banner link. Defaults to `ariaLabel`. */
  hrefLabel?: string;
  /** Advertiser credit line rendered in the corner of the creative. */
  sponsor?: SponsorSpec;
  /**
   * Cap how often this ad may appear. Needs a `storage` adapter — counters
   * are local and never leave the device.
   */
  frequency?: FrequencyCap;
  /**
   * Reserve the size preset's box inline so the first paint is already the
   * right shape. Default `true`. Ignored when `unstyled`, where the host
   * owns sizing.
   */
  reserve?: boolean;
  /**
   * Ship structure, behaviour and accessibility but none of the package's
   * classes or stylesheet — you bring every style. Combine with
   * `classNames` to attach your own (Tailwind, CSS Modules, anything).
   */
  unstyled?: boolean;
  /** Per-slot class names, applied after the defaults so yours win. */
  classNames?: BannerClassNames;
  /** Extra class names appended after defaults (consumer wins cascade). */
  className?: string;
  style?: CSSProperties;
  /** Slot children (`CustomBanner.Body`, `.CTA`, …). */
  children?: ReactNode;
  /**
   * Tag set in `adMeta.type` for analytics callbacks. Wrapper components
   * (`BannerAd`, `BrandedBanner`, …) override this so consumers can route
   * impressions/clicks per ad type. Default `"CustomBanner"`.
   * @internal
   */
  componentType?: string;
}

function CustomBannerInner(
  props: CustomBannerProps,
  forwardedRef: ForwardedRef<HTMLDivElement>,
) {
  const {
    config,
    id: idProp,
    theme: themeProp,
    dismissible: dismissibleProp,
    storage,
    storageKey,
    ariaLabel: ariaLabelProp,
    onView,
    onClick,
    onClose,
    position: positionProp,
    sticky: stickyProp,
    corner: cornerProp,
    offset: offsetProp,
    width: widthProp,
    size: sizeProp,
    animation: animationProp,
    badge: badgeProp,
    href: hrefProp,
    target: targetProp,
    hrefLabel,
    sponsor: sponsorProp,
    frequency: frequencyProp,
    reserve: reserveProp,
    unstyled: unstyledProp,
    classNames: classNamesProp,
    align,
    mediaPosition,
    className,
    style,
    children,
    componentType = "CustomBanner",
  } = props;

  const merged = mergeConfigAndProps(config, {
    id: idProp,
    theme: themeProp,
    dismissible: dismissibleProp,
    ariaLabel: ariaLabelProp,
    position: positionProp,
    sticky: stickyProp,
    corner: cornerProp,
    offset: offsetProp,
    width: widthProp,
    size: sizeProp,
    animation: animationProp,
    badge: badgeProp,
    href: hrefProp,
    target: targetProp,
    sponsor: sponsorProp,
    frequency: frequencyProp,
    reserve: reserveProp,
  });

  // Fall back to the enclosing <AdSlot>'s cascade when this banner is
  // rendered as a children-as-function child and didn't get these props
  // threaded through by hand.
  const slotCtx = useSlotContext();
  const effectiveStorage = storage ?? slotCtx?.storage;
  const effectiveStorageKey = storageKey ?? slotCtx?.storageKey;
  const unstyled = unstyledProp ?? slotCtx?.unstyled ?? false;
  const classNames = classNamesProp ?? slotCtx?.classNames;

  const fallbackId = useId();
  const id = merged.id ?? fallbackId;
  const ariaLabel = merged.ariaLabel ?? "Advertisement";
  const dismissible = merged.dismissible ?? false;
  const providerTheme = useTheme();
  const themeMode: ThemeMode = merged.theme ?? providerTheme;
  const reducedMotion = usePrefersReducedMotion();

  // `unstyled` hosts never receive our stylesheet.
  useInjectStyles(!unstyled);

  const adMeta: AdMeta = useMemo(
    () => ({ id, type: componentType, config }),
    [id, componentType, config],
  );

  const frequency = useFrequencyCap({
    id,
    cap: merged.frequency,
    storage: effectiveStorage,
    enabled: !!merged.frequency,
  });

  const animation = resolveAnimation(
    merged.animation,
    { position: merged.position, corner: merged.corner, sticky: merged.sticky },
    reducedMotion,
  );

  const internalRef = useRef<HTMLDivElement>(null);
  const composedRef = composeRefs<HTMLDivElement>(forwardedRef, internalRef);

  const { recordImpression, recordClick, recordDismiss } = frequency;

  const handleView = useCallback(() => {
    recordImpression();
    onView?.(adMeta);
  }, [recordImpression, onView, adMeta]);

  const handleClose = useCallback(
    (meta: AdMeta) => {
      recordDismiss();
      slotCtx?.onAdDismissed?.(meta.id);
      onClose?.(meta);
    },
    [recordDismiss, slotCtx, onClose],
  );

  const handleClick = useCallback<OnClick>(
    (meta, event) => {
      recordClick();
      onClick?.(meta, event);
    },
    [recordClick, onClick],
  );

  useInView({
    ref: internalRef,
    threshold: 0.5,
    // An impression still has to be counted for capping even when the host
    // passed no onView callback.
    enabled: !!onView || !!merged.frequency,
    onEnter: handleView,
  });

  const { dismissed, exiting, dismiss } = useDismiss({
    adMeta,
    storage: effectiveStorage,
    storageKey: effectiveStorageKey,
    onClose: handleClose,
    enabled: dismissible,
    exitDuration: animation ? animation.duration : 0,
  });

  const ctxValue = useMemo(
    () => ({
      adMeta,
      dismiss,
      dismissible,
      onClick: handleClick,
      unstyled,
      classNames,
    }),
    [adMeta, dismiss, dismissible, handleClick, unstyled, classNames],
  );

  if (dismissed) return null;
  if (!frequency.allowed) return null;

  const layout = computeLayout({
    position: merged.position,
    sticky: merged.sticky,
    corner: merged.corner,
    offset: merged.offset,
    width: merged.width,
  });

  // Reserving the preset's box inline is what keeps the first paint stable:
  // inline styles ship inside the server HTML, so they apply before the
  // stylesheet exists. Skipped when unstyled, where inline values would
  // outrank the host's own classes.
  const reservation =
    unstyled || merged.reserve === false
      ? undefined
      : getReservationStyle(merged.size, { width: merged.width });

  const badge = normalizeBadge(merged.badge);
  const phase = exiting ? "exit" : "enter";
  const wholeHref = merged.href;
  const wholeRel = merged.target === "_blank" ? "noopener noreferrer" : undefined;

  return (
    <BannerContext.Provider value={ctxValue}>
      <div
        ref={composedRef}
        className={cn(
          !unstyled && "bba-root",
          !unstyled && "bba-banner",
          classNames?.root,
          className,
        )}
        data-bba-theme={themeMode}
        data-bba-id={id}
        data-bba-size={merged.size}
        data-bba-align={align}
        data-bba-media-pos={mediaPosition}
        data-bba-anim={animation ? (exiting ? animation.exit : animation.enter) : undefined}
        data-bba-anim-phase={animation ? phase : undefined}
        role="complementary"
        aria-label={ariaLabel}
        style={{
          ...reservation,
          ...layout.style,
          ...animationStyle(animation, phase),
          ...style,
        }}
        {...layout.dataAttrs}
      >
        {wholeHref && (
          // Stretched link: one real anchor covering the creative, sitting
          // under the interactive bits so it never swallows their clicks.
          <a
            className={cn(!unstyled && "bba-banner__link")}
            href={wholeHref}
            target={merged.target}
            rel={wholeRel}
            aria-label={hrefLabel ?? ariaLabel}
            onClick={(event) => handleClick(adMeta, event.nativeEvent)}
          />
        )}
        {children}
        {merged.sponsor && <BannerSponsor {...merged.sponsor} />}
        {badge && <AdBadge {...badge} />}
      </div>
    </BannerContext.Provider>
  );
}

const CustomBannerRoot = forwardRef<HTMLDivElement, CustomBannerProps>(CustomBannerInner);
CustomBannerRoot.displayName = "CustomBanner";

// ── Slot components ─────────────────────────────────────────────────────

interface SlotProps {
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export function BannerMedia({ children, className, style }: SlotProps) {
  const ctx = useBannerContext();
  return (
    <div className={slotClass(ctx, "bba-banner__media", "media", className)} style={style}>
      {children}
    </div>
  );
}
BannerMedia.displayName = "CustomBanner.Media";

export function BannerBody({ children, className, style }: SlotProps) {
  const ctx = useBannerContext();
  return (
    <div className={slotClass(ctx, "bba-banner__body", "body", className)} style={style}>
      {children}
    </div>
  );
}
BannerBody.displayName = "CustomBanner.Body";

export function BannerEyebrow({ children, className }: SlotProps) {
  const ctx = useBannerContext();
  return (
    <span className={slotClass(ctx, "bba-banner__eyebrow", "eyebrow", className)}>
      {children}
    </span>
  );
}
BannerEyebrow.displayName = "CustomBanner.Eyebrow";

interface BannerTitleProps extends SlotProps {
  /** Element to render. Default `h2`. Use `h3` if your page already has a heading at h2. */
  as?: "h2" | "h3" | "h4" | "p" | "span" | "div";
}

export function BannerTitle({ children, className, as: Tag = "h2" }: BannerTitleProps) {
  const ctx = useBannerContext();
  return (
    <Tag className={slotClass(ctx, "bba-banner__title", "title", className)}>{children}</Tag>
  );
}
BannerTitle.displayName = "CustomBanner.Title";

export function BannerSubtitle({ children, className }: SlotProps) {
  const ctx = useBannerContext();
  return (
    <p className={slotClass(ctx, "bba-banner__subtitle", "subtitle", className)}>{children}</p>
  );
}
BannerSubtitle.displayName = "CustomBanner.Subtitle";

export function BannerFinePrint({ children, className }: SlotProps) {
  const ctx = useBannerContext();
  return (
    <p className={slotClass(ctx, "bba-banner__fine-print", "finePrint", className)}>
      {children}
    </p>
  );
}
BannerFinePrint.displayName = "CustomBanner.FinePrint";

// ── CTA ─────────────────────────────────────────────────────────────────

export interface BannerCTAProps extends Partial<CTA> {
  /** Overrides `label` when both are present. */
  children?: ReactNode;
  className?: string;
}

export function BannerCTA(props: BannerCTAProps) {
  const ctx = useBannerContext();
  const { label, href, onClick, target, rel, variant = "primary", children, className } = props;
  const content = children ?? label;

  const handleClick = (event: ReactMouseEvent<HTMLElement>) => {
    if (ctx) ctx.onClick?.(ctx.adMeta, event.nativeEvent);
    onClick?.(event.nativeEvent);
  };

  const classes = slotClass(
    ctx,
    cn("bba-banner__cta", variant === "secondary" && "bba-banner__cta--secondary"),
    "cta",
    className,
  );

  if (href) {
    const computedRel = target === "_blank" ? (rel ?? "noopener noreferrer") : rel;
    return (
      <a className={classes} href={href} target={target} rel={computedRel} onClick={handleClick}>
        {content}
      </a>
    );
  }

  return (
    <button type="button" className={classes} onClick={handleClick}>
      {content}
    </button>
  );
}
BannerCTA.displayName = "CustomBanner.CTA";

// ── Close ───────────────────────────────────────────────────────────────

interface BannerCloseProps {
  /** Override the accessible label. Default `"Dismiss ad"`. */
  label?: string;
  className?: string;
  /** Custom icon. Default is a small "×" SVG. */
  children?: ReactNode;
}

function CloseIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 14 14" fill="none" aria-hidden="true" focusable="false">
      <path
        d="M1 1 L13 13 M13 1 L1 13"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function BannerClose({ label = "Dismiss ad", className, children }: BannerCloseProps) {
  const ctx = useBannerContext();
  if (!ctx || !ctx.dismissible) return null;
  return (
    <button
      type="button"
      className={slotClass(ctx, "bba-banner__close", "close", className)}
      aria-label={label}
      onClick={ctx.dismiss}
    >
      {children ?? <CloseIcon />}
    </button>
  );
}
BannerClose.displayName = "CustomBanner.Close";

// ── Compound export ─────────────────────────────────────────────────────

type CustomBannerType = typeof CustomBannerRoot & {
  Media: typeof BannerMedia;
  Body: typeof BannerBody;
  Eyebrow: typeof BannerEyebrow;
  Title: typeof BannerTitle;
  Subtitle: typeof BannerSubtitle;
  FinePrint: typeof BannerFinePrint;
  CTA: typeof BannerCTA;
  Close: typeof BannerClose;
  Badge: typeof AdBadge;
  Sponsor: typeof BannerSponsor;
};

const CustomBanner = CustomBannerRoot as CustomBannerType;
CustomBanner.Media = BannerMedia;
CustomBanner.Body = BannerBody;
CustomBanner.Eyebrow = BannerEyebrow;
CustomBanner.Title = BannerTitle;
CustomBanner.Subtitle = BannerSubtitle;
CustomBanner.FinePrint = BannerFinePrint;
CustomBanner.CTA = BannerCTA;
CustomBanner.Close = BannerClose;
CustomBanner.Badge = AdBadge;
CustomBanner.Sponsor = BannerSponsor;

export { CustomBanner };
