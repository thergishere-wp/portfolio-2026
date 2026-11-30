import { SOCIAL_ICONS } from "@/components/stage3/screen/SocialsScreen";
import { contact, socials } from "@/content/socials";
import { cn } from "@/lib/cn";
import styles from "./mobile.module.css";

/** Contact: the email first, then the five profiles as large tap targets. */
export function MobileContact() {
  return (
    <section data-section="contact" aria-labelledby="m-contact" className={styles.contact}>
      <div className={styles.wrap}>
        <p className="eyebrow" data-reveal>
          {contact.eyebrow}
        </p>
        <h2 id="m-contact" className={cn("h-serif", styles.h2, styles.h2Big)} data-reveal>
          {contact.titleLead} <em>{contact.titleEmphasis}</em>
        </h2>
        <p className={styles.note} data-reveal>
          {contact.screenSub}
        </p>
        <a className={cn(styles.button, styles.buttonWide)} href={`mailto:${contact.email}`} data-reveal>
          {contact.email}
        </a>
        <ul className={styles.socials}>
          {socials.map((social) => (
            <li key={social.id} data-reveal>
              <a
                className={cn("mwin", styles.social)}
                href={social.href}
                aria-label={`${social.platform}: ${social.handle}`}
                {...(social.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                <span className={styles.socialIcon} aria-hidden="true">
                  {SOCIAL_ICONS[social.id]}
                </span>
                <span className={styles.socialText}>
                  <b>{social.platform}</b>
                  <span>{social.handle}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
