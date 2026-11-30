"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { RgMark } from "@/components/chrome/RgMark";
import { cn } from "@/lib/cn";
import { usePrefersReducedMotion } from "@/lib/useReducedMotion";
import styles from "./mobile.module.css";

export const MOBILE_SECTIONS = [
  { id: "about", label: "About" },
  { id: "work", label: "Work" },
  { id: "activity", label: "Activity" },
  { id: "contact", label: "Contact" },
] as const;

type SectionId = (typeof MOBILE_SECTIONS)[number]["id"];

/**
 * The compact layout's fixed top bar: the mark (back to the top) and the four
 * sections. The section being read is underlined; it is found with an
 * IntersectionObserver on a line a little above the middle of the screen.
 */
export function MobileHeader() {
  const reduced = usePrefersReducedMotion();
  const [active, setActive] = useState<SectionId>("about");

  useEffect(() => {
    const sections = MOBILE_SECTIONS.map(({ id }) =>
      document.querySelector<HTMLElement>(`[data-section="${id}"]`),
    ).filter((el): el is HTMLElement => el !== null);
    if (sections.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActive(entry.target.getAttribute("data-section") as SectionId);
          }
        }
      },
      // A line at 40% of the screen height.
      { rootMargin: "-40% 0px -59% 0px" },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  const go = (event: MouseEvent<HTMLAnchorElement>, id: SectionId | "top"): void => {
    event.preventDefault();
    const behavior: ScrollBehavior = reduced ? "auto" : "smooth";
    if (id === "top" || id === "about") {
      window.scrollTo({ top: 0, behavior });
      return;
    }
    document
      .querySelector<HTMLElement>(`[data-section="${id}"]`)
      ?.scrollIntoView({ behavior, block: "start" });
  };

  return (
    <header className={styles.header}>
      <div className={styles.bar}>
        <a
          className={styles.brand}
          href="#top"
          aria-label="Pasindu, back to the top"
          onClick={(event) => go(event, "top")}
        >
          <RgMark className={styles.brandMark} />
        </a>
        <nav className={styles.nav} aria-label="Sections">
          {MOBILE_SECTIONS.map(({ id, label }) => (
            <a
              key={id}
              href={`#${id}`}
              className={cn(styles.navLink, active === id && styles.navOn)}
              aria-current={active === id ? "true" : undefined}
              onClick={(event) => go(event, id)}
            >
              {label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
