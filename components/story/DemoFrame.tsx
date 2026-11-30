"use client";

import { useEffect, useRef, useState } from "react";
import type { ProjectDemo } from "@/content/projects";
import { FRAME_SANDBOX } from "@/components/stage1/projects/frame";
import {
  attachProductDemo,
  greetProductDemo,
  useProductDemo,
} from "@/lib/product-demo";

/**
 * A project's own demo player (its /embed/demo route). Unlike a plain live
 * frame it fades in on the embed's `ready` message, not on the load event: a
 * blocked or missing embed still fires `load`, and must leave the poster
 * showing. Without `ready` the poster simply stays.
 *
 * No referrerPolicy here: the embed checks who is framing it.
 *
 * Used on the foldable's inner screen and, in the compact layout, inline in
 * the page. Only one is ever mounted (the demo store holds one iframe).
 */
export function DemoFrame({
  demo,
  title,
  className,
  variant = "phone",
}: {
  demo: ProjectDemo;
  title: string;
  className?: string;
  /** "phone": the bare player. "tour": scene tabs, for touch (compact layout). */
  variant?: "phone" | "tour";
}) {
  const ref = useRef<HTMLIFrameElement>(null);
  const { ready } = useProductDemo();
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    const frame = ref.current;
    if (!frame) return;
    return attachProductDemo(frame, demo.origin);
  }, [demo.origin]);

  // The first scene has painted; let it settle, then fade it over the poster.
  useEffect(() => {
    if (!ready) return;
    const timer = window.setTimeout(() => setSettled(true), 250);
    return () => {
      window.clearTimeout(timer);
      setSettled(false);
    };
  }, [ready]);
  const shown = ready && settled;

  return (
    <iframe
      ref={ref}
      className={className}
      src={variant === "tour" ? demo.tourUrl : demo.phoneUrl}
      title={title}
      sandbox={FRAME_SANDBOX}
      tabIndex={-1}
      onLoad={greetProductDemo}
      // Runtime value: the fade-in once the embed reports ready.
      style={{ opacity: shown ? 1 : 0 }}
    />
  );
}
