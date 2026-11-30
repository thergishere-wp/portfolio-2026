"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { projects, projectsAct, type Project } from "@/content/projects";
import { DemoFrame } from "@/components/story/DemoFrame";
import { cn } from "@/lib/cn";
import { setProductDemoActive, useProductDemo } from "@/lib/product-demo";
import { useNear } from "@/lib/useNear";
import styles from "./mobile.module.css";

const STATUS: Record<Project["status"], string> = {
  production: "In production",
  live: "Live",
};

/**
 * Kai-Flo's live demo, inline. It is a poster until the person taps Play, so
 * nothing from kaiflo.app loads (or can scroll-trap) on its own; then the
 * embed's tour mounts in the same box and the poster fades once it is ready.
 */
function LiveDemo({ project }: { project: Project }) {
  const { demo } = project;
  const boxRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const onScreen = useNear(boxRef, "0px", false);
  const { ready, scene } = useProductDemo();

  // Pause while it is off screen, play while it is seen.
  useEffect(() => {
    if (!playing) return;
    setProductDemoActive(onScreen);
    return () => setProductDemoActive(false);
  }, [playing, onScreen]);

  if (!demo || !project.shot) return null;

  return (
    <div className={styles.demoBlock}>
      <div ref={boxRef} className={styles.demo}>
        <Image
          className={styles.demoPoster}
          src={`/shots/${project.id}-fold.jpg`}
          alt={`${project.name}, a screen from the live product`}
          width={1024}
          height={762}
          sizes="(max-width: 640px) 92vw, 560px"
        />
        {playing ? (
          <DemoFrame
            demo={demo}
            variant="tour"
            title={`${project.name} live demo`}
            className={styles.demoFrame}
          />
        ) : (
          <button
            type="button"
            className={styles.play}
            onClick={() => setPlaying(true)}
            aria-label={`Play the ${project.name} live demo`}
          >
            <span className={styles.playDot} aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5.5v13l11-6.5-11-6.5Z" />
              </svg>
            </span>
            Play live demo
          </button>
        )}
      </div>
      <div className={styles.demoMeta}>
        <span>
          <i aria-hidden="true" data-live={playing && ready ? "on" : "off"} />
          {playing ? (ready && scene ? `Live demo · ${scene.label}` : "Loading the demo…") : "Live demo · fictional data"}
        </span>
        {playing ? (
          <button type="button" className={styles.linkBtn} onClick={() => setPlaying(false)}>
            Close demo
          </button>
        ) : null}
      </div>
    </div>
  );
}

/** Each project as a card: the real product, its details and a link out. */
export function MobileWork() {
  return (
    <section data-section="work" aria-labelledby="m-work" className={styles.work}>
      <div className={styles.wrap}>
        <p className="eyebrow" data-reveal>
          {projectsAct.eyebrow}
        </p>
        <h2 id="m-work" className={cn("h-serif", styles.h2, styles.h2Big)} data-reveal>
          {projectsAct.title}
        </h2>
        <ol className={styles.cards}>
          {projects.map((project) => (
            <li key={project.id} className={cn("mwin", styles.project)} data-reveal>
              {project.demo ? (
                <LiveDemo project={project} />
              ) : project.shot ? (
                <a
                  className={styles.shotLink}
                  href={project.liveUrl ?? undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${project.domain} in a new tab`}
                  tabIndex={-1}
                >
                  <Image
                    className={styles.shot}
                    src={project.shot}
                    alt={`${project.name} home page`}
                    width={1440}
                    height={900}
                    sizes="(max-width: 640px) 92vw, 560px"
                  />
                </a>
              ) : null}
              <div className={styles.projectBody}>
                <div className={styles.projectHead}>
                  <h3>{project.name}</h3>
                  <span className={cn(styles.badge, project.status === "production" && styles.badgeOn)}>
                    {STATUS[project.status]}
                  </span>
                </div>
                <p className={styles.overview}>{project.overview}</p>
                {project.stats ? (
                  <dl className={styles.stats}>
                    {project.stats.map((stat) => (
                      <div key={stat.label}>
                        <dt>{stat.value}</dt>
                        <dd>{stat.label}</dd>
                      </div>
                    ))}
                  </dl>
                ) : null}
                <ul className={styles.pills}>
                  {project.tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
                {project.viewerNote ? <p className={styles.fine}>{project.viewerNote}</p> : null}
                {project.liveUrl ? (
                  <a
                    className={styles.button}
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Visit {project.domain}
                    <span aria-hidden="true"> ↗</span>
                  </a>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
