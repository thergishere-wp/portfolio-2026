"use client";

import { useSyncExternalStore } from "react";

/**
 * Phones, portrait tablets and narrow windows get their own layout, with
 * ordinary scrolling, instead of the pinned 3D story (which is built for a
 * wide landscape screen). Wide landscape screens, tablets included, keep the
 * story.
 *
 * The same query is inlined in app/layout.tsx so the first paint is already
 * right; keep the two in step.
 */
export const COMPACT_QUERY =
  "(max-width: 899px), (max-aspect-ratio: 9/10) and (max-width: 1199px)";

function subscribe(onChange: () => void): () => void {
  const media = window.matchMedia(COMPACT_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

const getSnapshot = (): boolean => window.matchMedia(COMPACT_QUERY).matches;
// The server cannot know. It renders the wide layout; the inline script in
// app/layout.tsx hides that until this hook has corrected it.
const getServerSnapshot = (): boolean => false;

export function useCompact(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
