import { useSyncExternalStore } from 'react'

const emptySubscribe = () => () => {}

/** True after hydration / on the client; false during SSR. Avoids mount effects. */
export function useIsClient() {
  return useSyncExternalStore(emptySubscribe, () => true, () => false)
}
