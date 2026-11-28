import {
  Children,
  Fragment,
  isValidElement,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { useInjectStyles } from "../hooks/useInjectStyles";
import { usePickedIndex } from "../hooks/usePickedIndex";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { SlotContext, type SlotContextValue } from "../primitives/slot-context";
import type {
  AdMeta,
  AnimationInput,
  BannerClassNames,
  BannerConfig,
  PickStrategy,
  Position,
  SizePreset,
  StorageAdapter,
} from "../types/ad";
import type { ThemeMode } from "../types/theme";
import { cn } from "../utils/cn";
import { computeLayout, type Corner } from "../utils/layout";
import { getReservationStyle } from "../utils/size-presets";
import { BannerAd } from "./BannerAd";

export interface RotateOptions {
  /** Time between rotations, in milliseconds. */
  interval: number;
  /** Pause auto-advance when the user hovers over the slot. */
  pauseOnHover?: boolean;
  /** Pick the next ad randomly instead of cycling in order. */
  random?: boolean;
  /**
   * Visual transition between ads. Default `"fade"`; `"none"` swaps
   * instantly. Ignored under `prefers-reduced-motion`.
   */
  transition?: "fade" | "none";
}

/**
 * Metadata fired once per full pass through `ads`. `lastAd` is the config
 * that just finished its display window; `nextAd` is the one about to mount.
 * For random rotation, `cycleCount` is not tracked — the callback never fires.
 */
export interface CycleCompleteMeta {
  /** How many full cycles have completed (1-based). */
  cycleCount: number;
  /** The ad that just finished displaying. */
  lastAd: AdMeta;
  /** The ad about to mount. Same as `lastAd` if rotation is paused. */
  nextAd?: AdMeta;
  /** Position context at the moment of cycle completion. */
  position: { corner?: Corner; offset?: number };
}

export interface AdSlotProps {
  /** Single ad configuration. Use this OR `children` OR `ads`. */
  ad?: BannerConfig;
  /** Multiple ads. When `rotate` is set, the slot cycles through them. */
  ads?: readonly BannerConfig[];
  /** Initial index. Default `0`. */
  initial?: number;
  /**
   * Which ad to show **on this page load**: `"first"` (default),
   * `"random"`, `"weighted"` (by each ad's `weight`), or `"sequential"`
   * (the next one each load, remembered in `storage`).
   *
   * This is the thing an ad server does that `rotate` does not: a visitor
   * who reloads sees a different creative, without anything moving while
   * they read. The two compose — pick on load, then cycle on a timer.
   *
   * The choice is made on the client, so server-rendered HTML stays
   * cacheable: the server always renders `initial`.
   */
  pick?: PickStrategy;
  /**
   * Identifies this slot's sequential cursor in storage. Defaults to the
   * ids of its ads, so two different slots keep separate cursors.
   */
  id?: string;
  /**
   * Randomness source for `"random"` / `"weighted"`. Pass a seeded
   * generator to make the choice reproducible in tests or screenshots.
   */
  random?: () => number;
  /** Opt-in rotation. Off by default (static = show the first ad). */
  rotate?: RotateOptions;
  /** Position rules — same shape as `CustomBanner` props. */
  position?: Position;
  sticky?: boolean;
  /**
   * A single corner, or an array of corners. When an array is given the
   * slot advances to the next corner after every full pass through `ads`,
   * synced to AdSlot's internal rotation timer (no external `setInterval`
   * needed, no drift possible).
   */
  corner?: Corner | readonly Corner[];
  offset?: number;
  width?: string;
  /**
   * Storage adapter applied to every child ad's dismissal. Per-ad `config`
   * cannot carry a function, so this is the standard way to share one
   * adapter (e.g. `createExpiringStorage({ days: 7 })`) across a rotating
   * slot of self-promo banners. Cascades to children-as-function renderers
   * through context as well.
   */
  storage?: StorageAdapter;
  /**
   * Optional namespace prefix. When set, each child ad's dismiss key
   * becomes `${storageKey}:bba-dismissed:${ad.id}` — useful when one app
   * has multiple slots writing to the same `localStorage`.
   */
  storageKey?: string;
  /**
   * Slot-level default for `dismissible`. Each ad's `config.dismissible`
   * still wins per-ad — so you can set `dismissible` once on the slot and
   * mark a specific ad `dismissible: false` to make it permanent.
   */
  dismissible?: boolean;
  /**
   * Slot-level default for `layout`. Cascades into every child ad's config
   * unless the ad sets its own. Useful when one rotating slot of
   * `BrandedBanner` ads should all use the same layout (e.g. `"image-right"`).
   */
  layout?: "image-left" | "image-right" | "image-bg";
  /** Slot-level default for `size`. Per-ad `config.size` still wins. */
  size?: SizePreset;
  /** Slot-level default for `theme`. Per-ad `config.theme` still wins. */
  theme?: ThemeMode;
  /** Cascaded `unstyled` flag for every ad in the slot. */
  unstyled?: boolean;
  /** Cascaded per-slot class names for every ad in the slot. */
  classNames?: BannerClassNames;
  /**
   * Reserve the slot's box from the size preset so the surrounding page
   * never reflows when an ad mounts, swaps or is dismissed. Default `true`.
   */
  reserve?: boolean;
  /**
   * Fires once each time rotation wraps from the last ad back to the first.
   * Useful for analytics ("how many cycles did this reader see?") or for
   * mirroring AdSlot's cycle tick in your own UI without a racing
   * `setInterval`. Not fired for random rotation (no defined cycle).
   */
  onCycleComplete?: (meta: CycleCompleteMeta) => void;
  /** Fires when every ad in the slot has been dismissed. */
  onExhausted?: () => void;
  className?: string;
  style?: CSSProperties;
  /**
   * Either:
   *  - A render function `(config, index) => ReactNode` used when `ads` is given.
   *    Receives a config already merged with the slot's cascaded defaults
   *    (`dismissible`, `width`, `layout`, `size`, `theme`).
   *  - A single banner element (`<BannerAd …/>`) when neither `ad` nor `ads` is set.
   */
  children?: ReactNode | ((config: BannerConfig, index: number) => ReactNode);
}

function buildAdMeta(config: BannerConfig, fallbackIndex: number): AdMeta {
  return {
    id: config.id ?? `idx-${fallbackIndex}`,
    type: "Ad",
    config,
  };
}

/** Cascade slot-level defaults into the active config. Per-ad config always wins. */
function cascadeIntoConfig(
  activeConfig: BannerConfig,
  cascade: {
    dismissible?: boolean;
    width?: string;
    layout?: "image-left" | "image-right" | "image-bg";
    size?: SizePreset;
    theme?: ThemeMode;
    animation?: AnimationInput;
  },
): BannerConfig {
  const patch: Partial<BannerConfig> = {};
  if (cascade.dismissible !== undefined && activeConfig.dismissible === undefined)
    patch.dismissible = cascade.dismissible;
  if (cascade.width !== undefined && activeConfig.width === undefined)
    patch.width = cascade.width;
  if (cascade.layout !== undefined && activeConfig.layout === undefined)
    patch.layout = cascade.layout;
  if (cascade.size !== undefined && activeConfig.size === undefined)
    patch.size = cascade.size;
  if (cascade.theme !== undefined && activeConfig.theme === undefined)
    patch.theme = cascade.theme;
  if (cascade.animation !== undefined && activeConfig.animation === undefined)
    patch.animation = cascade.animation;
  return Object.keys(patch).length === 0 ? activeConfig : { ...activeConfig, ...patch };
}

export function AdSlot(props: AdSlotProps) {
  const {
    ad,
    ads,
    initial = 0,
    pick = "first",
    id: slotIdProp,
    random,
    rotate,
    position,
    sticky,
    corner,
    offset,
    width,
    storage,
    storageKey,
    dismissible,
    layout,
    size,
    theme,
    unstyled,
    classNames,
    reserve,
    onCycleComplete,
    onExhausted,
    className,
    style,
    children,
  } = props;

  const reducedMotion = usePrefersReducedMotion();
  const [index, setIndex] = useState(initial);
  const [cycleCount, setCycleCount] = useState(0);
  const [isHovering, setIsHovering] = useState(false);
  const [dismissedIds, setDismissedIds] = useState<readonly string[]>([]);

  // Refs avoid stale closures inside the rotation `setInterval` AND keep the
  // effect from re-running every time a callback identity changes. Side
  // effects live outside the `setIndex` updater so React Strict Mode's
  // double-invoke of updaters can't fire the callback twice per tick.
  const onCycleCompleteRef = useRef(onCycleComplete);
  const onExhaustedRef = useRef(onExhausted);
  const cycleCountRef = useRef(0);
  const indexRef = useRef(initial);
  useEffect(() => {
    onCycleCompleteRef.current = onCycleComplete;
    onExhaustedRef.current = onExhausted;
  });
  useEffect(() => {
    indexRef.current = index;
  }, [index]);

  useInjectStyles(!unstyled);

  const list = useMemo(() => ads ?? (ad ? [ad] : undefined), [ads, ad]);

  const emptyList = useMemo<readonly BannerConfig[]>(() => [], []);
  const slotId = useMemo(
    () =>
      slotIdProp ??
      (list ? list.map((entry, i) => entry.id ?? `idx-${i}`).join("|") : "empty"),
    [slotIdProp, list],
  );
  const picked = usePickedIndex({
    ads: list ?? emptyList,
    strategy: pick,
    initial,
    storage,
    slotId,
    random,
  });

  // The picked ad only becomes the shown ad until the reader (or the
  // rotation timer) moves the slot on; after that, re-picking would yank
  // the ad they are looking at.
  // Which index is actually on screen. Updated during render, read by the
  // effects that keep the rotation cursor honest.
  const displayIndexRef = useRef(initial);
  const movedRef = useRef(false);
  useEffect(() => {
    if (movedRef.current) return;
    if (picked < 0 || picked === indexRef.current) return;
    indexRef.current = picked;
    // Keep the "what is on screen" ref in step too: the dismissal resync
    // effect below runs after this one off the same render and would
    // otherwise read a stale value and pull the slot back to the old ad.
    displayIndexRef.current = picked;
    setIndex(picked);
  }, [picked]);

  const identityAt = useCallback(
    (i: number) => list?.[i]?.id ?? `idx-${i}`,
    [list],
  );

  const isDismissed = useCallback(
    (i: number) => dismissedIds.includes(identityAt(i)),
    [dismissedIds, identityAt],
  );

  /**
   * Next index that still has a live ad. Returns `-1` when every ad in the
   * slot has been dismissed — without this, a rotating slot cycles back to
   * an ad the visitor already closed and renders an empty frame.
   */
  const nextLiveIndex = useCallback(
    (from: number): number => {
      if (!list || list.length === 0) return -1;
      for (let step = 1; step <= list.length; step++) {
        const candidate = (from + step) % list.length;
        if (!isDismissed(candidate)) return candidate;
      }
      return isDismissed(from) ? -1 : from;
    },
    [list, isDismissed],
  );

  const liveCount = useMemo(
    () => (list ? list.filter((_, i) => !isDismissed(i)).length : 0),
    [list, isDismissed],
  );

  const handleAdDismissed = useCallback((adId: string) => {
    movedRef.current = true;
    setDismissedIds((current) =>
      current.includes(adId) ? current : [...current, adId],
    );
  }, []);

  useEffect(() => {
    if (list && list.length > 0 && liveCount === 0) onExhaustedRef.current?.();
  }, [list, liveCount]);

  // Resolve corner: array form advances with cycleCount; single value passes through.
  const cornerArray = useMemo<readonly Corner[] | undefined>(
    () => (Array.isArray(corner) ? (corner as readonly Corner[]) : undefined),
    [corner],
  );
  const resolvedCorner: Corner | undefined = cornerArray
    ? (cornerArray[cycleCount % cornerArray.length] ?? cornerArray[0])
    : (corner as Corner | undefined);

  // Snapshot the resolved position info into a ref so the cycle-complete
  // callback always reports the corner that was active at the wrap moment.
  const positionRef = useRef({ corner: resolvedCorner, offset });
  useEffect(() => {
    positionRef.current = { corner: resolvedCorner, offset };
  });

  const nextLiveIndexRef = useRef(nextLiveIndex);
  useEffect(() => {
    nextLiveIndexRef.current = nextLiveIndex;
  });

  // When a dismissal pushes the slot onto a different ad than `index` names,
  // the rotation cursor has to follow it — otherwise the next tick advances
  // from the dismissed ad and shows its replacement a second time.
  useEffect(() => {
    const shown = displayIndexRef.current;
    if (shown >= 0 && shown !== indexRef.current) {
      indexRef.current = shown;
      setIndex(shown);
    }
    // Re-checked exactly when the displayed ad can have moved: a new
    // cursor, a new dismissal, or a new list.
  }, [index, dismissedIds, list]);

  useEffect(() => {
    if (!list || !rotate || list.length <= 1) return;
    if (reducedMotion) return;
    if (rotate.pauseOnHover && isHovering) return;
    // Nothing to rotate between once the visitor has closed all but one.
    if (liveCount <= 1) return;

    const id = setInterval(() => {
      const i = indexRef.current;

      movedRef.current = true;

      if (rotate.random) {
        // Random rotation has no defined cycle — onCycleComplete is intentionally
        // not fired and corner arrays don't advance.
        const candidates = list
          .map((_, idx) => idx)
          .filter((idx) => idx !== i && !dismissedIds.includes(list[idx]?.id ?? `idx-${idx}`));
        if (candidates.length === 0) return;
        const next = candidates[Math.floor(Math.random() * candidates.length)]!;
        indexRef.current = next;
        setIndex(next);
        return;
      }

      const next = nextLiveIndexRef.current(i);
      if (next === -1 || next === i) return;
      indexRef.current = next;
      setIndex(next);

      // Forward scanning means "we landed on or before where we started" is
      // exactly a wrap — which still holds when dismissed ads are skipped.
      if (next <= i) {
        cycleCountRef.current += 1;
        const newCount = cycleCountRef.current;
        setCycleCount(newCount);
        const meta: CycleCompleteMeta = {
          cycleCount: newCount,
          lastAd: buildAdMeta(list[i]!, i),
          nextAd: buildAdMeta(list[next]!, next),
          position: positionRef.current,
        };
        onCycleCompleteRef.current?.(meta);
      }
    }, rotate.interval);
    return () => clearInterval(id);
  }, [list, rotate, reducedMotion, isHovering, liveCount, dismissedIds]);

  const layoutStyles = computeLayout({
    position,
    sticky,
    corner: resolvedCorner,
    offset,
    width,
  });

  // Reserving the slot's box keeps the page still while ads mount, swap or
  // are dismissed — the hole stays the same size either way.
  const reservation =
    unstyled || reserve === false ? undefined : getReservationStyle(size, { width });

  const transition = rotate?.transition ?? "fade";
  const animate = !!rotate && transition !== "none" && !reducedMotion;

  let content: ReactNode = null;
  if (list && list.length > 0) {
    const bounded = Math.min(index, list.length - 1);
    const safeIndex = isDismissed(bounded) ? nextLiveIndex(bounded) : bounded;
    const activeConfig = safeIndex >= 0 ? list[safeIndex] : undefined;
    displayIndexRef.current = safeIndex;

    if (activeConfig) {
      const adIdentity = identityAt(safeIndex);
      const mergedConfig = cascadeIntoConfig(
        // Pin the identity so dismissal, storage keys and the slot's
        // dismissed list all agree on what this ad is called, even for
        // configs that never set an `id`.
        activeConfig.id ? activeConfig : { ...activeConfig, id: adIdentity },
        {
          dismissible,
          width,
          layout,
          size,
          theme,
          // Rotation reads better as a cross-fade than as whatever entrance
          // the ad would have played on its own.
          ...(animate ? { animation: "fade" as const } : null),
        },
      );

      const resolvedStorageKey = storageKey
        ? `${storageKey}:bba-dismissed:${adIdentity}`
        : undefined;

      const inner =
        typeof children === "function" ? (
          children(mergedConfig, safeIndex)
        ) : (
          <BannerAd
            config={mergedConfig}
            storage={storage}
            storageKey={resolvedStorageKey}
            unstyled={unstyled}
            classNames={classNames}
          />
        );

      // Provide storage, the resolved per-ad storage key, styling cascade
      // and the dismissal callback to any descendant `CustomBanner`, so
      // children-as-function renderers don't have to re-thread them.
      // Per-banner props win.
      const slotValue: SlotContextValue = {
        storage,
        storageKey: resolvedStorageKey,
        unstyled,
        classNames,
        onAdDismissed: handleAdDismissed,
      };

      content = (
        <SlotContext.Provider value={slotValue}>
          {/* Keying by ad identity remounts the banner whenever the slot
              swaps ads. That is what lets a dismissed ad be replaced: the
              banner that was just closed keeps its own "dismissed" state,
              so reusing that instance for the next config would render
              nothing. It also means the incoming banner plays its entrance,
              which is the rotation transition. A Fragment keeps the DOM
              flat — no wrapper to break `display: contents` or the
              sticky/corner positioning of the banner inside. */}
          <Fragment key={adIdentity}>{inner}</Fragment>
        </SlotContext.Provider>
      );
    }
  } else if (children && typeof children !== "function") {
    const onlyChild = Children.only(children);
    content = isValidElement(onlyChild) ? onlyChild : onlyChild;
  }

  const handlers = rotate?.pauseOnHover
    ? {
        onMouseEnter: () => setIsHovering(true),
        onMouseLeave: () => setIsHovering(false),
        onFocus: () => setIsHovering(true),
        onBlur: () => setIsHovering(false),
      }
    : {};

  return (
    <div
      className={cn(!unstyled && "bba-root", !unstyled && "bba-ad-slot", className)}
      style={{ ...reservation, ...layoutStyles.style, ...style }}
      data-bba-rotating={list && rotate ? "true" : undefined}
      {...layoutStyles.dataAttrs}
      {...handlers}
    >
      {content}
    </div>
  );
}
AdSlot.displayName = "AdSlot";

/** Alias — `BannerRotator` is sometimes a clearer name when rotation is the point. */
export const BannerRotator = AdSlot;
