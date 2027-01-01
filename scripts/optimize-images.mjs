import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const SRC_DIR = path.resolve("source-images");
const OUT_DIR = path.resolve("public/images");
const APP_DIR = path.resolve("src/app");

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });

  // 1. Full transparent logo -> WebP (trimmed slightly? Keep margin for glow!)
  const logoFullSrc = path.join(SRC_DIR, "logo-full.png");
  await sharp(logoFullSrc)
    .resize({ width: 960, withoutEnlargement: true })
    .webp({ quality: 86, alphaQuality: 90 })
    .toFile(path.join(OUT_DIR, "logo-full.webp"));

  // Smaller header-friendly logo
  await sharp(logoFullSrc)
    .resize({ width: 420, withoutEnlargement: true })
    .webp({ quality: 86, alphaQuality: 90 })
    .toFile(path.join(OUT_DIR, "logo-full-sm.webp"));

  // 2. Square mark icon -> WebP + App Icons
  const markSrc = path.join(SRC_DIR, "mark.png");
  await sharp(markSrc)
    .resize({ width: 512, height: 512, fit: "cover" })
    .webp({ quality: 86 })
    .toFile(path.join(OUT_DIR, "mark.webp"));

  await sharp(markSrc)
    .resize({ width: 512, height: 512, fit: "cover" })
    .png({ compressionLevel: 9 })
    .toFile(path.join(APP_DIR, "icon.png"));

  await sharp(markSrc)
    .resize({ width: 180, height: 180, fit: "cover" })
    .png({ compressionLevel: 9 })
    .toFile(path.join(APP_DIR, "apple-icon.png"));

  // 3. Banner -> WebP
  const bannerSrc = path.join(SRC_DIR, "banner.png");
  await sharp(bannerSrc)
    .resize({ width: 1360, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toFile(path.join(OUT_DIR, "banner.webp"));

  // 4. Cover -> Optimized WebP + OpenGraph JPG
  const coverSrc = path.join(SRC_DIR, "cover.webp");
  await sharp(coverSrc)
    .resize({ width: 1344, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toFile(path.join(OUT_DIR, "cover.webp"));

  await sharp(coverSrc)
    .resize({ width: 1200, height: 630, fit: "cover" })
    .jpeg({ quality: 84, mozjpeg: true })
    .toFile(path.join(OUT_DIR, "og-cover.jpg"));

  // Print before/after sizes
  const files = await fs.readdir(OUT_DIR);
  console.log("Optimized images in public/images:");
  for (const f of files.sort()) {
    const stat = await fs.stat(path.join(OUT_DIR, f));
    console.log(`  - ${f}: ${(stat.size / 1024).toFixed(1)} KB`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
