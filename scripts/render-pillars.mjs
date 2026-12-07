/**
 * Renders scripts/pillars/pillars.html to public/images/flow-*.webp with
 * headless Chrome at 2x. Run `npm run variants` afterwards.
 *   npm run pillars      (set CHROME_PATH if Chrome isn't in the default location)
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import sharp from "sharp";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const html = pathToFileURL(path.join(root, "scripts", "pillars", "pillars.html")).href;
const tmp = mkdtempSync(path.join(tmpdir(), "pillars-"));
const chrome = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
].find((p) => p && existsSync(p));
if (!chrome) throw new Error("Chrome/Edge not found. Set CHROME_PATH.");

for (const pillar of ["learn", "collaborate", "execute"]) {
  for (const [kind, w, h] of [["main", 1200, 800], ["sub", 600, 750]]) {
    for (const theme of ["ink", "ivory"]) {
      const png = path.join(tmp, "shot.png");
      // Window is taller than the art; the exact frame is cropped below.
      execFileSync(chrome, ["--headless=new", "--hide-scrollbars", "--force-device-scale-factor=2", `--window-size=${w + 100},${h + 200}`, "--virtual-time-budget=6000", `--screenshot=${png}`, `${html}#${pillar}-${kind}-${theme}`], { stdio: "ignore" });
      const name = `flow-${pillar}${kind === "sub" ? "-sub" : ""}-${theme}.webp`;
      await sharp(png).extract({ left: 0, top: 0, width: w * 2, height: h * 2 }).webp({ quality: 88 }).toFile(path.join(root, "public", "images", name));
      console.log(`✓ ${name}`);
    }
  }
}
rmSync(tmp, { recursive: true, force: true });
