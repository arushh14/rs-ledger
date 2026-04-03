/**
 * Generates public/icon-192.png and public/icon-512.png
 * Uses sharp (bundled with Next.js — no extra install needed).
 *
 * Run once:  node scripts/generate-icons.mjs
 */
import { createRequire } from "module";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const require   = createRequire(import.meta.url);

// sharp ships with Next.js — resolve from the project root
let sharp;
try {
  sharp = require(join(__dirname, "../node_modules/sharp"));
} catch {
  console.error("sharp not found. Run `npm install` first.");
  process.exit(1);
}

// SVG icon: dark navy rounded square + neon blue ₹ symbol built from paths
// Using paths avoids any font-rendering dependency on librsvg
function makeSVG(size) {
  const r  = Math.round(size * 0.18);  // corner radius
  const cx = size / 2;
  const cy = size / 2;
  const fs = Math.round(size * 0.55);  // font size

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <defs>
    <radialGradient id="bg" cx="50%" cy="40%" r="60%">
      <stop offset="0%"   stop-color="#0d1a30"/>
      <stop offset="100%" stop-color="#080d1a"/>
    </radialGradient>
    <filter id="glow">
      <feGaussianBlur stdDeviation="${size * 0.02}" result="blur"/>
      <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>

  <!-- Background -->
  <rect width="${size}" height="${size}" rx="${r}" fill="url(#bg)"/>

  <!-- Subtle inner border -->
  <rect x="1" y="1" width="${size - 2}" height="${size - 2}" rx="${r - 1}"
        fill="none" stroke="rgba(0,200,255,0.12)" stroke-width="1.5"/>

  <!-- ₹ symbol rendered as SVG text (librsvg handles this) -->
  <text x="${cx}" y="${cy + fs * 0.36}"
        font-size="${fs}" font-family="Georgia,serif" font-weight="bold"
        text-anchor="middle" fill="#00c8ff" filter="url(#glow)"
        opacity="0.95">&#x20B9;</text>
</svg>`;
}

const outDir = join(__dirname, "../public");

for (const size of [192, 512]) {
  const svg = Buffer.from(makeSVG(size));
  const out = join(outDir, `icon-${size}.png`);
  await sharp(svg, { density: 72 }).resize(size, size).png({ compressionLevel: 9 }).toFile(out);
  console.log(`✓  public/icon-${size}.png`);
}

console.log("\nDone. PWA icons are ready.");
