// NI06 — "The World — Sunday 6 December 2026" (Build B, dense broadsheet)
// Draws the whole 1024x1024 front page from code: no external images, no network,
// fully deterministic (same bytes every run). Node 22, standard library only.
//
// Verified stories (all checked against primary sources on 6 Dec 2026, ~01:00 UTC):
// LEAD: Bitcoin's worst week since Mar 2020 — COINOTAG published 6 Dec 00:13 UTC
//   (BTC ~$43,311 Sun, -25% in a week, lost $50k 4 Dec, $45k 5 Dec, Sat low $40,907);
//   Finnhub live quote 6 Dec 01:01 UTC: $43,194. TradingView/Seeking Alpha 5 Dec
//   17:25 UTC: low $40,906.74 early Sat, worst weekly drop since Mar 2020.
// PANELS: Kyiv overnight strike Fri night into Sat (2 dead, 17 hurt, Suspilne HQ hit,
//   Zelenskyy: 25 cruise missiles + 123 drones — AP via europesays, 5 Dec 08:33 UTC) ·
//   Fort Hood firing squad Sat 5 Dec 1:17pm CT, 14 soldiers, first US military
//   execution since 1961 (USA Today/CNN/AP, 5 Dec) · China tunnel fire kills 26,
//   eastern China, truck blaze (state media Sat, Japan Today 6 Dec digest) ·
//   Reko Diq mine attack, 8 dead incl. 3 foreigners, 7 gunmen killed (SCMP, Sat) ·
//   Saudi coalition "decisive response" to Houthis Sat, Riyadh/Jeddah threatened
//   (Japan Today 6 Dec digest) · Gaza floods swamp tents, 500 ISF troops due in 60
//   days (Jeffers Thu 3 Dec / Guterres Fri 4 Dec; boy, 5, drowned Wed).
// ALSO TODAY: Bondi vigil Sun, 15,000 expected (Reuters, 6 Dec) · MI6 chief
//   Metreweli Sat 5 Dec, Doha: 600,000+ Russian troops killed, 1.6m casualties
//   (CNN/AP, 5 Dec 16:08 UTC) · Mangione "not a hero", lawyers seek 25-yr max
//   (court filing Sat, SCMP) · US probes friendly fire in F-16 loss (WSJ) ·
//   US jobs -6,000 in Nov, jobless 4% (Fri 4 Dec) · Trump names Waltz press
//   secretary from 1 Jan (Fri 4 Dec) · TSMC 5th Arizona fab, Trump there (Fri 4 Dec)
//   · Nvidia delays 10-Q, control lapses (5 Dec) · OpenAI + Anthropic found crypto
//   flaws, told US govt (Verge, in 6 Dec digest) · China satellite missile-intercept
//   test, late Oct (Reuters exclusive, reported Sat) · Trump 300% tariff warning
//   (Reagan Library, Fri 4 Dec) · 2 die in Channel crossing (BBC, 5 Dec 18:59 UTC).
// DATE CHECK: G20 IMF snub 3 Dec (Reuters) · Nobel ouster fallout 3 Dec (Trump post)
//   · Democrats seek Iran-war leverage in shutdown talks (Japan Today, 6 Dec digest).
// DROPPED after verification: House Democrats 258 seats (that Sunday was 22 NOV,
//   not 6 Dec — the brief's "reported on Sunday" was stale) · Nobel chief ousted
//   (Labour decision Wed 2 Dec, not 6 Dec) · crypto "below $2T / $51k" (3-4 Dec;
//   the 6 Dec news is the $40,907 low + Sunday price) · Kyiv "third straight day"
//   (that was Thu 4 Dec; the 5 Dec news is the overnight ballistic strike).
// 6 Dec 2026 is a SUNDAY (verified via `date -d 2026-12-06`).
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';

const W = 1024;
const H = 1024;

// ---------- palette ----------
const NAVY = [13, 39, 63, 255];
const NAVY_DK = [10, 30, 48, 255];
const CHART_BG = [16, 39, 63, 255];
const GRID = [70, 100, 130, 255];
const PAPER = [247, 243, 232, 255];
const WHITE = [255, 255, 255, 255];
const INK = [20, 32, 43, 255];
const GREY = [92, 102, 112, 255];
const GOLD = [232, 163, 23, 255];
const RED = [198, 52, 38, 255];
const BLUE = [31, 95, 168, 255];
const TEAL = [14, 124, 123, 255];
const AMBER = [183, 121, 31, 255];
const SLATE = [55, 71, 79, 255];
const PURPLE = [108, 74, 176, 255];
const SKY = [180, 205, 225, 255];

// ---------- PNG encoder (CRC32 + zlib, written from scratch) ----------
const CRC: number[] = (() => {
  const table: number[] = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table.push(c >>> 0);
  }
  return table;
})();
function crc32Of(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function pngChunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32Of(body), 0);
  return Buffer.concat([len, body, crc]);
}
function toPNG(rgba: Uint8Array, w: number, h: number): Buffer {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  const raw = Buffer.alloc(h * (1 + w * 4));
  for (let y = 0; y < h; y++) {
    raw[y * (1 + w * 4)] = 0;
    raw.set(rgba.subarray(y * w * 4, (y + 1) * w * 4), y * (1 + w * 4) + 1);
  }
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

// ---------- 5x7 bitmap font (uppercase, digits, punctuation) ----------
const GLYPHS: Record<string, string[]> = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01111'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
  J: ['00111', '00010', '00010', '00010', '00010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['11111', '00010', '00100', '00010', '00001', '10001', '01110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'],
  '.': ['00000', '00000', '00000', '00000', '00000', '01100', '01100'],
  ',': ['00000', '00000', '00000', '00000', '01100', '00100', '01000'],
  ':': ['00000', '01100', '01100', '00000', '01100', '01100', '00000'],
  ';': ['00000', '01100', '01100', '00000', '01100', '00100', '01000'],
  "'": ['00100', '00100', '01000', '00000', '00000', '00000', '00000'],
  '"': ['01010', '01010', '00000', '00000', '00000', '00000', '00000'],
  '!': ['00100', '00100', '00100', '00100', '00100', '00000', '00100'],
  '?': ['01110', '10001', '00001', '00110', '00100', '00000', '00100'],
  '-': ['00000', '00000', '00000', '01110', '00000', '00000', '00000'],
  '·': ['00000', '00000', '01100', '01100', '00000', '00000', '00000'],
  '/': ['00001', '00010', '00010', '00100', '01000', '01000', '10000'],
  '(': ['00010', '00100', '01000', '01000', '01000', '00100', '00010'],
  ')': ['01000', '00100', '00010', '00010', '00010', '00100', '01000'],
  '&': ['01100', '10010', '10100', '01000', '10101', '10010', '01101'],
  '%': ['11001', '11010', '00010', '00100', '01000', '01011', '10011'],
  '+': ['00000', '00100', '00100', '01110', '00100', '00100', '00000'],
  '=': ['00000', '00000', '11111', '00000', '11111', '00000', '00000'],
  $: ['00100', '01111', '10100', '01110', '00101', '11110', '00100'],
};
function glyphFor(ch: string): string[] {
  if (ch === '—' || ch === '–') return GLYPHS['-'];
  if (ch === '’' || ch === '‘' || ch === '`') return GLYPHS["'"];
  if (ch === '“' || ch === '”') return GLYPHS['"'];
  return GLYPHS[ch] || GLYPHS[' '];
}

// ---------- canvas: pixel buffer + vector primitives + bitmap text ----------
type RGBA = [number, number, number, number];
class Page {
  buf: Uint8Array;
  constructor() {
    this.buf = new Uint8Array(W * H * 4);
  }
  px(x: number, y: number, c: RGBA): void {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const i = (y * W + x) * 4;
    this.buf[i] = c[0];
    this.buf[i + 1] = c[1];
    this.buf[i + 2] = c[2];
    this.buf[i + 3] = c[3];
  }
  fill(x: number, y: number, w: number, h: number, c: RGBA): void {
    const x0 = Math.max(0, Math.floor(x));
    const y0 = Math.max(0, Math.floor(y));
    const x1 = Math.min(W, Math.ceil(x + w));
    const y1 = Math.min(H, Math.ceil(y + h));
    for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) this.px(xx, yy, c);
  }
  hline(x: number, y: number, w: number, c: RGBA): void {
    this.fill(x, y, w, 1, c);
  }
  vline(x: number, y: number, h: number, c: RGBA): void {
    this.fill(x, y, 1, h, c);
  }
  seg(x0: number, y0: number, x1: number, y1: number, c: RGBA, th: number): void {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const steps = Math.max(Math.abs(dx), Math.abs(dy), 1);
    const r = Math.floor(th / 2);
    for (let i = 0; i <= steps; i++) {
      this.fill(Math.round(x0 + (dx * i) / steps) - r, Math.round(y0 + (dy * i) / steps) - r, th, th, c);
    }
  }
  disc(cx: number, cy: number, r: number, c: RGBA): void {
    for (let y = -r; y <= r; y++) {
      const half = Math.floor(Math.sqrt(r * r - y * y));
      for (let x = -half; x <= half; x++) this.px(cx + x, cy + y, c);
    }
  }
  ring(cx: number, cy: number, r: number, th: number, c: RGBA): void {
    for (let a = 0; a < 360; a += 1) {
      const rad = (a * Math.PI) / 180;
      for (let t = 0; t < th; t++) {
        this.px(Math.round(cx + (r - t) * Math.cos(rad)), Math.round(cy + (r - t) * Math.sin(rad)), c);
      }
    }
  }
  // filled polygon, scanline fill
  poly(pts: [number, number][], c: RGBA): void {
    let minY = H;
    let maxY = 0;
    for (const p of pts) {
      minY = Math.min(minY, Math.floor(p[1]));
      maxY = Math.max(maxY, Math.ceil(p[1]));
    }
    for (let y = minY; y <= maxY; y++) {
      const xs: number[] = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        const b = pts[(i + 1) % pts.length];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
          xs.push(a[0] + ((y - a[1]) * (b[0] - a[0])) / (b[1] - a[1]));
        }
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const x0 = Math.max(0, Math.ceil(xs[k]));
        const x1 = Math.min(W - 1, Math.floor(xs[k + 1]));
        for (let x = x0; x <= x1; x++) this.px(x, y, c);
      }
    }
  }
  // ---------- text ----------
  measure(s: string, sc: number): number {
    return s.length > 0 ? s.length * 6 * sc - sc : 0;
  }
  text(x: number, y: number, s: string, sc: number, c: RGBA): void {
    let cx = x;
    for (const ch of s) {
      const g = glyphFor(ch);
      for (let r = 0; r < 7; r++) {
        for (let col = 0; col < 5; col++) {
          if (g[r][col] === '1') this.fill(cx + col * sc, y + r * sc, sc, sc, c);
        }
      }
      cx += 6 * sc;
    }
  }
  textC(cx: number, y: number, s: string, sc: number, c: RGBA): void {
    this.text(cx - Math.floor(this.measure(s, sc) / 2), y, s, sc, c);
  }
  textR(x: number, y: number, s: string, sc: number, c: RGBA): void {
    this.text(x - this.measure(s, sc), y, s, sc, c);
  }
  wrap(s: string, maxW: number, sc: number): string[] {
    const words = s.split(' ');
    const lines: string[] = [];
    let cur = '';
    for (const w of words) {
      const t = cur === '' ? w : cur + ' ' + w;
      if (this.measure(t, sc) <= maxW) cur = t;
      else {
        if (cur !== '') lines.push(cur);
        cur = w;
      }
    }
    if (cur !== '') lines.push(cur);
    return lines;
  }
}

// ---------- icons, drawn on a 48-unit grid inside (ox,oy) of size s ----------
function drawIcon(pg: Page, kind: string, ox: number, oy: number, s: number, c: RGBA): void {
  const u = s / 48;
  const X = (v: number): number => Math.round(ox + v * u);
  const Y = (v: number): number => Math.round(oy + v * u);
  if (kind === 'burst') {
    // explosion star: 8 spikes around a core
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      const a2 = a + Math.PI / 8;
      pg.poly(
        [
          [X(24) + Math.round(6 * u * Math.cos(a)), Y(24) + Math.round(6 * u * Math.sin(a))],
          [X(24) + Math.round(22 * u * Math.cos(a)), Y(24) + Math.round(22 * u * Math.sin(a))],
          [X(24) + Math.round(6 * u * Math.cos(a2)), Y(24) + Math.round(6 * u * Math.sin(a2))],
        ],
        c,
      );
    }
    pg.disc(X(24), Y(24), Math.round(8 * u), c);
    pg.disc(X(24), Y(24), Math.round(4 * u), GOLD);
  } else if (kind === 'court') {
    pg.poly([[X(4), Y(20)], [X(24), Y(6)], [X(44), Y(20)]], c);
    pg.fill(X(9), Y(22), Math.round(4 * u), Math.round(18 * u), c);
    pg.fill(X(22), Y(22), Math.round(4 * u), Math.round(18 * u), c);
    pg.fill(X(35), Y(22), Math.round(4 * u), Math.round(18 * u), c);
    pg.fill(X(4), Y(42), Math.round(40 * u), Math.round(4 * u), c);
  } else if (kind === 'flame') {
    pg.poly([[X(24), Y(4)], [X(38), Y(22)], [X(42), Y(34)], [X(24), Y(46)], [X(6), Y(34)], [X(10), Y(22)]], RED);
    pg.poly([[X(24), Y(22)], [X(32), Y(32)], [X(24), Y(42)], [X(16), Y(32)]], GOLD);
  } else if (kind === 'mountain') {
    pg.poly([[X(4), Y(44)], [X(24), Y(8)], [X(44), Y(44)]], c);
    pg.poly([[X(19), Y(18)], [X(24), Y(8)], [X(29), Y(18)], [X(25), Y(21)], [X(22), Y(21)]], WHITE);
    pg.seg(X(24), Y(8), X(24), Y(2), RED, 2);
    pg.poly([[X(24), Y(2)], [X(34), Y(5)], [X(24), Y(8)]], RED);
  } else if (kind === 'rocket') {
    pg.poly([[X(24), Y(4)], [X(32), Y(20)], [X(32), Y(34)], [X(24), Y(40)], [X(16), Y(34)], [X(16), Y(20)]], c);
    pg.disc(X(24), Y(16), Math.round(4 * u), WHITE);
    pg.poly([[X(16), Y(34)], [X(10), Y(44)], [X(16), Y(40)]], RED);
    pg.poly([[X(32), Y(34)], [X(38), Y(44)], [X(32), Y(40)]], RED);
    pg.poly([[X(24), Y(40)], [X(28), Y(46)], [X(20), Y(46)]], GOLD);
  } else if (kind === 'wave') {
    pg.seg(X(4), Y(16), X(16), Y(16), c, Math.max(2, Math.round(3 * u)));
    pg.seg(X(12), Y(24), X(24), Y(24), c, Math.max(2, Math.round(3 * u)));
    pg.seg(X(24), Y(32), X(36), Y(32), c, Math.max(2, Math.round(3 * u)));
    pg.seg(X(32), Y(40), X(44), Y(40), c, Math.max(2, Math.round(3 * u)));
    pg.poly([[X(24), Y(4)], [X(30), Y(12)], [X(18), Y(12)]], c);
  } else if (kind === 'candle') {
    pg.fill(X(20), Y(20), Math.round(8 * u), Math.round(24 * u), c);
    pg.poly([[X(24), Y(4)], [X(29), Y(14)], [X(24), Y(18)], [X(19), Y(14)]], GOLD);
    pg.fill(X(14), Y(44), Math.round(20 * u), Math.round(3 * u), c);
  } else if (kind === 'eye') {
    pg.ring(X(24), Y(24), Math.round(15 * u), Math.max(2, Math.round(3 * u)), c);
    pg.disc(X(24), Y(24), Math.round(6 * u), c);
    pg.poly([[X(4), Y(24)], [X(12), Y(18)], [X(12), Y(30)]], c);
    pg.poly([[X(44), Y(24)], [X(36), Y(18)], [X(36), Y(30)]], c);
  } else if (kind === 'gavel') {
    pg.fill(X(8), Y(10), Math.round(26 * u), Math.round(12 * u), c);
    pg.seg(X(30), Y(22), X(42), Y(40), c, Math.max(2, Math.round(4 * u)));
    pg.fill(X(4), Y(40), Math.round(20 * u), Math.round(4 * u), c);
  } else if (kind === 'plane') {
    pg.poly([[X(6), Y(26)], [X(30), Y(26)], [X(44), Y(20)], [X(44), Y(24)], [X(30), Y(32)], [X(6), Y(32)]], c);
    pg.poly([[X(22), Y(26)], [X(28), Y(12)], [X(32), Y(26)]], c);
    pg.poly([[X(24), Y(32)], [X(28), Y(42)], [X(32), Y(32)]], c);
  } else if (kind === 'down') {
    pg.poly([[X(24), Y(42)], [X(36), Y(24)], [X(28), Y(24)], [X(28), Y(6)], [X(20), Y(6)], [X(20), Y(24)], [X(12), Y(24)]], c);
  } else if (kind === 'mic') {
    pg.fill(X(18), Y(6), Math.round(12 * u), Math.round(22 * u), c);
    pg.poly([[X(14), Y(28)], [X(34), Y(28)], [X(24), Y(38)]], c);
    pg.vline(X(24), Y(38), Math.round(6 * u), c);
    pg.fill(X(14), Y(44), Math.round(20 * u), Math.round(3 * u), c);
  } else if (kind === 'chip') {
    pg.fill(X(12), Y(12), Math.round(24 * u), Math.round(24 * u), c);
    pg.fill(X(18), Y(18), Math.round(12 * u), Math.round(12 * u), WHITE);
    for (let i = 0; i < 3; i++) {
      pg.fill(X(16 + i * 8), Y(6), Math.round(3 * u), Math.round(6 * u), c);
      pg.fill(X(16 + i * 8), Y(36), Math.round(3 * u), Math.round(6 * u), c);
      pg.fill(X(6), Y(16 + i * 8), Math.round(6 * u), Math.round(3 * u), c);
      pg.fill(X(36), Y(16 + i * 8), Math.round(6 * u), Math.round(3 * u), c);
    }
  } else if (kind === 'doc') {
    pg.fill(X(12), Y(4), Math.round(24 * u), Math.round(40 * u), c);
    pg.fill(X(15), Y(7), Math.round(18 * u), Math.round(34 * u), WHITE);
    pg.hline(X(18), Y(13), Math.round(12 * u), GREY);
    pg.hline(X(18), Y(19), Math.round(12 * u), GREY);
    pg.hline(X(18), Y(25), Math.round(8 * u), GREY);
    pg.disc(X(30), Y(36), Math.round(5 * u), RED);
  } else if (kind === 'key') {
    pg.ring(X(18), Y(18), Math.round(10 * u), Math.max(2, Math.round(4 * u)), c);
    pg.seg(X(26), Y(26), X(42), Y(42), c, Math.max(2, Math.round(4 * u)));
    pg.seg(X(36), Y(36), X(36), Y(30), c, Math.max(2, Math.round(3 * u)));
    pg.seg(X(40), Y(40), X(40), Y(34), c, Math.max(2, Math.round(3 * u)));
  } else if (kind === 'sat') {
    pg.fill(X(18), Y(18), Math.round(12 * u), Math.round(12 * u), c);
    pg.fill(X(4), Y(14), Math.round(12 * u), Math.round(20 * u), BLUE);
    pg.fill(X(32), Y(14), Math.round(12 * u), Math.round(20 * u), BLUE);
    pg.seg(X(6), Y(6), X(14), Y(14), c, 2);
    pg.disc(X(6), Y(6), Math.round(3 * u), GOLD);
  } else if (kind === 'tag') {
    pg.poly([[X(10), Y(10)], [X(30), Y(10)], [X(42), Y(22)], [X(42), Y(38)], [X(26), Y(38)], [X(10), Y(22)]], c);
    pg.disc(X(18), Y(18), Math.round(4 * u), WHITE);
  } else if (kind === 'boat') {
    pg.poly([[X(6), Y(26)], [X(42), Y(26)], [X(36), Y(38)], [X(12), Y(38)]], c);
    pg.vline(X(24), Y(26), Math.round(16 * u), c);
    pg.poly([[X(24), Y(10)], [X(34), Y(14)], [X(24), Y(18)]], RED);
  }
}

// ---------- stories ----------
type Story = { tag: string; head: string; sub1: string; sub2: string; color: RGBA; icon: string };
const STORIES: Story[] = [
  { tag: 'UKRAINE', head: 'KYIV HIT AGAIN OVERNIGHT', sub1: '2 DEAD, 17 HURT · TV HIT', sub2: '25 CRUISE MISSILES DOWNED', color: BLUE, icon: 'burst' },
  { tag: 'FORT HOOD', head: 'FIRING SQUAD AT FORT HOOD', sub1: 'FIRST US MILITARY', sub2: 'EXECUTION SINCE 1961', color: SLATE, icon: 'court' },
  { tag: 'CHINA', head: 'TUNNEL FIRE KILLS 26', sub1: 'TRUCK BLAZE TRAPS', sub2: 'DRIVERS IN EAST CHINA', color: RED, icon: 'flame' },
  { tag: 'PAKISTAN', head: '8 DEAD AT REKO DIQ MINE', sub1: '3 FOREIGNERS AMONG', sub2: 'DEAD · 7 GUNMEN KILLED', color: AMBER, icon: 'mountain' },
  { tag: 'YEMEN', head: 'SAUDIS HIT BACK AT HOUTHIS', sub1: 'RIYADH AND JEDDAH', sub2: 'THREATENED IN TURN', color: PURPLE, icon: 'rocket' },
  { tag: 'GAZA', head: 'FLOODS SWAMP GAZA TENTS', sub1: '500 TROOPS DUE IN', sub2: '60 DAYS · BOY, 5, DROWNED', color: TEAL, icon: 'wave' },
];
type Mini = { head: string; color: RGBA; icon: string };
const MINIS: Mini[] = [
  { head: 'BONDI VIGIL: 15,000', color: BLUE, icon: 'candle' },
  { head: 'MI6: 600,000 DEAD', color: RED, icon: 'eye' },
  { head: "MANGIONE: 'NOT A HERO'", color: SLATE, icon: 'gavel' },
  { head: 'F-16: FRIENDLY FIRE?', color: TEAL, icon: 'plane' },
  { head: 'US JOBS: -6,000', color: AMBER, icon: 'down' },
  { head: 'WALTZ IS PRESS CHIEF', color: PURPLE, icon: 'mic' },
  { head: 'TSMC: 5TH ARIZONA FAB', color: BLUE, icon: 'chip' },
  { head: 'NVIDIA DELAYS 10-Q', color: RED, icon: 'doc' },
  { head: 'OPENAI: CRYPTO FLAWS', color: TEAL, icon: 'key' },
  { head: 'CHINA SPACE TEST', color: SLATE, icon: 'sat' },
  { head: 'TRUMP: 300% TARIFFS', color: AMBER, icon: 'tag' },
  { head: '2 DIE IN CHANNEL', color: BLUE, icon: 'boat' },
];
const DATE_LINES = [
  'DATE CHECK - SUN 6 DEC: BITCOIN REPORT · BONDI VIGIL · IRAN-WAR LEVERAGE.',
  'SAT 5 DEC: FORT HOOD · KYIV · TUNNEL FIRE · REKO DIQ · SAUDI STRIKES ·',
  'MI6 600,000 · MANGIONE · F-16 PROBE · NVIDIA · OPENAI · CHANNEL DEATHS.',
  'FRI 4 DEC: GAZA 500 TROOPS · US JOBS -6,000 · WALTZ · TSMC · TARIFFS.',
  'EARLIER: CHINA SPACE TEST (OCT, REPORTED SAT) · G20 IMF SNUB 3 DEC ·',
  'NOBEL OUSTER FALLOUT 3 DEC. ALL STORIES FIRST REPORTED ON THE DAY SHOWN.',
];

// ---------- lead chart art: bitcoin plunges from $59,944 to $43,194 ----------
function drawChart(pg: Page): void {
  const x0 = 32;
  const y0 = 122;
  const w = 960;
  const h = 174;
  pg.fill(x0, y0, w, h, CHART_BG);
  // grid
  for (let gx = x0 + 120; gx < x0 + w; gx += 120) pg.vline(gx, y0 + 8, h - 16, GRID);
  for (let gy = y0 + 30; gy < y0 + h; gy += 30) pg.hline(x0 + 8, gy, w - 16, GRID);
  // price labels on the left
  pg.text(x0 + 24, y0 + 12, 'BITCOIN · SUNDAY 01:01 UTC', 2, SKY);
  pg.text(x0 + 24, y0 + 40, '$43,194', 6, GOLD);
  pg.text(x0 + 24, y0 + 96, 'WEEK AGO $59,944', 2, WHITE);
  pg.text(x0 + 24, y0 + 116, 'SAT LOW $40,907', 2, WHITE);
  pg.text(x0 + 24, y0 + 136, 'DOWN 25% IN A WEEK', 2, GOLD);
  // red down arrow beside the price
  pg.poly(
    [
      [x0 + 300, y0 + 52],
      [x0 + 322, y0 + 52],
      [x0 + 311, y0 + 72],
    ],
    RED,
  );
  // plunging line, left (week ago, high) to right (Sunday, low)
  const pts: [number, number][] = [
    [x0 + 360, y0 + 26],
    [x0 + 450, y0 + 34],
    [x0 + 530, y0 + 52],
    [x0 + 610, y0 + 88],
    [x0 + 690, y0 + 118],
    [x0 + 770, y0 + 108],
    [x0 + 850, y0 + 138],
    [x0 + 928, y0 + 152],
  ];
  for (let i = 0; i + 1 < pts.length; i++) {
    pg.seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], RED, 5);
  }
  for (const p of pts) pg.disc(p[0], p[1], 5, WHITE);
  pg.disc(pts[pts.length - 1][0], pts[pts.length - 1][1], 7, GOLD);
  pg.text(x0 + 360, y0 + 8, '$59,944', 2, WHITE);
  // gold frame
  pg.fill(x0, y0, w, 3, GOLD);
  pg.fill(x0, y0 + h - 3, w, 3, GOLD);
  pg.fill(x0, y0, 3, h, GOLD);
  pg.fill(x0 + w - 3, y0, 3, h, GOLD);
}

// ---------- the front page ----------
function drawFront(pg: Page): void {
  pg.fill(0, 0, W, H, PAPER);
  pg.fill(0, 0, W, 4, NAVY);
  pg.fill(0, H - 4, W, 4, NAVY);
  pg.fill(0, 0, 4, H, NAVY);
  pg.fill(W - 4, 0, 4, H, NAVY);

  // ---- masthead ----
  pg.fill(0, 0, W, 116, NAVY);
  pg.text(32, 16, 'THE WORLD', 8, WHITE);
  pg.text(32, 76, 'SUNDAY 6 DECEMBER 2026', 4, WHITE);
  pg.textR(992, 24, 'ONE DAY · ONE PAGE', 2, SKY);
  pg.textR(992, 84, 'SUNDAY EDITION', 2, GOLD);
  pg.fill(32, 112, 960, 4, GOLD);

  // ---- lead chart + headline ----
  drawChart(pg);
  pg.text(32, 304, "BITCOIN'S WORST WEEK SINCE 2020", 5, INK);
  pg.text(32, 346, 'BTC NEAR $43,000 ON SUNDAY AFTER $40,907 LOW · DOWN 25% IN A WEEK', 2, RED);
  pg.fill(32, 374, 960, 3, NAVY);

  // ---- numbers strip ----
  pg.fill(32, 382, 960, 30, NAVY);
  pg.textC(512, 389, 'BTC $43,194 · -25% WEEK · 600,000 DEAD · 26 KILLED · 15,000 AT BONDI', 2, WHITE);

  // ---- story panels (3 x 2) ----
  const colX = [32, 356, 680];
  const rowY = [420, 580];
  for (let i = 0; i < 6; i++) {
    const s = STORIES[i];
    const x = colX[i % 3];
    const y = rowY[Math.floor(i / 3)];
    pg.fill(x, y, 312, 152, WHITE);
    pg.fill(x, y, 312, 6, s.color);
    pg.fill(x, y + 149, 312, 3, s.color);
    drawIcon(pg, s.icon, x + 12, y + 14, 44, s.color);
    pg.text(x + 64, y + 26, s.tag, 2, s.color);
    const lines = pg.wrap(s.head, 288, 3);
    for (let li = 0; li < Math.min(2, lines.length); li++) {
      pg.text(x + 12, y + 68 + li * 24, lines[li], 3, INK);
    }
    pg.text(x + 12, y + 118, s.sub1, 2, GREY);
    pg.text(x + 12, y + 132, s.sub2, 2, GREY);
  }

  // ---- also today ----
  pg.text(32, 742, 'ALSO TODAY', 3, INK);
  pg.fill(32, 768, 960, 3, GOLD);
  const miniX = [32, 356, 680];
  const miniY = [778, 812, 846, 880];
  for (let i = 0; i < 12; i++) {
    const m = MINIS[i];
    const x = miniX[i % 3];
    const y = miniY[Math.floor(i / 3)];
    pg.fill(x, y, 312, 30, WHITE);
    pg.fill(x, y, 6, 30, m.color);
    drawIcon(pg, m.icon, x + 12, y + 4, 22, m.color);
    pg.text(x + 40, y + 9, m.head, 2, INK);
  }

  // ---- date check ----
  pg.fill(32, 918, 960, 98, NAVY);
  for (let i = 0; i < DATE_LINES.length; i++) {
    pg.text(48, 924 + i * 15, DATE_LINES[i], 2, WHITE);
  }
}

// ---------- main ----------
function main(): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
  mkdirSync(outDir, { recursive: true });
  const pg = new Page();
  drawFront(pg);
  writeFileSync(join(outDir, 'entry.png'), toPNG(pg.buf, W, H));
}

main();
