import { Fragment } from "react";
import Image from "next/image";
import { ChipIcon } from "@/components/stage1/about/ChipIcon";
import { about, education, journey, menuBar, now, resume, toolkit } from "@/content/about";
import { cn } from "@/lib/cn";
import styles from "./mobile.module.css";

/** Hero, then education, journey, right now, toolkit and the résumé: one column. */
export function MobileAbout() {
  const { portrait } = about;

  return (
    <section data-section="about" aria-label="About" className={styles.about}>
      <div className={cn(styles.wrap, styles.hero)}>
        <div className={styles.heroText}>
          <p className={styles.status} data-reveal>
            <i aria-hidden="true" />
            {menuBar.status}
          </p>
          <p className="eyebrow" data-reveal>
            {about.eyebrow}
          </p>
          <h1 className={cn("h-serif", styles.name)} data-reveal>
            {about.nameFirst}
            <br />
            <em>{about.nameLast}</em>
          </h1>
          <p className={styles.lede} data-reveal>
            {about.lede.map((run, i) =>
              "strong" in run && run.strong ? (
                <strong key={i}>{run.text}</strong>
              ) : (
                <Fragment key={i}>{run.text}</Fragment>
              ),
            )}
          </p>
          <div className={cn("chips", styles.heroChips)} data-reveal>
            {about.chips.map((chip) => (
              <span key={chip.label} className="chip">
                <ChipIcon name={chip.icon} />
                {chip.label}
              </span>
            ))}
          </div>
        </div>
        <figure className={cn("mwin", styles.portrait)} data-reveal>
          <div className="mwin-bar" aria-hidden="true">
            <i />
            <i />
            <i />
            <span className="mwin-title">{portrait.fileName}</span>
          </div>
          <Image
            className={styles.portraitImg}
            src={portrait.src}
            alt={portrait.alt}
            width={portrait.width}
            height={portrait.height}
            sizes="(max-width: 640px) 92vw, 380px"
            priority
          />
          <figcaption className={styles.portraitCap}>
            <span>{portrait.captionLeft}</span>
            <span>{portrait.captionRight}</span>
          </figcaption>
        </figure>
      </div>

      <div className={styles.wrap}>
        {/* Education */}
        <section className={styles.block} aria-labelledby="m-edu">
          <p className="eyebrow" data-reveal>
            {education.eyebrow}
          </p>
          <h2 id="m-edu" className={cn("h-serif", styles.h2)} data-reveal>
            {education.titleLead} <em>{education.titleEmphasis}</em> {education.titleTail}
          </h2>
          <div className={styles.gpa} data-reveal>
            <div className={styles.gpaNum}>
              {education.gpa.value}
              <sup>{education.gpa.unit}</sup>
            </div>
            <p>
              {education.gpaNote[0]}
              <br />
              {education.gpaNote[1]}
            </p>
          </div>
          <div className={styles.stack}>
            {education.items.map((item) => (
              <article key={item.title} className={cn("mwin", styles.card)} data-reveal>
                <div className={styles.cardRow}>
                  <h3>{item.title}</h3>
                  <span className={styles.when}>{item.when}</span>
                </div>
                <p className={styles.where}>{item.where}</p>
                {"tag" in item && item.tag ? <span className={styles.tag}>{item.tag}</span> : null}
              </article>
            ))}
          </div>
        </section>

        {/* Journey */}
        <section className={styles.block} aria-labelledby="m-jour">
          <p className="eyebrow" data-reveal>
            {journey.eyebrow}
          </p>
          <h2 id="m-jour" className={cn("h-serif", styles.h2)} data-reveal>
            {journey.titleLead} <em>{journey.titleEmphasis}</em> {journey.titleTail}
          </h2>
          <p className={styles.note} data-reveal>
            {journey.note}
          </p>
          <ol className={styles.timeline}>
            {journey.items.map((item) => (
              <li key={item.year} className={styles.step} data-reveal>
                <span className={styles.year}>{item.year}</span>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
                {"photo" in item && item.photo ? (
                  <Image
                    className={styles.stepPhoto}
                    src={item.photo.src}
                    alt={item.photo.alt}
                    width={item.photo.width}
                    height={item.photo.height}
                    sizes="(max-width: 640px) 70vw, 300px"
                  />
                ) : null}
              </li>
            ))}
          </ol>
        </section>

        {/* Right now */}
        <section className={styles.block} aria-labelledby="m-now">
          <p className="eyebrow" data-reveal>
            {now.eyebrow}
          </p>
          <h2 id="m-now" className={cn("h-serif", styles.h2)} data-reveal>
            {now.titleLines.map((line, i) => (
              <Fragment key={line}>
                {i === now.emphasisLine ? <em>{line}</em> : line}
                {i < now.titleLines.length - 1 ? " " : null}
              </Fragment>
            ))}
          </h2>
          <div className={styles.stack}>
            {now.roles.map((role) => (
              <article key={role.title} className={cn("mwin", styles.card)} data-reveal>
                <h3>{role.title}</h3>
                <p className={styles.when}>{role.when}</p>
                <p className={styles.where}>{role.where}</p>
                <ul className={styles.bullets}>
                  {role.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        {/* Toolkit */}
        <section className={styles.block} aria-labelledby="m-kit">
          <p className="eyebrow" data-reveal>
            {toolkit.eyebrow}
          </p>
          <h2 id="m-kit" className={cn("h-serif", styles.h2)} data-reveal>
            {toolkit.titleLead} <em>{toolkit.titleEmphasis}</em>
          </h2>
          <div className={styles.kit}>
            {toolkit.groups.map((group) => (
              <div key={group.title} className={styles.kitGroup} data-reveal>
                <h3>{group.title}</h3>
                <ul className={styles.pills}>
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
            <div className={styles.kitGroup} data-reveal>
              <h3>{toolkit.offClockTitle}</h3>
              <ul className={styles.pills}>
                {toolkit.offClock.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Résumé */}
        <section className={styles.block} aria-labelledby="m-cv">
          <div className={cn("mwin", styles.cv)} data-reveal>
            <p className="eyebrow">{resume.eyebrow}</p>
            <h2 id="m-cv" className={cn("h-serif", styles.cvTitle)}>
              {resume.titleLead} <em>{resume.titleEmphasis}</em>
            </h2>
            <p className={styles.note}>{resume.note}</p>
            <a className={styles.button} href={resume.href} download={resume.fileName}>
              {resume.cta}
            </a>
          </div>
        </section>
      </div>
    </section>
  );
}
