import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Helper to write minimal uncompressed PNGs
function createMinimalPng(width, height, r, g, b) {
  const pngHeader = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  
  // IHDR chunk
  const ihdrLen = Buffer.alloc(4);
  ihdrLen.writeUInt32BE(13, 0);
  const ihdrType = Buffer.from('IHDR');
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData[8] = 8; // bit depth
  ihdrData[9] = 2; // color type RGB
  ihdrData[10] = 0; // compression
  ihdrData[11] = 0; // filter
  ihdrData[12] = 0; // interlace
  
  const ihdrChunk = Buffer.concat([ihdrLen, ihdrType, ihdrData, calcCrc(Buffer.concat([ihdrType, ihdrData]))]);
  
  // IDAT chunk
  const rowLen = 1 + width * 3;
  const rawData = Buffer.alloc(height * rowLen);
  
  for (let y = 0; y < height; y++) {
    const rowOffset = y * rowLen;
    rawData[rowOffset] = 0; // Filter type 0
    for (let x = 0; x < width; x++) {
      const pxOffset = rowOffset + 1 + x * 3;
      const factor = (x + y) / (width + height);
      rawData[pxOffset] = Math.floor(r * (1 - factor) + 6 * factor);
      rawData[pxOffset + 1] = Math.floor(g * (1 - factor) + 182 * factor);
      rawData[pxOffset + 2] = Math.floor(b * (1 - factor) + 212 * factor);
    }
  }

  const zlibData = zlibDeflateStore(rawData);
  const idatLen = Buffer.alloc(4);
  idatLen.writeUInt32BE(zlibData.length, 0);
  const idatType = Buffer.from('IDAT');
  const idatChunk = Buffer.concat([idatLen, idatType, zlibData, calcCrc(Buffer.concat([idatType, zlibData]))]);

  // IEND chunk
  const iendLen = Buffer.alloc(4);
  iendLen.writeUInt32BE(0, 0);
  const iendType = Buffer.from('IEND');
  const iendChunk = Buffer.concat([iendLen, iendType, calcCrc(iendType)]);

  return Buffer.concat([pngHeader, ihdrChunk, idatChunk, iendChunk]);
}

function zlibDeflateStore(data) {
  const header = Buffer.from([0x78, 0x01]);
  const blocks = [];
  const maxBlock = 65535;
  
  for (let i = 0; i < data.length; i += maxBlock) {
    const chunk = data.slice(i, i + maxBlock);
    const isLast = i + maxBlock >= data.length ? 1 : 0;
    const len = chunk.length;
    const nlen = len ^ 0xffff;
    
    const bHeader = Buffer.alloc(5);
    bHeader[0] = isLast;
    bHeader.writeUInt16LE(len, 1);
    bHeader.writeUInt16LE(nlen, 3);
    blocks.push(Buffer.concat([bHeader, chunk]));
  }
  
  let a = 1, b = 0;
  for (let i = 0; i < data.length; i++) {
    a = (a + data[i]) % 65521;
    b = (b + a) % 65521;
  }
  const adler = Buffer.alloc(4);
  const adlerVal = ((b * 65536) + a) >>> 0;
  adler.writeUInt32BE(adlerVal, 0);
  
  return Buffer.concat([header, ...blocks, adler]);
}

function calcCrc(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  const out = Buffer.alloc(4);
  out.writeUInt32BE((crc ^ 0xffffffff) >>> 0, 0);
  return out;
}

const iconsDir = path.join(__dirname, '../public/icons');
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

fs.writeFileSync(path.join(iconsDir, 'icon16.png'), createMinimalPng(16, 16, 15, 23, 42));
fs.writeFileSync(path.join(iconsDir, 'icon48.png'), createMinimalPng(48, 48, 15, 23, 42));
fs.writeFileSync(path.join(iconsDir, 'icon128.png'), createMinimalPng(128, 128, 15, 23, 42));

console.log('Successfully created TabCraft extension icons!');
