import { useCallback, useRef, useSyncExternalStore } from "react";
import type { BannerConfig, PickStrategy, StorageAdapter } from "../types/ad";
import { pickIndex, pickKey } from "../utils/pick";

export interface UsePickedIndexOptions {
  ads: readonly BannerConfig[];
  strategy: PickStrategy;
  /** Index for `"first"`, and the answer used while server-rendering. */
  initial?: number;
  storage?: StorageAdapter;
  /** Identifier for the sequential cursor. */
  slotId: string;
  /** Injectable randomness, for tests and seeded picks. */
  random?: () => number;
}

const NOOP = () => () => {};

/**
 * Choose which ad a slot shows on this page load.
 *
 * Server rendering has no business picking at random: the HTML is often
 * cached, and a server choice the client disagrees with is a hydration
 * mismatch. So the server answer is always the deterministic `initial`
 * index, and the real pick is made on the client.
 *
 * `useSyncExternalStore` is what makes that legal — React uses the server
 * snapshot while hydrating and then reconciles to the client's value, with
 * no mismatch warning and no flash of unstyled markup. The pick is cached
 * per list, so re-renders never reshuffle the ad out from under the reader.
 */
export function usePickedIndex({
  ads,
  strategy,
  initial = 0,
  storage,
  slotId,
  random,
}: UsePickedIndexOptions): number {
  const cache = useRef<{ list: readonly BannerConfig[]; value: number } | null>(null);

  const subscribe = useCallback(NOOP, []);

  const getSnapshot = useCallback(() => {
    const cached = cache.current;
    // Identity, not deep equality: a slot given a new array of ads should
    // pick again, but a re-render with the same array must not.
    if (cached && cached.list === ads) return cached.value;
    const value = pickIndex({
      strategy,
      ads,
      initial,
      storage,
      storageKey: pickKey(slotId),
      random,
    });
    cache.current = { list: ads, value };
    return value;
  }, [ads, strategy, initial, storage, slotId, random]);

  const getServerSnapshot = useCallback(
    () => (ads.length === 0 ? -1 : Math.min(Math.max(initial, 0), ads.length - 1)),
    [ads.length, initial],
  );

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
