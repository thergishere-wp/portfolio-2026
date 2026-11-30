/**
 * Checks the Kai-Flo live demo integration against ANY server that speaks the
 * embed protocol (the real one, or a local mock). Run against a production build:
 *
 *   NEXT_PUBLIC_KAIFLO_EMBED_ORIGIN=<origin> npm run build && npm run start -- -p 3100
 *   npm run check:demo -- [url] [--headless]
 *
 * It checks that the phone's demo plays ONLY while the Kai-Flo screen is
 * unlocked, is paused or absent on every other step, that the overview card
 * names the scene on screen, and that the click-through viewer opens the tour.
 * With the real embed (and the portfolio's origin allowed) the frame text
 * checks are skipped: those need the mock's DOM.
 */
import path from "node:path";
import { mkdirSync } from "node:fs";
import { chromium, type Frame } from "playwright";

const args = process.argv.slice(2);
const base = args.find((a) => !a.startsWith("--")) ?? "http://localhost:3100";
const headless = args.includes("--headless");
const W = 1470;
const H = 812;
const outDir = path.join(process.cwd(), "scroll-report", "demo");
const results: { name: string; ok: boolean; detail: string }[] = [];
const record = (name: string, ok: boolean, detail = ""): void => {
  results.push({ name, ok, detail });
  console.log(`${ok ? "pass" : "FAIL"}  ${name}${detail ? "  (" + detail + ")" : ""}`);
};

async function main(): Promise<void> {
  mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch({
    channel: "chrome",
    headless,
    args: ["--ignore-gpu-blocklist", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
  });
  const context = await browser.newContext({ viewport: { width: W, height: H } });
  const page = await context.newPage();
  const errors: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("pageerror", (e) => errors.push(String(e)));

  await page.goto(base + "/?debug&still&hour=12", { waitUntil: "networkidle" });
  await page.keyboard.press("Shift");
  await page.waitForFunction("window.__foldState?.ready === true", null, { timeout: 180_000 });
  await page.waitForTimeout(3500);

  const jump = async (y: number, wait = 3500): Promise<void> => {
    await page.evaluate(`window.__lenis.scrollTo(${y}, { immediate: true, force: true })`);
    await page.waitForTimeout(wait);
  };
  const demoFrames = (): Frame[] => page.frames().filter((f) => /\/embed\/demo/.test(f.url()));
  const phoneFrame = (): Frame | undefined =>
    demoFrames().find((f) => f.url().includes("mode=phone"));
  const sceneText = async (f: Frame | undefined): Promise<string> =>
    f
      ? ((await f
          .evaluate("document.getElementById('s')?.textContent ?? ''")
          .catch(() => "")) as string)
      : "";

  // 1. Before the Kai-Flo screen is unlocked: nothing plays.
  await jump(800);
  record("About: no demo frame is playing", !/PLAY/.test(await sceneText(phoneFrame())));

  // 2. Kai-Flo unlocked (step 6: the first project, unlocked).
  await jump(3.8 * H, 6000);
  const frame = phoneFrame();
  record("Kai-Flo step: the phone embeds /embed/demo (phone mode)", !!frame, frame?.url() ?? "none");
  const text = await sceneText(frame);
  if (text) {
    record("Kai-Flo step: demo is playing", /PLAY/.test(text), text);
    const caption = (await page.locator("[data-minic] [aria-live='polite']").first().textContent().catch(() => null)) ?? "";
    record("overview card names the scene", /(Live demo|Being built|Coming soon) · \w+/.test(caption), caption);
    // 3. Wheel is never trapped: scrolling over the phone moves the page.
    const before = (await page.evaluate("scrollY")) as number;
    await page.mouse.move(W * 0.7, H * 0.5);
    await page.mouse.wheel(0, 400);
    await page.waitForTimeout(1500);
    const after = (await page.evaluate("scrollY")) as number;
    record("wheel over the phone scrolls the page", after > before + 100, `${before} -> ${after}`);
    await jump(3.8 * H, 3000);
  } else {
    console.log("note  embed DOM not readable (real embed): skipping frame text checks");
  }
  await page.screenshot({ path: path.join(outDir, "kaiflo-step.png") });

  // 4. The unlocked screen opens the viewer with the tour.
  const hit = page.locator("[data-inner] button[aria-label^='Open']");
  const box = await hit.boundingBox();
  if (box) await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await page.waitForTimeout(2500);
  const tour = demoFrames().find((f) => f.url().includes("mode=tour"));
  record("click opens the viewer with the tour embed", !!tour, tour?.url() ?? "no tour frame");
  const link = await page.locator("[role='dialog'] a[href^='https://www.kaiflo.app']").count();
  record("viewer has an Open kaiflo.app link", link > 0);
  const ratio = await page.evaluate(`(() => {
    const f = document.querySelector("[role='dialog'] iframe");
    if (!f) return 0; const r = f.getBoundingClientRect(); return r.width / r.height;
  })()`);
  record("viewer keeps the 1024:762 ratio", Math.abs((ratio as number) - 1024 / 762) < 0.03, String(ratio));
  const phoneDuring = await sceneText(phoneFrame());
  if (phoneDuring) record("phone demo rests while the viewer is open", /PAUSE/.test(phoneDuring), phoneDuring);
  await page.screenshot({ path: path.join(outDir, "viewer.png") });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(1500);

  // 5. Away from Kai-Flo: paused again.
  await jump(6.75 * H, 4000);
  const away = await sceneText(phoneFrame());
  record("Activity: demo is not playing", !/PLAY/.test(away), away || "no frame");

  const real = errors.filter((e) => !/Failed to load resource|favicon/i.test(e));
  record("no console errors", real.length === 0, real.slice(0, 3).join(" | "));

  await browser.close();
  const failed = results.filter((r) => !r.ok);
  console.log(failed.length ? `\n${failed.length} FAILED` : "\nAll demo checks passed.");
  process.exitCode = failed.length ? 1 : 0;
}

void main();
