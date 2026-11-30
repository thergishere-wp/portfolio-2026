"use client";

import { useCompact } from "@/lib/useCompact";
import styles from "./Grain.module.css";

/**
 * Fixed film grain over everything. Decorative only. Left out on phones: a
 * full-screen blend layer makes every scroll frame repaint what is under it.
 */
export function Grain() {
  const compact = useCompact();
  if (compact) return null;
  return <div className={styles.grain} aria-hidden="true" data-wide-only />;
}
