"use client";

import { useEffect } from "react";
import { usePrefersReducedMotion } from "@/lib/useReducedMotion";
import { MobileAbout } from "./MobileAbout";
import { MobileActivity } from "./MobileActivity";
import { MobileContact } from "./MobileContact";
import { MobileHeader } from "./MobileHeader";
import { MobileWork } from "./MobileWork";
import styles from "./mobile.module.css";

/**
 * The phone layout: a normal page that scrolls natively (no pin, no smooth
 * scroll library, no 3D). Sections reveal as they arrive with one
 * IntersectionObserver; with reduced motion they are simply there.
 */
export function MobileStage() {
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const items = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (reduced || typeof IntersectionObserver === "undefined") {
      items.forEach((item) => item.setAttribute("data-in", ""));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute("data-in", "");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, [reduced]);

  return (
    <div id="stage1" className={styles.stage} data-mobile-stage>
      <MobileHeader />
      <MobileAbout />
      <MobileWork />
      <MobileActivity />
      <MobileContact />
    </div>
  );
}
