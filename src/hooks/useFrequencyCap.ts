import { useCallback, useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import type { FrequencyCap, FrequencyRecord, StorageAdapter } from "../types/ad";
import {
  capNeedsStorage,
  freqKey,
  isAllowedByCap,
  readRecord,
  writeRecord,
} from "../utils/frequency";
import { createSessionStorage } from "../utils/storage";

export interface UseFrequencyCapOptions {
  /** Ad id — used for the counter key. */
  id: string;
  cap?: FrequencyCap;
  /** Where counters live. Without one, capping is inert and the ad always shows. */
  storage?: StorageAdapter;
  /** Override the counter key. Default `bba-freq:${id}`. */
  storageKey?: string;
  enabled?: boolean;
}

export interface UseFrequencyCapResult {
  /** `false` when a rule says this ad has been seen enough. */
  allowed: boolean;
  recordImpression: () => void;
  recordClick: () => void;
  recordDismiss: () => void;
}

const NOOP = () => {};

/**
 * Local, privacy-respecting frequency capping.
 *
 * Counters are kept in the `StorageAdapter` you supply — the package never
 * reaches for storage on its own and never sends anything anywhere. Without
 * an adapter the hook is inert (`allowed: true`), because there is nowhere
 * to remember what the visitor has already seen.
 *
 * The verdict is computed **once per mount** and then frozen: recording an
 * impression must not make the ad vanish from under the reader. The next
 * page load picks up the new counters.
 *
 * As with dismissal, the value is read synchronously on the client via
 * `useSyncExternalStore` (server snapshot: "show"), so a capped ad does not
 * flash before disappearing.
 */
export function useFrequencyCap({
  id,
  cap,
  storage,
  storageKey,
  enabled = true,
}: UseFrequencyCapOptions): UseFrequencyCapResult {
  const active = enabled && capNeedsStorage(cap);

  // `perSession` counters live in sessionStorage, so the cap resets when the
  // tab closes — "at most twice per visit" rather than "per device".
  const sessionStore = useMemo(
    () => (active && cap?.perSession ? createSessionStorage() : undefined),
    [active, cap?.perSession],
  );
  const store = cap?.perSession ? sessionStore : storage;
  const key = storageKey ?? freqKey(id);

  const verdict = useRef<{ key: string; value: boolean } | null>(null);

  const subscribe = useCallback(() => NOOP, []);

  const getSnapshot = useCallback(() => {
    if (!active || !store) return true;
    // Frozen per key: the snapshot must never change because of our own
    // writes, or an ad would disappear the instant it records its own view.
    const cached = verdict.current;
    if (cached && cached.key === key) return cached.value;
    const value = isAllowedByCap(readRecord(store, key), cap);
    verdict.current = { key, value };
    return value;
  }, [active, store, key, cap]);

  const getServerSnapshot = useCallback(() => true, []);

  const allowed = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  // Count this page view once, after the verdict above was taken.
  const countedVisit = useRef<string | null>(null);
  useEffect(() => {
    if (!active || !store) return;
    if (countedVisit.current === key) return;
    countedVisit.current = key;
    const record = readRecord(store, key);
    writeRecord(store, key, { ...record, v: record.v + 1 });
  }, [active, store, key]);

  const bump = useCallback(
    (patch: (record: FrequencyRecord, now: number) => Partial<FrequencyRecord>) => {
      if (!active || !store) return;
      const now = Date.now();
      const record = readRecord(store, key);
      writeRecord(store, key, { ...record, ...patch(record, now) });
    },
    [active, store, key],
  );

  const recordImpression = useCallback(
    () => bump((record, now) => ({ i: record.i + 1, l: now })),
    [bump],
  );

  const recordClick = useCallback(() => bump((record) => ({ c: record.c + 1 })), [bump]);

  const recordDismiss = useCallback(() => bump((_record, now) => ({ d: now })), [bump]);

  return { allowed, recordImpression, recordClick, recordDismiss };
}
