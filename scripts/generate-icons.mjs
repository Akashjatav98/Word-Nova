import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

function crc32(buf) {
  let crc = -1;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ -1) >>> 0;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePNG(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const raw = Buffer.alloc(height * (1 + width * 4));
  for (let y = 0; y < height; y++) {
    const rowStart = y * (1 + width * 4);
    raw[rowStart] = 0;
    rgba.copy(raw, rowStart + 1, y * width * 4, (y + 1) * width * 4);
  }
  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', compressed),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
}

function roundedRectDist(x, y, rx, ry, rw, rh, rad) {
  const cx = rx + rw / 2;
  const cy = ry + rh / 2;
  const qx = Math.abs(x - cx) - (rw / 2 - rad);
  const qy = Math.abs(y - cy) - (rh / 2 - rad);
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - rad;
}

function segDist(px, py, ax, ay, bx, by) {
  const vx = bx - ax;
  const vy = by - ay;
  const wx = px - ax;
  const wy = py - ay;
  const lenSq = vx * vx + vy * vy || 1;
  const t = Math.max(0, Math.min(1, (wx * vx + wy * vy) / lenSq));
  return Math.hypot(px - (ax + t * vx), py - (ay + t * vy));
}

function blend(dst, idx, r, g, b, a) {
  if (a <= 0) return;
  const alpha = Math.min(1, a);
  const inv = 1 - alpha;
  dst[idx] = Math.round(dst[idx] * inv + r * alpha);
  dst[idx + 1] = Math.round(dst[idx + 1] * inv + g * alpha);
  dst[idx + 2] = Math.round(dst[idx + 2] * inv + b * alpha);
  dst[idx + 3] = Math.min(255, Math.round(dst[idx + 3] + alpha * 255 * (1 - dst[idx + 3] / 255)));
}

function renderIcon(size, { maskable = false, opaque = false, round = false, transparentBg = false } = {}) {
  const buf = Buffer.alloc(size * size * 4);
  const pad = maskable || transparentBg ? 0.16 : 0.0;
  const s = size * (1 - pad * 2);
  const ox = size * pad;
  const oy = size * pad;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const t = (x + y) / (2 * size);
      const br = Math.round(45 * (1 - t) + 26 * t);
      const bg = Math.round(77 * (1 - t) + 47 * t);
      const bb = Math.round(224 * (1 - t) + 158 * t);

      if (transparentBg) {
        buf[idx] = 0;
        buf[idx + 1] = 0;
        buf[idx + 2] = 0;
        buf[idx + 3] = 0;
      } else if (maskable || opaque) {
        buf[idx] = br;
        buf[idx + 1] = bg;
        buf[idx + 2] = bb;
        buf[idx + 3] = 255;
      } else if (round) {
        const dCircle = Math.hypot(x + 0.5 - size / 2, y + 0.5 - size / 2) - (size * 0.46);
        const cov = Math.max(0, Math.min(1, 0.5 - dCircle));
        buf[idx] = br;
        buf[idx + 1] = bg;
        buf[idx + 2] = bb;
        buf[idx + 3] = Math.round(cov * 255);
      } else {
        const dBg = roundedRectDist(x + 0.5, y + 0.5, 0, 0, size, size, size * 0.22);
        const cov = Math.max(0, Math.min(1, 0.5 - dBg));
        buf[idx] = br;
        buf[idx + 1] = bg;
        buf[idx + 2] = bb;
        buf[idx + 3] = Math.round(cov * 255);
      }

      if (!transparentBg && buf[idx + 3] === 0) continue;

      const nx = (x + 0.5 - ox) / s;
      const ny = (y + 0.5 - oy) / s;

      const tileGap = 0.028;
      const tileStart = 0.18;
      const tileSize = (0.64 - tileGap * 2) / 3;
      const tileRad = 0.042;

      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const tx = tileStart + c * (tileSize + tileGap);
          const ty = tileStart + r * (tileSize + tileGap);
          const d = roundedRectDist(nx, ny, tx, ty, tileSize, tileSize, tileRad);
          const a = Math.max(0, Math.min(1, 0.5 - d * s));
          if (a > 0) {
            const isCenter = r === 1 && c === 1;
            const isCorner = (r === 0 && c === 0) || (r === 2 && c === 2);
            if (isCenter) {
              blend(buf, idx, 245, 158, 11, a);
            } else if (isCorner) {
              blend(buf, idx, 255, 255, 255, a);
            } else {
              blend(buf, idx, 255, 255, 255, a * 0.28);
            }
          }
        }
      }

      const wPts = [
        [0.215, 0.235],
        [0.245, 0.32],
        [0.275, 0.265],
        [0.305, 0.32],
        [0.335, 0.235],
      ];
      let wMin = 99;
      for (let i = 0; i < wPts.length - 1; i++) {
        wMin = Math.min(wMin, segDist(nx, ny, wPts[i][0], wPts[i][1], wPts[i + 1][0], wPts[i + 1][1]));
      }
      const wCov = Math.max(0, Math.min(1, 0.5 - (wMin - 0.013) * s));
      blend(buf, idx, 30, 41, 59, wCov);

      const nPts = [
        [0.46, 0.545],
        [0.46, 0.455],
        [0.54, 0.545],
        [0.54, 0.455],
      ];
      let nMin = 99;
      for (let i = 0; i < nPts.length - 1; i++) {
        nMin = Math.min(nMin, segDist(nx, ny, nPts[i][0], nPts[i][1], nPts[i + 1][0], nPts[i + 1][1]));
      }
      const nCov = Math.max(0, Math.min(1, 0.5 - (nMin - 0.013) * s));
      blend(buf, idx, 30, 27, 75, nCov);

      const oDist = Math.abs(Math.hypot(nx - 0.725, ny - 0.725) - 0.044);
      const oCov = Math.max(0, Math.min(1, 0.5 - (oDist - 0.013) * s));
      blend(buf, idx, 30, 41, 59, oCov);
    }
  }

  return encodePNG(size, size, buf);
}

// 1. Web PWA & Play Store icons
const outPublic = path.resolve('public');
fs.mkdirSync(outPublic, { recursive: true });
fs.writeFileSync(path.join(outPublic, 'pwa-192x192.png'), renderIcon(192));
fs.writeFileSync(path.join(outPublic, 'pwa-512x512.png'), renderIcon(512));
fs.writeFileSync(path.join(outPublic, 'pwa-maskable-512x512.png'), renderIcon(512, { maskable: true }));
fs.writeFileSync(path.join(outPublic, 'apple-touch-icon.png'), renderIcon(180, { opaque: true }));
fs.writeFileSync(path.join(outPublic, 'play-store-icon-512.png'), renderIcon(512, { opaque: true }));

// 2. Android mipmap launcher icons
const androidRes = path.resolve('android/app/src/main/res');
if (fs.existsSync(androidRes)) {
  const densities = [
    { dir: 'mipmap-mdpi', icon: 48, fg: 108 },
    { dir: 'mipmap-hdpi', icon: 72, fg: 162 },
    { dir: 'mipmap-xhdpi', icon: 96, fg: 216 },
    { dir: 'mipmap-xxhdpi', icon: 144, fg: 324 },
    { dir: 'mipmap-xxxhdpi', icon: 192, fg: 432 },
  ];
  for (const d of densities) {
    const dirPath = path.join(androidRes, d.dir);
    fs.mkdirSync(dirPath, { recursive: true });
    fs.writeFileSync(path.join(dirPath, 'ic_launcher.png'), renderIcon(d.icon));
    fs.writeFileSync(path.join(dirPath, 'ic_launcher_round.png'), renderIcon(d.icon, { round: true }));
    fs.writeFileSync(path.join(dirPath, 'ic_launcher_foreground.png'), renderIcon(d.fg, { transparentBg: true }));
  }
}

// 3. iOS AppIcon 1024x1024
const iosAppIcon = path.resolve('ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png');
if (fs.existsSync(path.dirname(iosAppIcon))) {
  fs.writeFileSync(iosAppIcon, renderIcon(1024, { opaque: true }));
}

console.log('Generated all PWA, Play Store, Android mipmap, and iOS AppIcon assets.');
