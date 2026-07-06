import { useRef, useState } from "react";

/**
 * Like useState, but also keeps a ref in sync *synchronously* the instant the
 * setter is called (not after React's next render). This lets code running
 * outside the render cycle (setInterval callbacks, etc.) always read the
 * latest value via `ref.current` without dealing with stale closures or
 * waiting on React's batching to settle.
 */
export function useSyncedState<T>(initial: T | (() => T)) {
  const [state, setState] = useState<T>(initial);
  const ref = useRef<T>(state);

  const set = (value: T | ((prev: T) => T)) => {
    const next =
      typeof value === "function" ? (value as (prev: T) => T)(ref.current) : value;
    ref.current = next;
    setState(next);
  };

  return [state, set, ref] as const;
}
