import { useSyncExternalStore } from "react";

function subscribe() {
  return () => {};
}

/** `false` on the server and during hydration; `true` after the client has mounted. */
export function useHydrated() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}