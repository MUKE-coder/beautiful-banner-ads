import type { ThemeMode } from "./theme";

/** Where the ad sits in the page. Phase 3 implements positioning logic. */
export type Position = "top" | "bottom" | "inline" | "corner" | "custom";

/** Named size preset. Phase 3 maps these to dimensions. */
export type SizePreset =
  | "sm"
  | "md"
  | "lg"
  | "leaderboard"
  | "leaderboard-728"
  | "billboard"
  | "social"
  | "halfpage"
  | "skyscraper"
  | "medium-rectangle"
  | "large-rectangle"
  | "banner"
  | "mobile-banner"
  | "fullwidth-strip";

/** Optional brand-color palette for `BrandedBanner`. */
export interface BrandColors {
  primary?: string;
  accent?: string;
  bg?: string;
  text?: string;
}

/**
 * Transparent product image used by `BrandedBanner`. Accept a URL string
 * for the simplest case, or an object when you need alt text, intrinsic
 * dimensions (for CLS prevention), or `object-fit`/`object-position` control.
 */
export type ImageInput =
  | string
  | {
      src: string;
      alt?: string;
      /** Intrinsic width in pixels — reserves aspect-ratio space and prevents CLS. */
      width?: number;
      /** Intrinsic height in pixels — pair with `width` to reserve aspect-ratio space. */
      height?: number;
      /** Maps to CSS `object-fit`. Default `"contain"`. */
      fit?: "contain" | "cover" | "scale-down" | "fill" | "none";
      /** Maps to CSS `object-position`. Default `"center"`. */
      position?: "center" | "top" | "bottom" | "left" | "right";
    };

/** Hero media for `MediaBanner` — image, video, GIF, or SVG. */
export interface MediaSpec {
  type: "image" | "video" | "gif" | "svg";
  /** URL for image/video/gif; ignored for inline `svg` strings. */
  src?: string;
  /** Poster shown before video plays / when reduced-motion is requested. */
  poster?: string;
  /** Alt text. Required for non-decorative images. */
  alt?: string;
  /** Video-only options. */
  autoplay?: boolean;
  loop?: boolean;
  muted?: boolean;
  /** Inline SVG markup, used when `type: "svg"` and no `src`. */
  svg?: string;
  /**
   * Intrinsic width in pixels. Pair with `height` to reserve space before
   * the asset loads — this is what stops the banner from jumping (CLS).
   */
  width?: number;
  /** Intrinsic height in pixels. Pair with `width`. */
  height?: number;
  /**
   * Explicit CSS `aspect-ratio` (e.g. `"16 / 9"`). Use when you know the
   * shape but not the pixel size. Wins over `width`/`height`.
   */
  aspectRatio?: string;
  /** Maps to CSS `object-fit`. Default `"cover"`. */
  fit?: "contain" | "cover" | "scale-down" | "fill" | "none";
  /** Maps to CSS `object-position`. Default `"center"`. */
  position?: string;
  /** Image loading strategy. Default `"lazy"`; use `"eager"` above the fold. */
  loading?: "lazy" | "eager";
}

/**
 * Call-to-action shape — anchor when `href` is present, button otherwise.
 * Either way, the handler receives the underlying DOM event.
 */
export interface CTA {
  label: string;
  href?: string;
  onClick?: (event: MouseEvent | KeyboardEvent) => void;
  target?: "_self" | "_blank" | "_parent" | "_top";
  /** Override the auto-applied `noopener noreferrer` when `target="_blank"`. */
  rel?: string;
  /** Visual variant. `secondary` = outline; default is the lime pill. */
  variant?: "primary" | "secondary";
}

/**
 * Synchronous storage adapter for dismissal persistence. The package never
 * touches storage itself — pass this in if you want dismissals remembered.
 *
 * The shape matches the Web Storage API (`getItem`/`setItem`/`removeItem`),
 * so `window.localStorage`, `window.sessionStorage`, or any object that
 * implements those three methods can be passed directly.
 */
export interface StorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem?(key: string): void;
}

/**
 * Metadata about an ad, passed to every callback. Use `id` to identify it
 * in your analytics; `type` distinguishes the component (`"CustomBanner"`,
 * `"BannerAd"`, `"BrandedBanner"`, `"MediaBanner"`).
 */
export interface AdMeta {
  id: string;
  type: string;
  config?: BannerConfig | undefined;
}

export type OnView = (adMeta: AdMeta) => void;
export type OnClick = (adMeta: AdMeta, event: MouseEvent | KeyboardEvent) => void;
export type OnClose = (adMeta: AdMeta) => void;

/**
 * Serializable config shared across components. Every component also accepts
 * these as direct props; **explicit props always override** values in `config`
 * (per project-description.md §9). Function handlers attach in code.
 */
export interface BannerConfig {
  id?: string;
  title?: string;
  subtitle?: string;
  text?: string;
  eyebrow?: string;
  finePrint?: string;
  cta?: CTA;
  media?: MediaSpec;
  /**
   * Transparent product image used by `BrandedBanner`. Distinct from
   * `media` (which is the richer `MediaBanner` shape supporting video/gif/svg).
   * When both are present, `image` wins for BrandedBanner rendering.
   */
  image?: ImageInput;
  position?: Position;
  size?: SizePreset;
  /** Any CSS width value: `"full"`, `"80%"`, `"600px"`, etc. */
  width?: string;
  theme?: ThemeMode;
  dismissible?: boolean;
  /** Visual layout — used by `BrandedBanner` and `MediaBanner`. */
  layout?: "image-left" | "image-right" | "image-bg";
  brandColors?: BrandColors;
  /** Solid color or gradient for `BannerAd`. */
  bg?: string;
  /** Sticky-position behavior for `top`/`bottom`. */
  sticky?: boolean;
  /** Which corner when `position === "corner"`. */
  corner?: "top-left" | "top-right" | "bottom-left" | "bottom-right";
  /** Edge offset in pixels for corner / custom positioning. */
  offset?: number;
  /** Override the accessible label. Defaults to `"Advertisement"`. */
  ariaLabel?: string;
  /**
   * Entrance / exit animation. `true` picks one from `position` (corner
   * slides in from its corner, sticky bars slide off their edge, inline
   * fades up). `false` disables it. Always skipped under
   * `prefers-reduced-motion`.
   */
  animation?: AnimationInput;
  /** AdChoices-style disclosure badge in the banner corner. */
  badge?: BadgeInput;
  /** Impression / click / cooldown capping. Requires a `storage` adapter. */
  frequency?: FrequencyCap;
  /** Composite side-by-side panels (see `PanelBanner`). */
  panels?: readonly PanelSpec[];
  /** In-banner slideshow frames (see `CarouselBanner`). */
  frames?: readonly BannerConfig[];
  /** Product-grid tiles (see `GridBanner`). */
  items?: readonly GridItem[];
  /**
   * Relative likelihood of being picked by an `<AdSlot pick="weighted">`.
   * Default `1`. A `3` is shown three times as often as a `1`.
   */
  weight?: number;
  /**
   * Makes the whole banner one click target, the way a bought display
   * creative is. Inner CTAs, the close button and the badge keep their own
   * behaviour.
   */
  href?: string;
  /** Target for `href`. `_blank` gets `rel="noopener noreferrer"`. */
  target?: "_self" | "_blank" | "_parent" | "_top";
  /** Advertiser credit line, e.g. `{ name: "Ayne" }`. */
  sponsor?: SponsorSpec;
  /**
   * Reserve the preset's dimensions inline so the banner occupies its final
   * box on the very first paint, before any stylesheet applies.
   * Default `true` — turn it off only if you size the banner yourself.
   */
  reserve?: boolean;
}

// ── Animation ─────────────────────────────────────────

/** Named entrance / exit animations shipped in the stylesheet. */
export type AnimationName =
  | "fade"
  | "fade-up"
  | "fade-down"
  | "slide-up"
  | "slide-down"
  | "slide-left"
  | "slide-right"
  | "zoom"
  | "none";

export interface AnimationSpec {
  /** Animation played on mount. */
  enter?: AnimationName;
  /** Animation played before unmount on dismiss. Defaults to the reverse of `enter`. */
  exit?: AnimationName;
  /** Duration in milliseconds. Default `220` (the `--bba-dur-base` token). */
  duration?: number;
  /** Delay in milliseconds before the entrance plays. Default `0`. */
  delay?: number;
}

/**
 * `true` → animate, picking the entrance from `position`.
 * `false` / `"none"` → never animate.
 * A name or a spec → exactly that.
 * Omitted → animate overlays only (corner ads, sticky bars). Inline
 *   banners stay still: they were already part of the page.
 */
export type AnimationInput = boolean | AnimationName | AnimationSpec;

// ── Disclosure badge ──────────────────────────────────

/**
 * The small corner cluster every ad network renders (the AdChoices "ⓘ ⋮").
 * Here it is first-party and under your control: the info control can link
 * to your own "why am I seeing this" page, and the options control can open
 * your own menu.
 */
export interface AdBadgeSpec {
  /** Short visible label rendered before the icons, e.g. `"Ad"`. */
  text?: string;
  /** Link target for the info control. */
  infoHref?: string;
  /** Click handler for the info control. Combine with or instead of `infoHref`. */
  onInfo?: (event: MouseEvent | KeyboardEvent) => void;
  /** Accessible label for the info control. Default `"Why this ad?"`. */
  infoLabel?: string;
  /** Click handler for the options control. Omit to hide that control. */
  onOptions?: (event: MouseEvent | KeyboardEvent) => void;
  /** Accessible label for the options control. Default `"Ad options"`. */
  optionsLabel?: string;
  /** Which corner the badge docks to. Default `"top-right"`. */
  placement?: "top-right" | "top-left" | "bottom-right" | "bottom-left";
}

/** `true` renders the default badge; an object configures it. */
export type BadgeInput = boolean | AdBadgeSpec;

// ── Frequency capping ────────────────────────────────

/**
 * Limits on how often one ad may be shown. Entirely local: counters live in
 * the `StorageAdapter` you pass, nothing is sent anywhere. All fields are
 * optional and combine with AND — the ad shows only if every rule allows it.
 */
export interface FrequencyCap {
  /** Stop showing after this many impressions (counted on `onView`). */
  maxImpressions?: number;
  /** Stop showing after this many CTA clicks. */
  maxClicks?: number;
  /** Minimum hours between two showings. */
  cooldownHours?: number;
  /** Only start showing from the Nth page view (1 = first view). */
  showAfterVisits?: number;
  /** Hide for this many hours after the visitor dismisses it. */
  hideAfterDismissHours?: number;
  /** Scope counters to `sessionStorage` instead of the given adapter. */
  perSession?: boolean;
}

/** Counter record persisted per ad. Exported for tests and custom tooling. */
export interface FrequencyRecord {
  /** Impressions. */
  i: number;
  /** Clicks. */
  c: number;
  /** Page views that reached this ad. */
  v: number;
  /** Last shown, epoch ms. `0` = never. */
  l: number;
  /** Last dismissed, epoch ms. `0` = never. */
  d: number;
}

// ── Composite panels ─────────────────────────────────

/** Shared fields on every panel of a `PanelBanner`. */
interface PanelBase {
  /** CSS `flex` shorthand for the panel. Default `"1 1 auto"`. */
  flex?: string;
  /** Fixed CSS width — wins over `flex` sizing. */
  width?: string;
  /** Panel background (color or gradient). Lets one strip mix tones. */
  bg?: string;
  /** Draw a hairline divider on the panel's leading edge. */
  divider?: boolean;
  /** Hide this panel below the given breakpoint so narrow strips stay readable. */
  hideBelow?: "sm" | "md" | "lg";
  /** Horizontal alignment of the panel's content. Default `"start"`. */
  align?: "start" | "center" | "end";
  /** Padding override, any CSS padding value. */
  padding?: string;
}

export interface LogoPanel extends PanelBase {
  type: "logo";
  /** Logo image URL. */
  src?: string;
  /** Inline SVG markup, if you'd rather not ship an image request. */
  svg?: string;
  /** Wordmark text rendered beside / instead of the image. */
  text?: string;
  alt?: string;
  /** Rendered logo height in px. Default `28`. */
  height?: number;
}

export interface TextPanel extends PanelBase {
  type: "text";
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  finePrint?: string;
}

export interface MediaPanel extends PanelBase {
  type: "media";
  media: MediaSpec;
}

export interface CTAPanel extends PanelBase {
  type: "cta";
  cta: CTA;
}

export interface NotePanel extends PanelBase {
  type: "note";
  /** Primary line — in the reference layout, the advertiser's name. */
  text: string;
  /** Secondary line, e.g. a domain. Rendered smaller and muted. */
  subtext?: string;
}

/** One segment of a composite strip ad. */
export type PanelSpec = LogoPanel | TextPanel | MediaPanel | CTAPanel | NotePanel;

// ── Class-name escape hatch ────────────────────────────

/**
 * Per-slot class names. Pair with `unstyled` to bring your own design
 * system (Tailwind, CSS Modules, anything) while keeping the structure,
 * accessibility, dismissal, capping and impression tracking.
 */
export interface BannerClassNames {
  root?: string;
  media?: string;
  body?: string;
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  finePrint?: string;
  cta?: string;
  close?: string;
  badge?: string;
  sponsor?: string;
  panel?: string;
  grid?: string;
  tile?: string;
  frame?: string;
  dots?: string;
}

// ── Product grid ───────────────────────────────────────

/** One tile of a `GridBanner` — a product shot with an optional flag. */
export interface GridItem {
  /** Image URL. */
  src: string;
  alt?: string;
  /** Corner flag, e.g. `"NEW"` or `"-30%"`. */
  badge?: string;
  /** Makes this tile its own link. Without it the tile follows the banner. */
  href?: string;
  /** Caption under the tile. */
  label?: string;
  /** Price or secondary line. */
  price?: string;
  /** Intrinsic dimensions — reserve the tile before the image loads. */
  width?: number;
  height?: number;
  /** Maps to CSS `object-fit`. Default `"cover"`. */
  fit?: "contain" | "cover" | "scale-down" | "fill" | "none";
}

// ── Advertiser credit ────────────────────────────────

/**
 * The small "who paid for this" line display ads carry — the "Made by
 * FreeConvert" or bare advertiser name under a creative. Being explicit
 * about whose promotion this is costs one line and is the honest thing to
 * put on an ad.
 */
export interface SponsorSpec {
  /** Advertiser name. */
  name: string;
  /** Small logo shown before the name. */
  logo?: string;
  /** Link for the credit line. */
  href?: string;
  /** Prefix, e.g. `"Made by"` or `"Promoted by"`. Omit for a bare name. */
  prefix?: string;
}

// ── Which ad to show ────────────────────────────────

/**
 * How an `<AdSlot>` chooses which of its `ads` to show **on each page
 * load**. This is separate from `rotate`, which cycles on a timer while
 * the reader is on the page.
 *
 * - `"first"` *(default)* — always the first ad (or `initial`). Predictable.
 * - `"random"` — a different ad on every load, each equally likely.
 * - `"weighted"` — random, biased by each ad's `weight`.
 * - `"sequential"` — the next ad in order on each load, remembered in
 *   `storage`. Gives every ad an even share of impressions; falls back to
 *   `"random"` when no storage adapter is available.
 */
export type PickStrategy = "first" | "random" | "weighted" | "sequential";
