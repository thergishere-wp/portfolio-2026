"use client";

import { useRef } from "react";
import { fallbackRepos } from "@/content/repos-fallback";
import { RepoRow } from "@/components/stage3/ReposWindow";
import type { FeedStatus } from "@/components/stage3/screen/ActivityFeed";
import { SummaryScreen } from "@/components/stage3/screen/SummaryScreen";
import { cn } from "@/lib/cn";
import { startGithubPolling, useGithub } from "@/lib/github-store";
import { useEffect } from "react";
import { useNow } from "@/lib/time";
import { useNear } from "@/lib/useNear";
import styles from "./mobile.module.css";

/** "Screen Time for code" and the repository list, in the page. */
export function MobileActivity() {
  const { activity, repos: payload, unreachable } = useGithub();
  const now = useNow();
  const boxRef = useRef<HTMLDivElement>(null);
  const near = useNear(boxRef, "300px 0px", true);
  const seen = useNear(boxRef, "-80px 0px", true);

  // Polls GitHub from when the section is near, not on page load.
  useEffect(() => (near ? startGithubPolling() : undefined), [near]);

  const status: FeedStatus = activity ? "ready" : unreachable ? "unreachable" : "loading";
  const live = payload && payload.configured && payload.repos.length > 0 ? payload.repos : null;
  const loading = payload === null && !unreachable;
  const repos = live ?? (loading ? null : fallbackRepos);

  return (
    <section data-section="activity" aria-labelledby="m-act" className={styles.activity}>
      <div className={styles.wrap}>
        <p className="eyebrow" data-reveal>
          06 — Activity
        </p>
        <h2 id="m-act" className={cn("h-serif", styles.h2, styles.h2Big)} data-reveal>
          Screen time, <em>for code.</em>
        </h2>
        <div ref={boxRef} className={styles.summary} data-reveal>
          <SummaryScreen
            layout="flow"
            status={status}
            commits={activity?.commits ?? []}
            viewed={seen}
          />
        </div>

        <h3 className={cn("h-serif", styles.h3)} data-reveal>
          What I&apos;m <em>building.</em>
        </h3>
        <ul className={styles.repos} aria-busy={loading}>
          {repos ? (
            <>
              {repos.slice(0, 6).map((repo) => (
                <RepoRow key={repo.name} repo={repo} now={now} />
              ))}
              {!live ? (
                <li className={styles.fine}>
                  Live GitHub data isn&apos;t available right now: a selection of public repositories.
                </li>
              ) : null}
            </>
          ) : (
            Array.from({ length: 3 }, (_, i) => <li key={i} className={styles.skel} aria-hidden="true" />)
          )}
        </ul>
        <a
          className={styles.button}
          href="https://github.com/thergishere-wp"
          target="_blank"
          rel="noopener noreferrer"
        >
          All repositories on GitHub<span aria-hidden="true"> ↗</span>
        </a>
      </div>
    </section>
  );
}
