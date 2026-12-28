import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const crcTable = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  crcTable[i] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const typeBuf = Buffer.from(type, "ascii");
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function renderIconPng(size) {
  const rowLen = 1 + size * 3;
  const raw = Buffer.alloc(rowLen * size);
  const cx = (size - 1) / 2;
  const cy = (size - 1) / 2;
  const outerR = size * 0.42;
  const innerR = size * 0.34;

  for (let y = 0; y < size; y++) {
    const rowStart = y * rowLen;
    raw[rowStart] = 0; // PNG filter type: None

    for (let x = 0; x < size; x++) {
      const p = rowStart + 1 + x * 3;
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.hypot(dx, dy);

      // Default background: Slate 900 (#0f172a)
      let r = 15;
      let g = 23;
      let b = 42;

      // Crisp Emerald 500 ring (#10b981)
      if (dist <= outerR && dist >= innerR) {
        r = 16;
        g = 185;
        b = 129;
      }

      // Inner compass/chevron emblem in Slate 50 (#f8fafc)
      const nx = dx / size;
      const ny = dy / size;
      const absX = Math.abs(nx);
      const inChevron =
        ny > -0.2 &&
        ny < 0.16 &&
        absX < 0.22 &&
        Math.abs(ny - (absX * 1.15 - 0.16)) < 0.048;
      const inLowerBar =
        ny > 0.08 && ny < 0.145 && absX < 0.12;
      const inCenterDot = Math.hypot(nx, ny + 0.03) < 0.036;

      if (inChevron || inLowerBar) {
        r = 248;
        g = 250;
        b = 252;
      } else if (inCenterDot) {
        r = 16;
        g = 185;
        b = 129;
      }

      raw[p] = r;
      raw[p + 1] = g;
      raw[p + 2] = b;
    }
  }

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // RGB
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace

  const idat = zlib.deflateSync(raw);
  return Buffer.concat([
    signature,
    makeChunk("IHDR", ihdr),
    makeChunk("IDAT", idat),
    makeChunk("IEND", Buffer.alloc(0)),
  ]);
}

const outDir = path.join(process.cwd(), "public");
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, "icon-192.png"), renderIconPng(192));
fs.writeFileSync(path.join(outDir, "icon-512.png"), renderIconPng(512));
console.log("Generated public/icon-192.png and public/icon-512.png");