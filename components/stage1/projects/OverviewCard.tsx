"use client";

import type { Project } from "@/content/projects";
import { cn } from "@/lib/cn";
import { useProductDemo } from "@/lib/product-demo";
import styles from "./ProjectsAct.module.css";

/**
 * The floating glass card with a project's overview and stack. There is one
 * card for the whole act: the step shows and hides it, and a new project only
 * swaps what is inside (the body is keyed, so it fades in again).
 */
export function OverviewCard({ project }: { project: Project }) {
  return (
    <div className={cn("glass", styles.minic)} data-minic>
      <div key={project.id} className={styles.mincBody}>
        <p className="eyebrow">Overview</p>
        <p>{project.overview}</p>
        <div className={styles.tags}>
          {project.tags.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
        {project.demo && project.liveUrl ? (
          <DemoCaption liveUrl={project.liveUrl} domain={project.domain} />
        ) : null}
      </div>
    </div>
  );
}

/**
 * What the phone's demo is showing right now, plus a plain link to the real
 * site (also the fallback if the demo never loads). Only scenes the embed
 * reports as Live are called a live demo; anything else carries its own
 * status, so an unfinished scene is never presented as shipped.
 */
function DemoCaption({ liveUrl, domain }: { liveUrl: string; domain: string }) {
  const { ready, scene, scenes } = useProductDemo();
  const status = scene ? scenes.find((item) => item.id === scene.id)?.status : undefined;
  const lead = status && status !== "Live" ? status : "Live demo";
  return (
    <p className={styles.demoLine}>
      {ready && scene ? (
        <span aria-live="polite">
          {lead} · {scene.label}
        </span>
      ) : null}
      <a href={liveUrl} target="_blank" rel="noopener noreferrer">
        Open {domain} ↗
      </a>
    </p>
  );
}
