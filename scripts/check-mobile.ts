/**
 * Phone layout check. Opens the site at real phone and tablet sizes and fails
 * on: horizontal overflow, a pinned/desktop leftover, console errors, tap
 * targets under 44px, or a missing section. Writes screenshots to
 * scroll-report/mobile (git-ignored).
 *
 *   npm run build && npx next start -p 3100 &  npx tsx scripts/check-mobile.ts
 */
import { mkdirSync } from "node:fs";
import { chromium, type Page } from "playwright";

const BASE = process.env.BASE_URL ?? "http://localhost:3100";
const OUT = "scroll-report/mobile";
const SIZES: Array<[string, number, number]> = [
  ["iphone-se", 320, 568],
  ["iphone-13", 390, 844],
  ["pixel-7", 412, 915],
  ["iphone-max", 430, 932],
  ["ipad-portrait", 768, 1024],
];
const failures: string[] = [];
const fail = (msg: string): void => {
  failures.push(msg);
  console.log("FAIL", msg);
};

async function audit(page: Page, label: string): Promise<void> {
  const info = (await page.evaluate(`(() => {
    const d = document.documentElement;
    const bad = [];
    for (const el of document.querySelectorAll("[data-mobile-stage] a, [data-mobile-stage] button")) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === "hidden") continue;
      // The coding-time chart's columns: 24 per row cannot each be 44px wide;
      // each is still the full height of the chart and reachable by keyboard.
      if (el.closest('[role="group"][aria-label^="Commits per"]')) continue;
      if (r.height < 43.5 || r.width < 43.5) bad.push((el.textContent || el.getAttribute("aria-label") || el.tagName).trim().slice(0, 30) + " " + Math.round(r.width) + "x" + Math.round(r.height));
    }
    const wide = [];
    for (const el of document.querySelectorAll("[data-mobile-stage] *")) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && (r.right > d.clientWidth + 1 || r.left < -1)) wide.push(el.tagName + "." + String(el.className).slice(0, 30));
    }
    return JSON.stringify({
      sw: d.scrollWidth, cw: d.clientWidth, sh: d.scrollHeight,
      stage: !!document.querySelector("[data-mobile-stage]"),
      sections: [...document.querySelectorAll("[data-section]")].map((s) => s.getAttribute("data-section")),
      pin: document.querySelectorAll(".pin-spacer").length,
      locked: d.classList.contains("locked"),
      hydrated: d.hasAttribute("data-hydrated"),
      canvas: document.querySelectorAll("canvas").length,
      small: bad.slice(0, 12), wide: wide.slice(0, 8),
    });
  })()`)) as string;
  const i = JSON.parse(info) as {
    sw: number; cw: number; sh: number; stage: boolean; sections: string[]; pin: number;
    locked: boolean; hydrated: boolean; canvas: number; small: string[]; wide: string[];
  };
  console.log(label, JSON.stringify({ sw: i.sw, cw: i.cw, sh: i.sh, sections: i.sections.length, pin: i.pin, canvas: i.canvas }));
  if (!i.stage) fail(`${label}: compact stage missing`);
  if (!i.hydrated) fail(`${label}: html[data-hydrated] not set`);
  if (i.locked) fail(`${label}: html.locked left on`);
  if (i.sw > i.cw) fail(`${label}: horizontal overflow ${i.sw} > ${i.cw}`);
  if (i.sections.join() !== "about,work,activity,contact") fail(`${label}: sections ${i.sections.join()}`);
  if (i.pin > 0) fail(`${label}: ${i.pin} pin-spacer left over`);
  if (i.canvas > 0) fail(`${label}: ${i.canvas} canvas element(s) on a phone`);
  if (i.small.length) fail(`${label}: small tap targets ${i.small.join(" | ")}`);
  if (i.wide.length) fail(`${label}: wider than the screen ${i.wide.join(" | ")}`);
}

(async () => {
  mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  for (const [name, w, h] of SIZES) {
    for (const hour of [12, 23]) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
      const page = await ctx.newPage();
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(String(e)));
      page.on("console", (m) => {
        if (m.type() === "error" && !/kaiflo\.app/.test(m.text())) errors.push(m.text());
      });
      await page.goto(`${BASE}/?hour=${hour}`, { waitUntil: "networkidle" });
      await page.waitForTimeout(1200);
      const label = `${name} ${w}x${h} h${hour}`;
      // Walk the page so reveals fire, lazy images load and state settles.
      const total = (await page.evaluate("document.documentElement.scrollHeight")) as number;
      for (let y = 0; y < total; y += Math.round(h * 0.7)) {
        await page.evaluate(`window.scrollTo(0, ${y})`);
        await page.waitForTimeout(120);
      }
      await page.evaluate("window.scrollTo(0, 0)");
      await page.waitForTimeout(400);
      await audit(page, label);
      if (hour === 12) await page.screenshot({ path: `${OUT}/${name}-full.png`, fullPage: true });
      if (errors.length) fail(`${label}: console errors ${errors.slice(0, 3).join(" || ")}`);
      await ctx.close();
    }
  }
  await browser.close();
  console.log(failures.length ? `\n${failures.length} failure(s)` : "\nmobile check passed");
  process.exit(failures.length ? 1 : 0);
})();
