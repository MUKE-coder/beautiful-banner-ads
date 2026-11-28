import type { BannerConfig, PanelSpec } from "beautiful-banner-ads";

/**
 * Ad definitions for the harness, kept as plain serializable config — the
 * same shape you would load from a CMS or a JSON file. No functions here,
 * so every one of these can round-trip through `JSON.stringify`.
 */

/** The composite top strip: brand mark → message → product shot → credit. */
export const LEADERBOARD_PANELS: PanelSpec[] = [
  {
    type: "logo",
    src: "/logo-mark.svg",
    alt: "Desishub",
    height: 30,
    width: "190px",
    align: "center",
  },
  {
    type: "text",
    title: "Build, brand, and back your business.",
    subtitle: "Full-stack apps, shipped in weeks.",
    flex: "1 1 auto",
  },
  {
    type: "media",
    media: {
      type: "image",
      src: "/screenshot-site.svg",
      alt: "Client website built by Desishub",
      width: 320,
      height: 180,
    },
    width: "230px",
    hideBelow: "md",
  },
  {
    type: "note",
    text: "Ricardo de Tomás",
    subtext: "9lives.es",
    width: "170px",
    divider: true,
    hideBelow: "lg",
  },
];

/** Left half-page unit (300×600), the tall one in the reference layout. */
export const HALFPAGE_AD: BannerConfig = {
  id: "halfpage-email",
  eyebrow: "Professional email",
  title: "Get email that looks as professional as your business is.",
  subtitle: "Custom domain, zero setup, 5 minutes.",
  image: { src: "/product-cutout.svg", alt: "", width: 260, height: 260 },
  cta: { label: "Set it up", href: "https://jb.desishub.com/email" },
  finePrint: "Free for the first 30 days.",
  size: "halfpage",
  layout: "image-bg",
  badge: { text: "Ad", infoHref: "/why-these-ads" },
};

/** The two stacked rectangles in the right rail (300×250). */
export const RECTANGLE_ADS: BannerConfig[] = [
  {
    id: "rect-course",
    eyebrow: "New cohort",
    title: "Next.js, properly.",
    subtitle: "Eight weeks, one real product, shipped.",
    cta: { label: "Join the cohort", href: "https://jb.desishub.com/courses" },
    size: "medium-rectangle",
    badge: true,
  },
  {
    id: "rect-template",
    eyebrow: "Template",
    title: "An admin panel you won't rebuild.",
    subtitle: "Auth, roles, billing, audit log.",
    cta: { label: "See the demo", href: "https://jb.desishub.com/templates" },
    size: "medium-rectangle",
    bg: "brand",
    badge: true,
  },
];

/** One unit, three messages — the in-banner slideshow. */
export const CAROUSEL_FRAMES: BannerConfig[] = [
  {
    id: "frame-build",
    eyebrow: "Services",
    title: "We build the thing you keep postponing.",
    subtitle: "Scoped in a week, shipped in six.",
    cta: { label: "Book a call", href: "https://jb.desishub.com/contact" },
  },
  {
    id: "frame-learn",
    eyebrow: "Training",
    title: "Learn the stack we actually ship with.",
    subtitle: "Next.js, Postgres, and the boring parts that matter.",
    cta: { label: "Browse courses", href: "https://jb.desishub.com/courses" },
  },
  {
    id: "frame-hire",
    eyebrow: "Hiring",
    title: "We're taking two more clients this quarter.",
    subtitle: "Fixed scope, fixed price, no retainer.",
    cta: { label: "Check availability", href: "https://jb.desishub.com/contact" },
  },
];

/** Rotating sidebar set, used on the gallery page. */
export const ROTATING_ADS: BannerConfig[] = [
  { id: "rot-1", title: "Ship your SaaS this month.", cta: { label: "Start", href: "#" } },
  { id: "rot-2", title: "Stop rebuilding auth.", cta: { label: "Steal ours", href: "#" } },
  { id: "rot-3", title: "Your landing page is slow.", cta: { label: "Fix it", href: "#" } },
];
