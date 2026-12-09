#!/usr/bin/env node
/**
 * Turns an ls.graphics device render into a live-screen frame: a device PNG with a hole the
 * exact shape of the glass, plus an alpha mask of that glass.
 *
 * 1. Render the device with ls.graphics `render_mockup`:
 *      background "transparent", trim true, format "png", contents [{ color: "#FF00FF" }]
 *    (iPhone 18 Pro Isolated, Scene 13 = mockup 6b0734d2c3f5e537fef5f705) and download it.
 * 2. node scripts/device-cutout.mjs <magenta.png> <out-dir> [name]
 *      → <name>-frame.png       the device with the glass cut out (anti-aliased edge kept)
 *      → <name>-glass-mask.png  the glass as an alpha mask, cropped to the glass box
 *      → prints { frame, glass } in px for the component's constants
 * 3. In the component, put the live screen BEHIND the frame at the glass box, scale it to
 *    cover the box, and mask it with the glass mask (see src/reviews/faster-check-in/real-device.tsx).
 *    The bezel and the device's own Dynamic Island cover the edge, so it is flush by construction.
 */
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const [src, outDir, name = "device"] = process.argv.slice(2);
if (!src || !outDir) {
    console.error("usage: node scripts/device-cutout.mjs <magenta.png> <out-dir> [name]");
    process.exit(1);
}
mkdirSync(outDir, { recursive: true });

const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;

/** How much of a pixel is the magenta screen (the bezel under it is near black or grey). */
const share = (o) => Math.max(0, Math.min(1, (Math.min(data[o], data[o + 2]) - data[o + 1]) / 255));

let minX = W, minY = H, maxX = 0, maxY = 0;
const shares = new Float32Array(W * H);
for (let i = 0; i < W * H; i++) {
    const s = share(i * 4);
    shares[i] = s;
    if (s > 0.5) {
        const x = i % W, y = (i / W) | 0;
        minX = Math.min(minX, x); maxX = Math.max(maxX, x);
        minY = Math.min(minY, y); maxY = Math.max(maxY, y);
    }
}
const glass = { x: minX, y: minY, width: maxX - minX + 1, height: maxY - minY + 1 };

// Mask first (it reads the untouched pixels' shares).
const mask = Buffer.alloc(glass.width * glass.height * 4);
for (let y = 0; y < glass.height; y++) {
    for (let x = 0; x < glass.width; x++) {
        const s = shares[(y + glass.y) * W + (x + glass.x)];
        const q = (y * glass.width + x) * 4;
        mask[q] = mask[q + 1] = mask[q + 2] = 255;
        mask[q + 3] = Math.round(s * 255);
    }
}

// Frame: remove the magenta, un-premultiplying edge pixels so the bezel keeps its colour.
for (let i = 0; i < W * H; i++) {
    const s = shares[i];
    if (s <= 0.02) continue;
    const o = i * 4;
    if (s >= 0.98) { data[o + 3] = 0; continue; }
    const k = 1 - s;
    data[o] = Math.min(255, Math.max(0, (data[o] - s * 255) / k));
    data[o + 1] = Math.min(255, data[o + 1] / k);
    data[o + 2] = Math.min(255, Math.max(0, (data[o + 2] - s * 255) / k));
    data[o + 3] = Math.round(data[o + 3] * k);
}

await sharp(data, { raw: { width: W, height: H, channels: 4 } }).png({ compressionLevel: 9 }).toFile(join(outDir, `${name}-frame.png`));
await sharp(mask, { raw: { width: glass.width, height: glass.height, channels: 4 } }).png({ compressionLevel: 9 }).toFile(join(outDir, `${name}-glass-mask.png`));
console.log(JSON.stringify({ frame: { width: W, height: H }, glass }));
