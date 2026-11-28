/**
 * Every component in this package uses React hooks, so the whole public
 * entry is a client module. Without this directive a Next.js App Router
 * page — a Server Component by default — throws the moment it renders a
 * banner, and consumers have to hand-wrap the package themselves.
 */
"use client";

export { VERSION } from "./version";

// Theme
export {
  BannerStyles,
  ThemeProvider,
  injectStyles,
  useResolvedTheme,
  useSystemTheme,
  useTheme,
  type BannerStylesProps,
  type ThemeProviderProps,
} from "./theme";

// Hooks
export {
  useDismiss,
  useFrequencyCap,
  useInjectStyles,
  useInView,
  usePickedIndex,
  useIsomorphicLayoutEffect,
  usePrefersReducedMotion,
  type UseFrequencyCapOptions,
  type UseFrequencyCapResult,
  type UsePickedIndexOptions,
} from "./hooks";

// Primitives
export {
  AdBadge,
  BannerBody,
  BannerCTA,
  BannerClose,
  BannerEyebrow,
  BannerFinePrint,
  BannerMedia,
  BannerSponsor,
  BannerSubtitle,
  BannerTitle,
  CustomBanner,
  SlotContext,
  useSlotContext,
  type AdBadgeProps,
  type BannerCTAProps,
  type BannerSponsorProps,
  type CustomBannerProps,
  type SlotContextValue,
} from "./primitives";

// Components
export {
  AdRail,
  AdSlot,
  BannerAd,
  BannerRotator,
  BrandedBanner,
  CarouselBanner,
  GridBanner,
  MediaBanner,
  PanelBanner,
  type AdRailProps,
  type AdSlotProps,
  type BannerAdProps,
  type BrandedBannerProps,
  type CarouselBannerProps,
  type CycleCompleteMeta,
  type GridBannerProps,
  type MediaBannerProps,
  type PanelBannerProps,
  type RotateOptions,
} from "./components";

// Utils
export {
  cn,
  composeRefs,
  createExpiringStorage,
  createForeverStorage,
  createSessionStorage,
  isAllowedByCap,
  mergeConfigAndProps,
  pickIndex,
  pickRandom,
  pickSequential,
  pickWeighted,
  type ClassValue,
} from "./utils";

// Types
export type {
  AdBadgeSpec,
  AdMeta,
  AnimationInput,
  AnimationName,
  AnimationSpec,
  BadgeInput,
  BannerClassNames,
  BannerConfig,
  BrandColors,
  CTA,
  CTAPanel,
  FrequencyCap,
  FrequencyRecord,
  GridItem,
  ImageInput,
  LogoPanel,
  MediaPanel,
  MediaSpec,
  NotePanel,
  OnClick,
  OnClose,
  OnView,
  PanelSpec,
  PickStrategy,
  Position,
  ResolvedTheme,
  SizePreset,
  SponsorSpec,
  StorageAdapter,
  TextPanel,
  ThemeMode,
} from "./types";
