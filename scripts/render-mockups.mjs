/**
 * Renders scripts/mockups/mockups.html (one screen per #hash) to
 * public/product/<key>.webp with headless Chrome, at 2x (2880×1800).
 *   npm run mockups            (set CHROME_PATH if Chrome isn't in the default location)
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import sharp from "sharp";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const html = pathToFileURL(path.join(root, "scripts", "mockups", "mockups.html")).href;
const out = path.join(root, "public", "product");
const tmp = path.join(root, ".mockup-tmp");
mkdirSync(out, { recursive: true });
mkdirSync(tmp, { recursive: true });

const candidates = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
].filter(Boolean);
const chrome = candidates.find((p) => existsSync(p));
if (!chrome) throw new Error("Chrome/Edge not found. Set CHROME_PATH.");

const KEYS = ["board", "kt", "meetings", "workspace", "repository", "sandbox", "chat", "notifications"];
for (const key of KEYS) {
  const png = path.join(tmp, `${key}.png`);
  execFileSync(chrome, [
    "--headless=new",
    "--hide-scrollbars",
    "--force-device-scale-factor=2",
    "--window-size=1440,900",
    "--virtual-time-budget=6000",
    `--screenshot=${png}`,
    `${html}#${key}`,
  ], { stdio: "ignore" });
  await sharp(png).resize(2880, 1800, { fit: "cover", position: "top" }).webp({ quality: 86 }).toFile(path.join(out, `${key}.webp`));
  console.log(`✓ public/product/${key}.webp`);
}
rmSync(tmp, { recursive: true, force: true });
