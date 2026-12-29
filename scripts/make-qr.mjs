// Генерирует docs/qr-site.png — QR-код со ссылкой на сайт.
// Чистый Node без зависимостей: QR (версия 2, коррекция L, байтовый режим) + PNG через node:zlib.

import { deflateSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const URL_TEXT = 'https://codyfet.github.io/best/';
const SIZE = 25; // версия 2 QR-кода
const QUIET = 4;
const SCALE = 8;
const DATA_CODEWORDS = 34; // версия 2, уровень L
const EC_CODEWORDS = 10;

// ---- поле GF(256), примитивный полином 0x11D ----
const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);
{
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
}
const gmul = (a, b) => (a === 0 || b === 0) ? 0 : EXP[LOG[a] + LOG[b]];

function rsRemainder(data, n) {
  let g = [1];
  for (let i = 0; i < n; i++) {
    const next = new Array(g.length + 1).fill(0);
    for (let j = 0; j < g.length; j++) {
      next[j] ^= g[j];
      next[j + 1] ^= gmul(g[j], EXP[i]);
    }
    g = next;
  }
  const res = data.concat(new Array(n).fill(0));
  for (let i = 0; i < data.length; i++) {
    const coef = res[i];
    if (coef !== 0) {
      for (let j = 1; j < g.length; j++) res[i + j] ^= gmul(g[j], coef);
    }
  }
  return res.slice(data.length);
}

// ---- кодирование данных ----
const textBytes = [...new TextEncoder().encode(URL_TEXT)];
const bits = [];
const pushBits = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
pushBits(0b0100, 4); // байтовый режим
pushBits(textBytes.length, 8);
for (const b of textBytes) pushBits(b, 8);
pushBits(0, 4); // терминатор
while (bits.length % 8) bits.push(0);
const dataCodewords = [];
for (let i = 0; i < bits.length; i += 8) {
  let v = 0;
  for (let j = 0; j < 8; j++) v = (v << 1) | bits[i + j];
  dataCodewords.push(v);
}
{
  const pads = [0xec, 0x11];
  let p = 0;
  while (dataCodewords.length < DATA_CODEWORDS) dataCodewords.push(pads[p++ % 2]);
}
const allCodewords = dataCodewords.concat(rsRemainder(dataCodewords, EC_CODEWORDS));

// ---- матрица ----
const mods = Array.from({ length: SIZE }, () => new Array(SIZE).fill(false));
const fn = Array.from({ length: SIZE }, () => new Array(SIZE).fill(false));
const setFn = (r, c, v) => { mods[r][c] = v; fn[r][c] = true; };

function finder(r0, c0) {
  for (let r = -1; r <= 7; r++) {
    for (let c = -1; c <= 7; c++) {
      const rr = r0 + r;
      const cc = c0 + c;
      if (rr < 0 || rr >= SIZE || cc < 0 || cc >= SIZE) continue;
      const dark = r >= 0 && r <= 6 && c >= 0 && c <= 6 &&
        (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
      setFn(rr, cc, dark);
    }
  }
}
finder(0, 0);
finder(0, SIZE - 7);
finder(SIZE - 7, 0);

for (let i = 0; i < SIZE; i++) {
  if (!fn[6][i]) setFn(6, i, i % 2 === 0);
  if (!fn[i][6]) setFn(i, 6, i % 2 === 0);
}

// выравнивающий паттерн версии 2: центр (18, 18)
for (let r = -2; r <= 2; r++) {
  for (let c = -2; c <= 2; c++) {
    const m = Math.max(Math.abs(r), Math.abs(c));
    setFn(18 + r, 18 + c, m !== 1);
  }
}

setFn(SIZE - 8, 8, true); // тёмный модуль

// резерв под формат-информацию
for (let i = 0; i <= 8; i++) { fn[8][i] = true; fn[i][8] = true; }
for (let i = 0; i < 8; i++) { fn[8][SIZE - 1 - i] = true; fn[SIZE - 1 - i][8] = true; }

// ---- размещение кодовых слов зигзагом ----
const bit = (v, i) => (v >>> i) & 1;
function placeCodewords() {
  let bi = 0;
  const total = allCodewords.length * 8;
  for (let right = SIZE - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < SIZE; vert++) {
      for (let j = 0; j < 2; j++) {
        const x = right - j;
        const upward = ((right + 1) & 2) === 0;
        const y = upward ? SIZE - 1 - vert : vert;
        if (!fn[y][x] && bi < total) {
          mods[y][x] = bit(allCodewords[bi >>> 3], 7 - (bi & 7));
          bi++;
        }
      }
    }
  }
  return bi;
}
const placed = placeCodewords();
if (placed !== allCodewords.length * 8) throw new Error('не все кодовые слова разместились');

// ---- маски и штраф ----
const maskBit = (m, x, y) => {
  switch (m) {
    case 0: return (x + y) % 2 === 0;
    case 1: return y % 2 === 0;
    case 2: return x % 3 === 0;
    case 3: return (x + y) % 3 === 0;
    case 4: return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0;
    case 5: return (x * y) % 2 + (x * y) % 3 === 0;
    case 6: return ((x * y) % 2 + (x * y) % 3) % 2 === 0;
    default: return ((x + y) % 2 + (x * y) % 3) % 2 === 0;
  }
};

function penalty() {
  let score = 0;
  const line = (get, n) => {
    let run = 1;
    for (let i = 1; i < n; i++) {
      if (get(i) === get(i - 1)) run++;
      else { if (run >= 5) score += 3 + (run - 5); run = 1; }
    }
    if (run >= 5) score += 3 + (run - 5);
    const vals = Array.from({ length: n }, (_, i) => (get(i) ? 1 : 0));
    const p1 = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0];
    const p2 = [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1];
    for (let i = 0; i + 11 <= n; i++) {
      const w = vals.slice(i, i + 11);
      if (w.every((v, k) => v === p1[k]) || w.every((v, k) => v === p2[k])) score += 40;
    }
  };
  for (let i = 0; i < SIZE; i++) {
    line((k) => mods[i][k], SIZE);
    line((k) => mods[k][i], SIZE);
  }
  for (let r = 0; r < SIZE - 1; r++) {
    for (let c = 0; c < SIZE - 1; c++) {
      const v = mods[r][c];
      if (v === mods[r][c + 1] && v === mods[r + 1][c] && v === mods[r + 1][c + 1]) score += 3;
    }
  }
  let dark = 0;
  for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) if (mods[r][c]) dark++;
  score += 10 * Math.floor(Math.abs((dark * 100) / (SIZE * SIZE) - 50) / 5);
  return score;
}

let bestMask = 0;
let bestScore = Infinity;
for (let m = 0; m < 8; m++) {
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (!fn[r][c] && maskBit(m, c, r)) mods[r][c] = !mods[r][c];
    }
  }
  const s = penalty();
  if (s < bestScore) { bestScore = s; bestMask = m; }
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (!fn[r][c] && maskBit(m, c, r)) mods[r][c] = !mods[r][c];
    }
  }
}
for (let r = 0; r < SIZE; r++) {
  for (let c = 0; c < SIZE; c++) {
    if (!fn[r][c] && maskBit(bestMask, c, r)) mods[r][c] = !mods[r][c];
  }
}

// ---- формат-информация (уровень L = 01) ----
function formatBits(mask) {
  const data = (0b01 << 3) | mask;
  let rem = data;
  for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
  return ((data << 10) | rem) ^ 0x5412;
}
{
  const fbits = formatBits(bestMask);
  const set = (x, y, v) => { mods[y][x] = v; };
  for (let i = 0; i <= 5; i++) set(8, i, bit(fbits, i));
  set(8, 7, bit(fbits, 6));
  set(8, 8, bit(fbits, 7));
  set(7, 8, bit(fbits, 8));
  for (let i = 9; i < 15; i++) set(14 - i, 8, bit(fbits, i));
  for (let i = 0; i < 8; i++) set(SIZE - 1 - i, 8, bit(fbits, i));
  for (let i = 8; i < 15; i++) set(8, SIZE - 15 + i, bit(fbits, i));
}

// ---- самопроверка: читаем обратно из матрицы ----
{
  const out = [];
  let bi = 0;
  for (let right = SIZE - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < SIZE; vert++) {
      for (let j = 0; j < 2; j++) {
        const x = right - j;
        const upward = ((right + 1) & 2) === 0;
        const y = upward ? SIZE - 1 - vert : vert;
        if (!fn[y][x] && bi < allCodewords.length * 8) {
          let v = mods[y][x];
          if (maskBit(bestMask, x, y)) v = !v;
          if (v) out.push(bi);
          bi++;
        }
      }
    }
  }
  const readBits = new Array(allCodewords.length * 8).fill(0);
  for (const i of out) readBits[i] = 1;
  let p = 0;
  const next = (n) => {
    let v = 0;
    for (let i = 0; i < n; i++) v = (v << 1) | readBits[p++];
    return v;
  };
  const mode = next(4);
  const count = next(8);
  const payload = [];
  for (let i = 0; i < count; i++) payload.push(next(8));
  const text = Buffer.from(payload).toString('utf8');
  if (mode !== 4 || count !== textBytes.length || text !== URL_TEXT) {
    throw new Error(`самопроверка не прошла: mode=${mode} count=${count} text=${text}`);
  }
  console.log(`самопроверка OK: маска ${bestMask}, штраф ${bestScore}, текст «${text}»`);
}

// ---- PNG ----
const total = SIZE + QUIET * 2;
const W = total * SCALE;
const rows = [];
for (let y = 0; y < W; y++) {
  const row = Buffer.alloc(1 + W);
  for (let x = 0; x < W; x++) {
    const my = Math.floor(y / SCALE) - QUIET;
    const mx = Math.floor(x / SCALE) - QUIET;
    const dark = my >= 0 && my < SIZE && mx >= 0 && mx < SIZE && mods[my][mx];
    row[1 + x] = dark ? 0 : 255;
  }
  rows.push(row);
}
const raw = Buffer.concat(rows);

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
};

const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0);
ihdr.writeUInt32BE(W, 4);
ihdr[8] = 8;  // глубина цвета
ihdr[9] = 0;  // grayscale
const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk('IHDR', ihdr),
  chunk('IDAT', deflateSync(raw)),
  chunk('IEND', Buffer.alloc(0)),
]);
const outPath = join(ROOT, 'docs', 'qr-site.png');
writeFileSync(outPath, png);
console.log(`записан ${outPath} (${W}x${W}, ${png.length} байт)`);