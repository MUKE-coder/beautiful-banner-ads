import type { BannerConfig, GridItem, PanelSpec } from "beautiful-banner-ads";

/**
 * The inventory for the `/network` page — a pool of creatives per slot, the
 * way a site with several house advertisers actually has it. The slot picks
 * one per page load, so reloading shows a different ad.
 */

export const STORE_TILES: GridItem[] = [
  { src: "/tiles/speaker.svg", alt: "Portable speaker", badge: "NEW", width: 300, height: 300 },
  { src: "/tiles/powerbank.svg", alt: "Magnetic power bank", badge: "NEW", width: 300, height: 300 },
  { src: "/tiles/charger.svg", alt: "Battery charger", width: 300, height: 300 },
  { src: "/tiles/lamp.svg", alt: "Mood lamp", badge: "NEW", width: 300, height: 300 },
  { src: "/tiles/glasses.svg", alt: "Smart glasses", width: 300, height: 300 },
  { src: "/tiles/mount.svg", alt: "Phone mount", width: 300, height: 300 },
];

export const GADGET_TILES: GridItem[] = [
  { src: "/tiles/duffel.svg", alt: "Travel duffel", badge: "NEW", width: 300, height: 300 },
  { src: "/tiles/earbuds.svg", alt: "Earbuds", width: 300, height: 300 },
  { src: "/tiles/mount.svg", alt: "Phone mount", badge: "NEW", width: 300, height: 300 },
  { src: "/tiles/glasses.svg", alt: "Smart glasses", width: 300, height: 300 },
];

/** Left rail pool: three very different creatives competing for one slot. */
export const LEFT_RAIL_POOL: BannerConfig[] = [
  {
    id: "rail-store-grid",
    title: "Shop Online Today",
    items: STORE_TILES,
    href: "https://jb.desishub.com/shop",
    sponsor: { name: "Ayne" },
    size: "halfpage",
    badge: true,
    weight: 3,
  },
  {
    id: "rail-propdf",
    eyebrow: "ProPDF",
    title: "Every PDF tool you need. Free.",
    subtitle: "100+ tools to edit, merge, sign and convert. No account needed.",
    image: { src: "/product-cutout.svg", alt: "", width: 260, height: 260 },
    cta: { label: "Try it now", href: "https://jb.desishub.com/tools" },
    sponsor: { name: "Desishub", prefix: "Made by" },
    brandColors: { bg: "#D6204A", primary: "#B81840", accent: "#FFFFFF", text: "#FFF5F7" },
    size: "halfpage",
    layout: "image-bg",
    badge: true,
    weight: 2,
  },
  {
    id: "rail-pocket",
    eyebrow: "Pocket Broker",
    title: "Game on.",
    subtitle: "Track every position from your phone.",
    image: { src: "/product-cutout.svg", alt: "", width: 260, height: 260 },
    cta: { label: "Try now", href: "https://jb.desishub.com/app" },
    brandColors: { bg: "#1035D6", primary: "#2B4BEF", accent: "#C8F169" },
    size: "halfpage",
    layout: "image-bg",
    badge: true,
    weight: 1,
  },
];

/** Right rail pool: the catalogue grids. */
export const RIGHT_RAIL_POOL: BannerConfig[] = [
  {
    id: "rail-gadgets",
    title: "Browse Our Gadgets",
    items: GADGET_TILES,
    href: "https://jb.desishub.com/shop",
    sponsor: { name: "Ayne" },
    size: "medium-rectangle",
    badge: true,
  },
  {
    id: "rail-electronics",
    title: "High-Quality Electronics",
    items: STORE_TILES.slice(0, 4),
    href: "https://jb.desishub.com/shop",
    sponsor: { name: "Ayne" },
    size: "medium-rectangle",
    badge: true,
  },
];

/** Top strip pool: a text deal, a composite strip and an image-only creative. */
export const TOP_STRIP_POOL: BannerConfig[] = [
  {
    id: "strip-contabo",
    eyebrow: "Contabo",
    title: "20% off 2-year VPS contracts",
    cta: { label: "Open", href: "https://jb.desishub.com/hosting" },
    size: "leaderboard-728",
    badge: { text: "Ad", infoHref: "/why-these-ads" },
    weight: 2,
  },
  {
    id: "strip-hyper3d",
    eyebrow: "Launch",
    title: "Hyper3D AI Rigging",
    subtitle: "Rig, refine, animate. Upload your own closed-mesh models.",
    cta: { label: "Open", href: "https://jb.desishub.com/3d" },
    bg: "brand",
    size: "leaderboard-728",
    badge: { text: "Ad", infoHref: "/why-these-ads" },
    sponsor: { name: "Desishub", prefix: "Made by" },
    weight: 1,
  },
];

/** The composite strip, kept separate because it is panel-shaped. */
export const STRIP_PANELS: PanelSpec[] = [
  { type: "logo", src: "/logo-mark.svg", alt: "Desishub", height: 28, width: "170px", align: "center" },
  {
    type: "text",
    title: "Fix any image in seconds",
    subtitle: "Enhance, edit and transform images with smart AI tools.",
    flex: "1 1 auto",
  },
  { type: "cta", cta: { label: "Open ClipSnap", href: "https://jb.desishub.com/tools" }, width: "190px", align: "center" },
];
