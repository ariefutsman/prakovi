// Membuat favicon.ico, apple-touch-icon.png, dan og-image.png dari SVG di public/brand/.
// Jalankan: npm run brand:assets
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(import.meta.dirname, "..");
const brand = (f) => path.join(root, "public", "brand", f);
const out = (f) => path.join(root, "public", f);

const CANVAS = "#FAFAFA";
const NAVY = "#14213D";

// ICO berisi gambar PNG (didukung semua browser modern).
function buildIco(pngs) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngs.length, 4);
  const entries = [];
  let offset = 6 + 16 * pngs.length;
  for (const { size, data } of pngs) {
    const e = Buffer.alloc(16);
    e.writeUInt8(size >= 256 ? 0 : size, 0);
    e.writeUInt8(size >= 256 ? 0 : size, 1);
    e.writeUInt8(0, 2);
    e.writeUInt8(0, 3);
    e.writeUInt16LE(1, 4);
    e.writeUInt16LE(32, 6);
    e.writeUInt32LE(data.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += data.length;
    entries.push(e);
  }
  return Buffer.concat([header, ...entries, ...pngs.map((p) => p.data)]);
}

async function favicon() {
  const svg = await readFile(brand("favicon.svg"));
  const pngs = [];
  for (const size of [16, 32, 48]) {
    const data = await sharp(svg, { density: 384 }).resize(size, size, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
    pngs.push({ size, data });
  }
  await writeFile(out("favicon.ico"), buildIco(pngs));
}

async function appleTouchIcon() {
  // Ikon di atas latar putih dengan ruang tepi (iOS tidak mendukung transparansi).
  const icon = await sharp(await readFile(brand("logo-prakovi-icon.svg")), { density: 300 })
    .resize(140, 140, { fit: "contain", background: { r: 255, g: 255, b: 255, alpha: 0 } })
    .png()
    .toBuffer();
  await sharp({ create: { width: 180, height: 180, channels: 4, background: "#FFFFFF" } })
    .composite([{ input: icon, gravity: "center" }])
    .png()
    .toFile(out("apple-touch-icon.png"));
}

async function ogImage() {
  const W = 1200;
  const H = 630;
  const logo = await sharp(await readFile(brand("logo-prakovi-horizontal.svg")), { density: 300 })
    .resize(820, null, { fit: "inside" })
    .png()
    .toBuffer();
  // Dekorasi: Vector Anchor Frame + garis aksen (design-system Bagian 2 & 5C).
  const deco = Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <rect x="60" y="60" width="${W - 120}" height="${H - 120}" fill="none" stroke="${NAVY}" stroke-width="1.5"/>
  ${[
    [60, 60],
    [W - 60, 60],
    [60, H - 60],
    [W - 60, H - 60],
  ]
    .map(([x, y]) => `<rect x="${x - 7}" y="${y - 7}" width="14" height="14" fill="#FFFFFF" stroke="${NAVY}" stroke-width="1.5"/>`)
    .join("")}
  <rect x="0" y="${H - 12}" width="${W / 3}" height="12" fill="#E63946"/>
  <rect x="${W / 3}" y="${H - 12}" width="${W / 3}" height="12" fill="#2A9D8F"/>
  <rect x="${(2 * W) / 3}" y="${H - 12}" width="${W / 3}" height="12" fill="#F4A261"/>
</svg>`);
  await sharp({ create: { width: W, height: H, channels: 4, background: CANVAS } })
    .composite([{ input: deco }, { input: logo, gravity: "center" }])
    .png()
    .toFile(out("og-image.png"));
}

await Promise.all([favicon(), appleTouchIcon(), ogImage()]);
console.log("Aset brand dibuat: favicon.ico, apple-touch-icon.png, og-image.png");
