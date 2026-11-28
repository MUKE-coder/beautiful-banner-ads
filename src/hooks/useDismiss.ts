import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { AdMeta, OnClose, StorageAdapter } from "../types/ad";

interface UseDismissOptions {
  adMeta: AdMeta;
  /** Optional storage adapter. If provided, dismissals persist across reloads. */
  storage?: StorageAdapter;
  /** Storage key. Defaults to `bba-dismissed:${adMeta.id}`. */
  storageKey?: string;
  onClose?: OnClose;
  /** Whether dismissal is allowed at all. */
  enabled?: boolean;
  /**
   * Milliseconds to keep the banner mounted after `dismiss()` so an exit
   * animation can play. `0` unmounts immediately.
   */
  exitDuration?: number;
}

interface UseDismissResult {
  /** The banner should not render. */
  dismissed: boolean;
  /** The banner is playing its exit animation and is about to unmount. */
  exiting: boolean;
  dismiss: () => void;
}

const DISMISSED_VALUE = "1";

function readDismissed(storage: StorageAdapter | undefined, key: string): boolean {
  if (!storage) return false;
  try {
    return storage.getItem(key) === DISMISSED_VALUE;
  } catch {
    /* quota / security errors — treat as "not dismissed" */
    return false;
  }
}

/**
 * Read a persisted dismissal **synchronously on the client**.
 *
 * `useSyncExternalStore` is the right tool here rather than an effect:
 * React uses `getServerSnapshot` while hydrating (so server and client HTML
 * agree) and then re-reads the real value before the browser paints. An
 * effect-based read instead paints the banner, runs, and unmounts it — a
 * visible flash that pushes the rest of the page down and back up.
 *
 * Also listens for cross-tab `storage` events, so dismissing an ad in one
 * tab hides it in the others.
 */
function usePersistedDismissal(
  storage: StorageAdapter | undefined,
  key: string,
  enabled: boolean,
): boolean {
  const cache = useRef<{ key: string; value: boolean; version: number } | null>(null);
  const version = useRef(0);

  const subscribe = useCallback((onChange: () => void) => {
    if (typeof window === "undefined") return () => {};
    const handler = () => {
      version.current += 1;
      onChange();
    };
    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  }, []);

  const getSnapshot = useCallback(() => {
    if (!enabled || !storage) return false;
    const cached = cache.current;
    // The snapshot must be referentially stable between renders or React
    // loops — so only re-read when the key or the storage version changed.
    if (cached && cached.key === key && cached.version === version.current) {
      return cached.value;
    }
    const value = readDismissed(storage, key);
    cache.current = { key, value, version: version.current };
    return value;
  }, [enabled, storage, key]);

  const getServerSnapshot = useCallback(() => false, []);

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/**
 * Manage banner dismissal state with optional persistence.
 *
 * A persisted dismissal is read synchronously during render on the client,
 * so a banner the visitor already closed never flashes on screen. During
 * SSR and hydration the value is `false` (the server cannot read browser
 * storage); React reconciles to the real value before paint.
 */
export function useDismiss({
  adMeta,
  storage,
  storageKey,
  onClose,
  enabled = true,
  exitDuration = 0,
}: UseDismissOptions): UseDismissResult {
  const key = storageKey ?? `bba-dismissed:${adMeta.id}`;
  const persisted = usePersistedDismissal(storage, key, enabled);
  const [phase, setPhase] = useState<"open" | "exiting" | "closed">("open");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  const dismiss = useCallback(() => {
    if (!enabled) return;

    // Persist and notify immediately — analytics should see the click at the
    // moment it happened, not after the exit animation finishes.
    if (storage) {
      try {
        storage.setItem(key, DISMISSED_VALUE);
      } catch {
        /* ignore storage errors */
      }
    }
    onClose?.(adMeta);

    if (exitDuration > 0) {
      setPhase("exiting");
      timerRef.current = setTimeout(() => setPhase("closed"), exitDuration);
    } else {
      setPhase("closed");
    }
  }, [enabled, storage, key, onClose, adMeta, exitDuration]);

  const dismissed = phase === "closed" || (phase === "open" && persisted);

  return { dismissed, exiting: phase === "exiting", dismiss };
}
