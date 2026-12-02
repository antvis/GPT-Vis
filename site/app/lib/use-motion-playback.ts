'use client';

import { useSyncExternalStore } from 'react';

const subscribeVisibility = (notify: () => void) => {
  document.addEventListener('visibilitychange', notify);
  return () => document.removeEventListener('visibilitychange', notify);
};
const pageVisible = () => !document.hidden;
const serverVisible = () => false;
const subscribeReducedMotion = (notify: () => void) => {
  const query = matchMedia('(prefers-reduced-motion: reduce)');
  query.addEventListener('change', notify);
  return () => query.removeEventListener('change', notify);
};
const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Hydrate the same markup as the static export before applying browser preferences. */
export function usePrefersReducedMotion() {
  return useSyncExternalStore(subscribeReducedMotion, prefersReducedMotion, serverVisible);
}

/** Timed product demonstrations stop when the browser tab is in the background. */
export function usePageVisible() {
  return useSyncExternalStore(subscribeVisibility, pageVisible, serverVisible);
}
