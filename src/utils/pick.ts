import type { BannerConfig, PickStrategy, StorageAdapter } from "../types/ad";

/** Storage key holding the cursor for `pick="sequential"`. */
export const PICK_KEY_PREFIX = "bba-pick:";

export function pickKey(slotId: string): string {
  return `${PICK_KEY_PREFIX}${slotId}`;
}

function weightOf(ad: BannerConfig | undefined): number {
  const w = ad?.weight;
  if (typeof w !== "number" || !Number.isFinite(w) || w <= 0) return 1;
  return w;
}

/**
 * Pick an index out of `ads`, biased by each ad's `weight`.
 *
 * `random` is injectable so the choice can be tested, and so a caller that
 * needs server and client to agree can hand in a seeded generator.
 */
export function pickWeighted(
  ads: readonly BannerConfig[],
  random: () => number = Math.random,
): number {
  if (ads.length === 0) return -1;
  const total = ads.reduce((sum, ad) => sum + weightOf(ad), 0);
  if (total <= 0) return 0;

  let roll = random() * total;
  for (let i = 0; i < ads.length; i++) {
    roll -= weightOf(ads[i]);
    if (roll < 0) return i;
  }
  return ads.length - 1;
}

/** Uniform random index. */
export function pickRandom(
  ads: readonly BannerConfig[],
  random: () => number = Math.random,
): number {
  if (ads.length === 0) return -1;
  return Math.min(Math.floor(random() * ads.length), ads.length - 1);
}

/**
 * Advance a stored cursor so each page load shows the next ad in order.
 *
 * Even distribution without a server: ad 1 this load, ad 2 the next, and
 * so on. Needs somewhere to keep the cursor; without storage the caller
 * should fall back to random.
 */
export function pickSequential(
  ads: readonly BannerConfig[],
  storage: StorageAdapter | undefined,
  key: string,
): number {
  if (ads.length === 0) return -1;
  if (!storage) return pickRandom(ads);

  let previous = -1;
  try {
    const raw = storage.getItem(key);
    const parsed = raw == null ? NaN : Number.parseInt(raw, 10);
    if (Number.isFinite(parsed)) previous = parsed;
  } catch {
    /* unreadable storage — start from the top */
  }

  const next = ((previous + 1) % ads.length + ads.length) % ads.length;

  try {
    storage.setItem(key, String(next));
  } catch {
    /* unwritable storage — the cursor just will not advance */
  }

  return next;
}

export interface PickOptions {
  strategy: PickStrategy;
  ads: readonly BannerConfig[];
  /** Index used by `"first"`, and as the server-side answer for the rest. */
  initial?: number;
  storage?: StorageAdapter;
  /** Key for the sequential cursor. */
  storageKey: string;
  random?: () => number;
}

/**
 * Resolve which ad a slot should show on this page load.
 *
 * The strategies here answer "which creative does this visitor get?",
 * which is a different question from `rotate`'s "what do they see next,
 * while they are still reading?". Real ad slots do both: a pick on load,
 * and sometimes a cycle after it.
 */
export function pickIndex({
  strategy,
  ads,
  initial = 0,
  storage,
  storageKey,
  random,
}: PickOptions): number {
  if (ads.length === 0) return -1;

  switch (strategy) {
    case "random":
      return pickRandom(ads, random);
    case "weighted":
      return pickWeighted(ads, random);
    case "sequential":
      return pickSequential(ads, storage, storageKey);
    case "first":
    default:
      return Math.min(Math.max(initial, 0), ads.length - 1);
  }
}
