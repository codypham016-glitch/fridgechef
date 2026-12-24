import { useRouter, type Href } from 'expo-router';

/** Goes back, or to `fallback` when the screen was opened directly from a link. */
export function useClose(fallback: Href) {
  const router = useRouter();
  return () => (router.canGoBack() ? router.back() : router.replace(fallback));
}
