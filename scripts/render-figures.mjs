/**
 * Renders scripts/figures/figures.html to public/images/fig-*.webp and
 * audience-*.webp with headless Chrome at 2x. Run `npm run variants` afterwards.
 *   npm run figures      (set CHROME_PATH if Chrome isn't in the default location)
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import sharp from "sharp";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const html = pathToFileURL(path.join(root, "scripts", "figures", "figures.html")).href;
const tmp = mkdtempSync(path.join(tmpdir(), "figures-"));
const chrome = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
].find((p) => p && existsSync(p));
if (!chrome) throw new Error("Chrome/Edge not found. Set CHROME_PATH.");

// scene, output name, CSS width, height
const FIGS = [
  ["hero", "fig-environment", 1280, 720],
  ["gap", "fig-gap", 800, 1000],
  ["climb", "fig-execution", 1200, 800],
  ["talent", "audience-talent", 800, 1000],
  ["org", "audience-org", 800, 1000],
  ["contact", "fig-contact", 800, 1000],
];
const only = process.argv[2];
for (const [scene, name, w, h] of FIGS) {
  if (only && only !== scene) continue;
  for (const theme of ["ink", "ivory"]) {
    const png = path.join(tmp, "shot.png");
    execFileSync(chrome, ["--headless=new", "--hide-scrollbars", "--force-device-scale-factor=2", `--window-size=${w + 100},${h + 200}`, "--virtual-time-budget=6000", `--screenshot=${png}`, `${html}#${scene}.${theme}`], { stdio: "ignore" });
    await sharp(png).extract({ left: 0, top: 0, width: w * 2, height: h * 2 }).webp({ quality: 88 }).toFile(path.join(root, "public", "images", `${name}-${theme}.webp`));
    console.log(`✓ ${name}-${theme}.webp`);
  }
}
// Geometry for the animated "you" cube drawn over each figure on the site.
const motionFile = path.join(root, "src", "content", "figure-motion.json");
const motion = existsSync(motionFile) ? JSON.parse(readFileSync(motionFile, "utf8")) : {};
for (const [scene, name] of FIGS) {
  if (only && only !== scene) continue;
  const dom = execFileSync(chrome, ["--headless=new", "--virtual-time-budget=3000", "--dump-dom", `${html}#${scene}.ink.data`], { encoding: "utf8" });
  const json = dom.match(/<pre id="data">([\s\S]*?)<\/pre>/)[1].replace(/&quot;/g, '"').replace(/&amp;/g, "&");
  motion[name] = JSON.parse(json);
}
writeFileSync(motionFile, JSON.stringify(motion) + "\n");
console.log("✓ figure-motion.json");

// Open Graph card (dark), from Fig. 01.
if (!only || only === "hero") {
  await sharp(path.join(root, "public", "images", "fig-environment-ink.webp")).resize(1200, 630, { fit: "cover" }).jpeg({ quality: 84 }).toFile(path.join(root, "src", "app", "opengraph-image.jpg"));
  console.log("✓ opengraph-image.jpg");
}
rmSync(tmp, { recursive: true, force: true });
