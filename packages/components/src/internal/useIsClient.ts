import { useSyncExternalStore } from "react";

const subscribeToNothing = () => () => {};

/**
 * False on the server and while the client is hydrating, true from the first render after it: what lets a
 * component leave out anything the server couldn't have drawn, so its first client render matches the server's.
 */
export function useIsClient(): boolean {
  return useSyncExternalStore(subscribeToNothing, () => true, () => false);
}
