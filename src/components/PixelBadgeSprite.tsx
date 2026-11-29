import { useEffect, useRef } from 'react';
import { normalizeBadgeSpriteKey } from '../game/clientFeatures';
import type { CustomBadgeDef } from '../game/types';

const badgeCanvasCache = new Map<string, HTMLCanvasElement>();

function makeCanvas(w: number, h: number): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
} {
  if (typeof document !== 'undefined') {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
    ctx.imageSmoothingEnabled = false;
    return { canvas, ctx };
  }
  // Headless Node test environment stub
  const pixelBuf = new Uint8ClampedArray(w * h * 4);
  let currentColor = [255, 212, 0, 255];
  const parseHex = (col: string): [number, number, number, number] => {
    if (!col || col === 'transparent') return [0, 0, 0, 0];
    if (col.startsWith('#')) {
      const hex = col.slice(1);
      if (hex.length === 3) {
        return [
          parseInt(hex[0] + hex[0], 16),
          parseInt(hex[1] + hex[1], 16),
          parseInt(hex[2] + hex[2], 16),
          255,
        ];
      }
      if (hex.length >= 6) {
        return [
          parseInt(hex.slice(0, 2), 16),
          parseInt(hex.slice(2, 4), 16),
          parseInt(hex.slice(4, 6), 16),
          255,
        ];
      }
    }
    return [255, 212, 0, 255];
  };
  const fakeCtx = {
    imageSmoothingEnabled: false,
    set fillStyle(val: string) {
      currentColor = parseHex(val);
    },
    get fillStyle() {
      return '#000000';
    },
    clearRect(x: number, y: number, cw: number, ch: number) {
      for (let py = Math.max(0, y); py < Math.min(h, y + ch); py++) {
        for (let px = Math.max(0, x); px < Math.min(w, x + cw); px++) {
          const idx = (py * w + px) * 4;
          pixelBuf[idx] = 0;
          pixelBuf[idx + 1] = 0;
          pixelBuf[idx + 2] = 0;
          pixelBuf[idx + 3] = 0;
        }
      }
    },
    fillRect(x: number, y: number, cw: number, ch: number) {
      const ix = Math.round(x);
      const iy = Math.round(y);
      const iw = Math.round(cw);
      const ih = Math.round(ch);
      for (let py = Math.max(0, iy); py < Math.min(h, iy + ih); py++) {
        for (let px = Math.max(0, ix); px < Math.min(w, ix + iw); px++) {
          const idx = (py * w + px) * 4;
          pixelBuf[idx] = currentColor[0];
          pixelBuf[idx + 1] = currentColor[1];
          pixelBuf[idx + 2] = currentColor[2];
          pixelBuf[idx + 3] = currentColor[3];
        }
      }
    },
    getImageData() {
      return { data: pixelBuf, width: w, height: h };
    },
    putImageData(img: { data: Uint8ClampedArray }) {
      pixelBuf.set(img.data);
    },
    drawImage(src: unknown) {
      const s = src as { _buf?: Uint8ClampedArray };
      if (s && s._buf) {
        for (let i = 0; i < pixelBuf.length; i += 4) {
          if (s._buf[i + 3] > 0) {
            pixelBuf[i] = s._buf[i];
            pixelBuf[i + 1] = s._buf[i + 1];
            pixelBuf[i + 2] = s._buf[i + 2];
            pixelBuf[i + 3] = s._buf[i + 3];
          }
        }
      }
    },
  } as unknown as CanvasRenderingContext2D;

  const fakeCanvas = {
    width: w,
    height: h,
    _buf: pixelBuf,
    getContext: () => fakeCtx,
  } as unknown as HTMLCanvasElement;

  return { canvas: fakeCanvas, ctx: fakeCtx };
}

function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

const TINY_FONT: Record<string, string[]> = {
  A: ['010', '101', '111', '101', '101'],
  B: ['110', '101', '110', '101', '110'],
  C: ['011', '100', '100', '100', '011'],
  D: ['110', '101', '101', '101', '110'],
  E: ['111', '100', '110', '100', '111'],
  F: ['111', '100', '110', '100', '100'],
  G: ['011', '100', '101', '101', '011'],
  H: ['101', '101', '111', '101', '101'],
  I: ['111', '010', '010', '010', '111'],
  L: ['100', '100', '100', '100', '111'],
  M: ['101', '111', '111', '101', '101'],
  N: ['101', '111', '111', '111', '101'],
  O: ['010', '101', '101', '101', '010'],
  P: ['110', '101', '110', '100', '100'],
  R: ['110', '101', '110', '101', '101'],
  S: ['011', '100', '010', '001', '110'],
  T: ['111', '010', '010', '010', '010'],
  U: ['101', '101', '101', '101', '111'],
  V: ['101', '101', '101', '101', '010'],
  X: ['101', '101', '010', '101', '101'],
  '2': ['110', '001', '010', '100', '111'],
  '6': ['011', '100', '110', '101', '010'],
  $: ['0111', '1100', '0110', '0011', '1110'],
};

function drawPixelWord(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
  shadow?: string
) {
  let cx = x;
  for (const ch of text) {
    const glyph = TINY_FONT[ch];
    if (!glyph) {
      cx += 3;
      continue;
    }
    const gw = glyph[0].length;
    for (let ry = 0; ry < glyph.length; ry++) {
      for (let rx = 0; rx < gw; rx++) {
        if (glyph[ry][rx] === '1') {
          if (shadow) px(ctx, cx + rx, y + ry + 1, 1, 1, shadow);
          px(ctx, cx + rx, y + ry, 1, 1, color);
        }
      }
    }
    cx += gw + 1;
  }
}

function finalizeCustomShapedBadge40(
  srcCanvas: HTMLCanvasElement,
  unlocked: boolean
): HTMLCanvasElement {
  const W = 40;
  const H = 40;
  const { canvas: out, ctx: outCtx } = makeCanvas(W, H);
  const sCtx = srcCanvas.getContext('2d', { willReadFrequently: true })!;
  const img = sCtx.getImageData(0, 0, W, H);
  const data = img.data;

  if (!unlocked) {
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] === 0) continue;
      const lum = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
      const toned = Math.max(52, Math.min(182, Math.round(lum * 0.72 + 24)));
      data[i] = Math.max(40, toned - 8);
      data[i + 1] = toned;
      data[i + 2] = Math.min(200, toned + 12);
    }
    sCtx.putImageData(img, 0, 0);
  }

  // Crisp 1px solid #111827 outer silhouette contour around all opaque pixels
  const outlineColor = unlocked ? '#111827' : '#1e293b';
  outCtx.fillStyle = outlineColor;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const idx = (y * W + x) * 4;
      if (data[idx + 3] > 20) continue;
      const hasNeighbor =
        (x > 0 && data[(y * W + (x - 1)) * 4 + 3] > 20) ||
        (x < W - 1 && data[(y * W + (x + 1)) * 4 + 3] > 20) ||
        (y > 0 && data[((y - 1) * W + x) * 4 + 3] > 20) ||
        (y < H - 1 && data[((y + 1) * W + x) * 4 + 3] > 20);
      if (hasNeighbor) {
        outCtx.fillRect(x, y, 1, 1);
      }
    }
  }

  outCtx.drawImage(srcCanvas, 0, 0);

  if (!unlocked) {
    px(outCtx, 27, 26, 11, 12, '#111827');
    px(outCtx, 29, 23, 7, 4, '#111827');
    px(outCtx, 30, 24, 5, 3, '#cbd5e1');
    px(outCtx, 31, 25, 3, 2, '#111827');
    px(outCtx, 28, 27, 9, 10, '#94a3b8');
    px(outCtx, 28, 27, 9, 2, '#e2e8f0');
    px(outCtx, 32, 30, 2, 4, '#1e293b');
  }

  return out;
}

/**
 * Helper to draw a distinct Dragon Head profile (DRG1 Fire, DRG_JADE Jade, DRG_FROST Frost, DRG_GOLD Gold)
 */
function drawDragonBadgeEmblem(
  s: CanvasRenderingContext2D,
  variant: 'fire' | 'jade' | 'frost' | 'gold'
) {
  const palette =
    variant === 'jade'
      ? {
          dark: '#064e3b',
          mid: '#16a34a',
          hi: '#4ade80',
          horn1: '#fde047',
          horn2: '#ca8a04',
          eye: '#fef08a',
          breath1: '#22c55e',
          breath2: '#86efac',
          breathHi: '#ffffff',
        }
      : variant === 'frost'
      ? {
          dark: '#0c4a6e',
          mid: '#0284c7',
          hi: '#7dd3fc',
          horn1: '#e0f2fe',
          horn2: '#38bdf8',
          eye: '#ffffff',
          breath1: '#38bdf8',
          breath2: '#bae6fd',
          breathHi: '#ffffff',
        }
      : variant === 'gold'
      ? {
          dark: '#78350f',
          mid: '#eab308',
          hi: '#fef08a',
          horn1: '#ffffff',
          horn2: '#f59e0b',
          eye: '#ef4444',
          breath1: '#f59e0b',
          breath2: '#fde047',
          breathHi: '#ffffff',
        }
      : {
          dark: '#7f1d1d',
          mid: '#dc2626',
          hi: '#f87171',
          horn1: '#ffd400',
          horn2: '#d97706',
          eye: '#fef08a',
          breath1: '#ea580c',
          breath2: '#facc15',
          breathHi: '#ffffff',
        };

  // Sculpted armored neck & dorsal ridge scales
  px(s, 5, 22, 11, 14, palette.dark);
  px(s, 7, 18, 12, 16, palette.mid);
  px(s, 6, 20, 2, 11, palette.horn1);
  px(s, 9, 25, 5, 2, palette.hi);
  px(s, 9, 30, 5, 2, palette.hi);

  // Variant-specific horns / crest silhouette so even the 4 dragon silhouettes differ!
  if (variant === 'jade') {
    // Swept dual curved eastern jade horns + whisker tendril
    px(s, 4, 8, 7, 3, palette.horn1);
    px(s, 8, 10, 6, 4, palette.horn2);
    px(s, 12, 6, 5, 5, palette.horn1);
    px(s, 23, 21, 5, 2, palette.horn1);
  } else if (variant === 'frost') {
    // Jagged vertical ice crystal crown spires
    px(s, 7, 4, 3, 9, palette.horn1);
    px(s, 11, 6, 3, 8, palette.horn2);
    px(s, 15, 3, 3, 9, palette.horn1);
  } else if (variant === 'gold') {
    // Imperial triple-crown golden horns with ruby jewel
    px(s, 6, 5, 4, 7, palette.horn1);
    px(s, 11, 3, 4, 9, palette.horn1);
    px(s, 16, 5, 4, 7, palette.horn1);
    px(s, 7, 10, 12, 3, palette.horn2);
    px(s, 12, 10, 2, 2, '#ef4444');
  } else {
    // Classic swept fire dragon horns
    px(s, 6, 6, 5, 4, palette.horn1);
    px(s, 4, 4, 4, 4, '#ffffff');
    px(s, 10, 9, 5, 7, palette.horn2);
    px(s, 15, 5, 4, 6, palette.horn1);
  }

  // Dragon skull, brow ridge & snout
  px(s, 11, 12, 15, 9, palette.mid);
  px(s, 12, 12, 12, 2, palette.hi);
  px(s, 22, 14, 7, 5, palette.dark);
  px(s, 23, 14, 5, 2, palette.mid);

  // Fierce glowing eye
  px(s, 16, 14, 4, 3, '#111827');
  px(s, 17, 14, 2, 2, palette.eye);

  // Lower jaw & sharp white fangs
  px(s, 17, 23, 11, 4, palette.dark);
  px(s, 23, 19, 2, 2, '#ffffff');
  px(s, 26, 19, 2, 2, '#ffffff');
  px(s, 24, 21, 2, 2, '#ffffff');

  // Roaring elemental breath plume
  px(s, 28, 16, 6, 7, palette.breath1);
  px(s, 31, 13, 6, 9, palette.breath2);
  px(s, 34, 11, 4, 6, palette.breathHi);
  px(s, 30, 18, 3, 3, palette.breathHi);
}

/**
 * Deterministic 8-shape geometric emblem generator for any custom or unknown Housekeeping badge code
 * (NEVER renders a generic purple lantern/shield!)
 */
function drawDeterministicCustomEmblem(s: CanvasRenderingContext2D, codeStr: string) {
  let hash = 0;
  for (let i = 0; i < codeStr.length; i++) {
    hash = (hash * 31 + codeStr.charCodeAt(i)) >>> 0;
  }
  const shapeIdx = hash % 6;
  const palettes = [
    { c1: '#eab308', c2: '#b45309', hi: '#fef08a', core: '#dc2626' },
    { c1: '#0284c7', c2: '#0c4a6e', hi: '#7dd3fc', core: '#facc15' },
    { c1: '#16a34a', c2: '#064e3b', hi: '#86efac', core: '#fef08a' },
    { c1: '#e11d48', c2: '#881337', hi: '#fda4af', core: '#fde047' },
    { c1: '#ea580c', c2: '#7c2d12', hi: '#fdba74', core: '#38bdf8' },
    { c1: '#0d9488', c2: '#134e4a', hi: '#5eead4', core: '#ffffff' },
  ];
  const pal = palettes[(hash >> 3) % palettes.length];

  if (shapeIdx === 0) {
    // 8-Point Radiant Star Emblem
    px(s, 18, 3, 4, 34, pal.c2);
    px(s, 3, 18, 34, 4, pal.c2);
    px(s, 9, 9, 22, 22, pal.c1);
    px(s, 11, 11, 18, 4, pal.hi);
    px(s, 15, 15, 10, 10, pal.core);
    px(s, 17, 17, 3, 3, '#ffffff');
  } else if (shapeIdx === 1) {
    // Faceted Octagonal Gem
    px(s, 13, 4, 14, 32, pal.c2);
    px(s, 4, 13, 32, 14, pal.c2);
    px(s, 8, 8, 24, 24, pal.c1);
    px(s, 11, 10, 18, 4, pal.hi);
    px(s, 14, 14, 12, 12, pal.core);
    px(s, 16, 16, 4, 4, '#ffffff');
  } else if (shapeIdx === 2) {
    // Royal Jeweled Crown
    px(s, 6, 12, 4, 16, pal.c1);
    px(s, 13, 8, 4, 20, pal.c1);
    px(s, 18, 5, 4, 23, pal.c1);
    px(s, 23, 8, 4, 20, pal.c1);
    px(s, 30, 12, 4, 16, pal.c1);
    px(s, 6, 26, 28, 7, pal.c2);
    px(s, 8, 27, 24, 3, pal.hi);
    px(s, 18, 27, 4, 4, pal.core);
  } else if (shapeIdx === 3) {
    // High-Voltage Lightning Bolt
    px(s, 20, 4, 9, 7, pal.hi);
    px(s, 14, 10, 11, 7, pal.c1);
    px(s, 10, 16, 18, 5, pal.core);
    px(s, 16, 21, 10, 7, pal.c1);
    px(s, 11, 28, 9, 8, pal.c2);
  } else if (shapeIdx === 4) {
    // Winged Heart Crest
    px(s, 3, 14, 8, 9, pal.hi);
    px(s, 29, 14, 8, 9, pal.hi);
    px(s, 11, 10, 7, 6, pal.c1);
    px(s, 22, 10, 7, 6, pal.c1);
    px(s, 10, 14, 20, 9, pal.c1);
    px(s, 13, 23, 14, 5, pal.c2);
    px(s, 17, 28, 6, 4, pal.c2);
    px(s, 13, 12, 3, 3, '#ffffff');
  } else {
    // Laurel Victory Medallion
    px(s, 11, 28, 5, 9, pal.core);
    px(s, 24, 28, 5, 9, pal.core);
    px(s, 9, 7, 22, 22, pal.c2);
    px(s, 11, 9, 18, 18, pal.c1);
    px(s, 13, 11, 14, 3, pal.hi);
    px(s, 16, 15, 8, 8, '#ffffff');
  }
}

/**
 * Renders every single one of the 64+ official PIXL Hotel badges onto a 40x40 transparent canvas
 * with a unique custom-shaped silhouette, 1px #111827 outer contour, sel-out shading, and specular glints.
 */
export function drawCustomShapedBadge40(
  badgeId: string,
  unlocked = true,
  customBadges: CustomBadgeDef[] = []
): HTMLCanvasElement {
  const trimmed = badgeId.trim();
  const upper = trimmed.toUpperCase();

  // 1. Check user-minted 16x16 custom pixel badges from Housekeeping first
  const customMatch = customBadges.find(
    (b) => b.id === trimmed || b.code.toUpperCase() === upper
  );
  if (customMatch && Array.isArray(customMatch.pixels) && customMatch.pixels.some(Boolean)) {
    const hash = customMatch.pixels.map((p) => p ?? '_').join(',');
    const cKey = `cbadge40_v3|${customMatch.id}|${unlocked ? '1' : '0'}|${hash}`;
    const cCached = badgeCanvasCache.get(cKey);
    if (cCached) return cCached;

    const { canvas: src, ctx: s } = makeCanvas(40, 40);
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const col = customMatch.pixels[y * 16 + x];
        if (!col) continue;
        px(s, 4 + x * 2, 4 + y * 2, 2, 2, col);
      }
    }
    const out = finalizeCustomShapedBadge40(src, unlocked);
    badgeCanvasCache.set(cKey, out);
    return out;
  }

  // Keep STAFF distinct from ADM!
  const canonical =
    upper === 'STAFF'
      ? 'STAFF'
      : upper === 'LD01'
      ? 'badge_lido'
      : upper === 'LD02'
      ? 'LDO2'
      : upper === 'CAM1'
      ? 'CAMERA1'
      : upper === 'GLB1'
      ? 'GLOBE1'
      : upper === 'BLD'
      ? 'BUILDER'
      : normalizeBadgeSpriteKey(trimmed);

  const codeKey = canonical.toUpperCase();
  const cacheKey = `pixlbadge40_v4|${codeKey}|${unlocked ? '1' : '0'}`;
  const cached = badgeCanvasCache.get(cacheKey);
  if (cached) return cached;

  const { canvas: src, ctx: s } = makeCanvas(40, 40);

  const GOLD_HI = '#fffbeb';
  const GOLD_1 = '#ffd400';
  const GOLD_2 = '#d97706';
  const GOLD_3 = '#78350f';
  const SLV_HI = '#ffffff';
  const SLV_1 = '#f1f5f9';
  const SLV_2 = '#94a3b8';
  const SLV_3 = '#334155';

  switch (codeKey) {
    // =========================================================================
    // 1. STAFF & CLUB CRESTS
    // =========================================================================
    case 'BADGE_ADMIN':
    case 'ADM': {
      // Ornate 24k gold & crimson sovereign crown shield with feathered wings, ruby gems & "ADM"
      for (let i = 0; i < 4; i++) {
        const wy = 11 + i * 3;
        px(s, 2 + i * 2, wy, 10 - i * 2, 3, GOLD_1);
        px(s, 2 + i * 2, wy, 8 - i * 2, 1, GOLD_HI);
        px(s, 28, wy, 10 - i * 2, 3, GOLD_1);
        px(s, 29, wy, 8 - i * 2, 1, GOLD_HI);
      }
      // Sovereign crown
      px(s, 13, 3, 3, 5, GOLD_1);
      px(s, 18, 2, 4, 6, GOLD_HI);
      px(s, 24, 3, 3, 5, GOLD_1);
      px(s, 13, 7, 14, 3, GOLD_2);
      px(s, 19, 7, 2, 2, '#ef4444');
      // Gold shield body
      px(s, 10, 10, 20, 15, GOLD_2);
      px(s, 12, 25, 16, 5, GOLD_2);
      px(s, 16, 30, 8, 4, GOLD_3);
      px(s, 18, 34, 4, 2, GOLD_3);
      px(s, 11, 11, 18, 13, GOLD_1);
      // Crimson ruby core
      px(s, 13, 12, 14, 10, '#b91c1c');
      px(s, 14, 13, 5, 7, '#ef4444');
      px(s, 15, 14, 2, 2, '#ffffff');
      // Lower "ADM" banner
      px(s, 8, 21, 24, 9, GOLD_3);
      px(s, 9, 22, 22, 7, GOLD_1);
      px(s, 9, 22, 22, 1, GOLD_HI);
      drawPixelWord(s, 'ADM', 14, 23, '#7f1d1d', '#fef08a');
      break;
    }

    case 'BADGE_MOD':
    case 'MOD': {
      // Royal steel-blue & silver guardian shield with winged crest & "MOD" lettering
      for (let i = 0; i < 3; i++) {
        const wy = 11 + i * 3;
        px(s, 3 + i * 2, wy, 7 - i, 3, SLV_1);
        px(s, 3 + i * 2, wy, 6 - i, 1, SLV_HI);
        px(s, 30 - i, wy, 7 - i, 3, SLV_1);
        px(s, 30 - i, wy, 6 - i, 1, SLV_HI);
      }
      // Shield silver frame
      px(s, 9, 6, 22, 17, SLV_3);
      px(s, 11, 23, 18, 6, SLV_3);
      px(s, 15, 29, 10, 4, SLV_3);
      px(s, 18, 33, 4, 2, SLV_3);
      px(s, 10, 7, 20, 15, SLV_1);
      px(s, 10, 7, 20, 2, SLV_HI);
      // Steel-blue enamel core
      px(s, 12, 9, 16, 13, '#1d4ed8');
      px(s, 13, 10, 6, 10, '#3b82f6');
      px(s, 14, 11, 2, 2, '#ffffff');
      // Silver guardian star in top crest
      px(s, 19, 11, 2, 7, SLV_HI);
      px(s, 16, 13, 8, 2, SLV_HI);
      // Lower "MOD" silver-blue banner
      px(s, 8, 21, 24, 9, '#1e3a8a');
      px(s, 9, 22, 22, 7, SLV_1);
      px(s, 9, 22, 22, 1, SLV_HI);
      drawPixelWord(s, 'MOD', 14, 23, '#1e3a8a', '#ffffff');
      break;
    }

    case 'BADGE_EVT':
    case 'EVT': {
      // Vibrant purple & gold showmaster star-crest with "EVT" lettering
      px(s, 11, 28, 5, 9, '#7e22ce');
      px(s, 24, 28, 5, 9, '#7e22ce');
      px(s, 12, 29, 2, 6, '#c084fc');
      px(s, 25, 29, 2, 6, '#c084fc');
      // 8-point golden star-crest
      px(s, 18, 2, 4, 30, GOLD_2);
      px(s, 4, 15, 32, 4, GOLD_2);
      px(s, 8, 6, 24, 22, GOLD_1);
      px(s, 9, 7, 22, 2, GOLD_HI);
      // Vibrant royal purple core
      px(s, 11, 9, 18, 15, '#7e22ce');
      px(s, 12, 10, 16, 6, '#9333ea');
      px(s, 13, 11, 3, 2, '#f5d0fe');
      // "EVT" gold banner
      px(s, 8, 20, 24, 9, '#4c1d95');
      px(s, 9, 21, 22, 7, GOLD_1);
      px(s, 9, 21, 22, 1, GOLD_HI);
      drawPixelWord(s, 'EVT', 14, 22, '#4c1d95', '#fef08a');
      break;
    }

    case 'STAFF': {
      // Classic gold & black pixel "STAFF" emblem with miniature hotel tower silhouette
      // Miniature golden hotel tower top crest
      px(s, 18, 2, 4, 3, '#ef4444');
      px(s, 13, 5, 14, 17, GOLD_2);
      px(s, 14, 6, 12, 15, GOLD_1);
      px(s, 14, 6, 3, 15, GOLD_HI);
      // Side wings
      px(s, 8, 11, 5, 11, '#ea580c');
      px(s, 27, 11, 5, 11, '#c2410c');
      // Lit windows
      for (let wy = 8; wy <= 16; wy += 4) {
        px(s, 16, wy, 2, 2, '#111827');
        px(s, 22, wy, 2, 2, '#111827');
      }
      // Bold black & gold "STAFF" nameplate across bottom
      px(s, 3, 21, 34, 13, GOLD_2);
      px(s, 4, 22, 32, 11, GOLD_1);
      px(s, 5, 23, 30, 9, '#111827');
      px(s, 4, 22, 32, 1, GOLD_HI);
      drawPixelWord(s, 'STAFF', 11, 25, GOLD_1, '#78350f');
      break;
    }

    case 'BADGE_HC':
    case 'PC1':
    case 'PC':
    case 'HC':
    case 'HC1': {
      // Iconic golden beveled hexagon "PC" (PIXL Club) crest with royal trim
      px(s, 13, 3, 14, 34, GOLD_2);
      px(s, 9, 6, 22, 28, GOLD_2);
      px(s, 6, 10, 28, 20, GOLD_2);
      px(s, 13, 4, 14, 32, GOLD_1);
      px(s, 10, 7, 20, 26, GOLD_1);
      px(s, 7, 11, 26, 18, GOLD_1);
      px(s, 13, 4, 14, 2, GOLD_HI);
      // Inner royal orange-crimson hexagon core
      px(s, 13, 8, 14, 24, '#c2410c');
      px(s, 10, 11, 20, 18, '#ea580c');
      px(s, 11, 12, 7, 14, '#f97316');
      // Bold pixel "PC" monogram
      px(s, 12, 14, 3, 11, GOLD_HI);
      px(s, 15, 14, 4, 3, GOLD_HI);
      px(s, 17, 17, 2, 3, GOLD_1);
      px(s, 15, 19, 4, 2, GOLD_1);
      px(s, 21, 14, 7, 3, GOLD_HI);
      px(s, 21, 17, 3, 5, GOLD_HI);
      px(s, 21, 22, 7, 3, GOLD_1);
      break;
    }

    case 'PC2':
    case 'HC2': {
      // Winged Platinum & Gold PIXL Club Veteran crest with sapphire diamond accents
      for (let i = 0; i < 4; i++) {
        const wy = 11 + i * 3;
        px(s, 2 + i * 2, wy, 9 - i * 2, 3, SLV_1);
        px(s, 2 + i * 2, wy, 7 - i * 2, 1, SLV_HI);
        px(s, 29, wy, 9 - i * 2, 3, SLV_1);
        px(s, 30, wy, 7 - i * 2, 1, SLV_HI);
      }
      px(s, 15, 3, 10, 4, GOLD_1);
      px(s, 18, 4, 4, 3, '#38bdf8');
      px(s, 10, 8, 20, 23, GOLD_2);
      px(s, 11, 9, 18, 21, GOLD_1);
      px(s, 13, 11, 14, 17, '#0f172a');
      drawPixelWord(s, 'PC2', 14, 17, GOLD_HI, GOLD_2);
      break;
    }

    case 'BADGE_VIP':
    case 'VIP': {
      // Sparkling magenta & gold diamond "VIP" star badge
      px(s, 18, 2, 4, 36, GOLD_2);
      px(s, 2, 18, 36, 4, GOLD_2);
      for (let d = 0; d < 13; d++) {
        px(s, 20 - d, 6 + d, d * 2, 2, GOLD_1);
        px(s, 20 - d, 32 - d, d * 2, 2, GOLD_2);
      }
      for (let d = 0; d < 10; d++) {
        px(s, 20 - d, 9 + d, d * 2, 2, '#db2777');
        px(s, 20 - d, 29 - d, d * 2, 2, '#9d174d');
      }
      px(s, 14, 12, 4, 2, '#fbcfe8');
      // Pixel "VIP" across center
      px(s, 9, 16, 22, 8, '#500724');
      px(s, 10, 17, 20, 6, GOLD_1);
      drawPixelWord(s, 'VIP', 14, 18, '#500724', GOLD_HI);
      break;
    }

    case 'AMB':
    case 'GUIDE':
    case 'HOBBA': {
      // Emerald & gold laurel shield for Hotel Ambassadors
      px(s, 9, 6, 22, 19, GOLD_2);
      px(s, 12, 25, 16, 6, GOLD_2);
      px(s, 16, 31, 8, 4, GOLD_3);
      px(s, 11, 8, 18, 16, '#15803d');
      px(s, 13, 24, 14, 5, '#166534');
      // Golden laurel branches & compass star
      px(s, 6, 12, 3, 12, '#22c55e');
      px(s, 31, 12, 3, 12, '#22c55e');
      px(s, 19, 10, 2, 14, GOLD_HI);
      px(s, 13, 16, 14, 2, GOLD_HI);
      px(s, 16, 13, 8, 8, GOLD_1);
      px(s, 18, 15, 4, 4, '#ffffff');
      break;
    }

    case 'BUILDER':
    case 'BLD':
    case 'BUILD1': {
      // Golden architect drafting compass & blue isometric blueprint
      px(s, 6, 19, 28, 14, '#0284c7');
      px(s, 8, 21, 24, 10, '#38bdf8');
      px(s, 10, 25, 20, 1, '#e0f2fe');
      px(s, 20, 21, 1, 10, '#e0f2fe');
      // Golden drafting compass A-frame
      px(s, 18, 3, 4, 4, GOLD_HI);
      px(s, 16, 7, 8, 4, GOLD_1);
      for (let i = 0; i < 18; i++) {
        px(s, 16 - Math.floor(i * 0.45), 11 + i, 3, 2, GOLD_1);
        px(s, 21 + Math.floor(i * 0.45), 11 + i, 3, 2, GOLD_2);
      }
      px(s, 12, 19, 16, 2, SLV_HI);
      break;
    }

    // =========================================================================
    // 2. DRAGONS, THRONES & SUPER RARES
    // =========================================================================
    case 'BADGE_DRAGON':
    case 'DRG1':
    case 'DRG': {
      drawDragonBadgeEmblem(s, 'fire');
      break;
    }

    case 'DRG_JADE':
    case 'DRG2': {
      drawDragonBadgeEmblem(s, 'jade');
      break;
    }

    case 'DRG_FROST':
    case 'DRG3': {
      drawDragonBadgeEmblem(s, 'frost');
      break;
    }

    case 'DRG_GOLD':
    case 'DRG4': {
      drawDragonBadgeEmblem(s, 'gold');
      break;
    }

    case 'BADGE_THRONE':
    case 'THR1':
    case 'ROY': {
      // Ornate crimson & gold Royal Throne silhouette
      px(s, 11, 3, 3, 5, GOLD_HI);
      px(s, 18, 2, 4, 6, GOLD_HI);
      px(s, 26, 3, 3, 5, GOLD_HI);
      px(s, 11, 6, 18, 17, GOLD_2);
      px(s, 12, 7, 16, 15, GOLD_1);
      // Tufted crimson velvet backrest
      px(s, 14, 9, 12, 12, '#991b1b');
      px(s, 15, 10, 10, 9, '#dc2626');
      px(s, 17, 12, 2, 2, GOLD_HI);
      px(s, 21, 12, 2, 2, GOLD_HI);
      px(s, 19, 15, 2, 2, GOLD_HI);
      // Sculpted armrests & plush seat
      px(s, 7, 18, 5, 10, GOLD_1);
      px(s, 28, 18, 5, 10, GOLD_1);
      px(s, 10, 21, 20, 6, '#dc2626');
      px(s, 11, 21, 18, 2, '#f87171');
      // Gilded base & lion paws
      px(s, 8, 27, 24, 5, GOLD_2);
      px(s, 9, 28, 22, 2, GOLD_1);
      px(s, 8, 32, 5, 5, GOLD_3);
      px(s, 27, 32, 5, 5, GOLD_3);
      break;
    }

    case 'THR_ICE':
    case 'THR2': {
      // Jagged translucent ice-blue Crystal Throne silhouette
      px(s, 19, 2, 3, 8, '#ffffff');
      px(s, 14, 4, 4, 8, '#bae6fd');
      px(s, 23, 4, 4, 8, '#bae6fd');
      px(s, 10, 7, 4, 9, '#38bdf8');
      px(s, 27, 7, 4, 9, '#38bdf8');
      // Crystalline backrest & frost facets
      px(s, 11, 9, 18, 15, '#0284c7');
      px(s, 13, 10, 14, 12, '#38bdf8');
      px(s, 15, 11, 5, 10, '#bae6fd');
      px(s, 16, 12, 2, 6, '#ffffff');
      // Ice armrests & glacial seat
      px(s, 6, 17, 6, 11, '#7dd3fc');
      px(s, 28, 17, 6, 11, '#7dd3fc');
      px(s, 10, 21, 20, 6, '#0369a1');
      px(s, 11, 21, 18, 2, '#e0f2fe');
      // Jagged ice crystal base legs
      px(s, 8, 27, 24, 5, '#0284c7');
      px(s, 9, 32, 5, 5, '#bae6fd');
      px(s, 26, 32, 5, 5, '#bae6fd');
      break;
    }

    case 'RARE_DINO':
    case 'DINO1': {
      // Speckled green & cream Dino Egg cracking open on a grassy nest
      // Egg silhouette
      px(s, 15, 5, 10, 4, '#dcfce7');
      px(s, 12, 8, 16, 6, '#bbf7d0');
      px(s, 10, 13, 20, 14, '#86efac');
      px(s, 13, 6, 5, 8, '#ffffff');
      // Prehistoric emerald spots
      px(s, 14, 10, 3, 3, '#15803d');
      px(s, 22, 12, 4, 4, '#16a34a');
      px(s, 12, 19, 4, 4, '#15803d');
      px(s, 23, 21, 3, 3, '#15803d');
      // Zig-zag dark crack across middle
      px(s, 12, 16, 4, 2, '#111827');
      px(s, 16, 18, 4, 2, '#111827');
      px(s, 20, 16, 4, 2, '#111827');
      px(s, 24, 18, 4, 2, '#111827');
      // Grassy golden-brown nest at bottom
      px(s, 6, 26, 28, 7, '#a16207');
      px(s, 8, 25, 24, 4, '#eab308');
      px(s, 9, 24, 4, 3, '#22c55e');
      px(s, 27, 24, 4, 3, '#22c55e');
      px(s, 9, 32, 22, 3, '#713f12');
      break;
    }

    case 'RARE_PETAL': {
      // Lush emerald clover & petal patch dotted with pink, yellow, and white blossoms
      px(s, 8, 12, 24, 18, '#15803d');
      px(s, 5, 15, 30, 12, '#16a34a');
      px(s, 11, 9, 18, 22, '#22c55e');
      // Pink blossom top-left
      px(s, 10, 12, 6, 6, '#f472b6');
      px(s, 12, 14, 2, 2, '#fef08a');
      // White daisy top-right
      px(s, 23, 11, 6, 6, '#ffffff');
      px(s, 25, 13, 2, 2, '#eab308');
      // Golden flower bottom-center
      px(s, 16, 20, 7, 7, '#fde047');
      px(s, 18, 22, 3, 3, '#ea580c');
      // Pink bud bottom-right
      px(s, 26, 20, 4, 4, '#fb7185');
      break;
    }

    case 'RARE_TYPE': {
      // Antique golden typewriter with a crisp white paper sheet rolling out
      // White paper sheet sticking up from roller
      px(s, 13, 4, 14, 13, '#ffffff');
      px(s, 14, 5, 12, 11, '#f8fafc');
      px(s, 15, 7, 8, 1, '#94a3b8');
      px(s, 15, 10, 10, 1, '#94a3b8');
      px(s, 15, 13, 6, 1, '#ef4444');
      // Platen roller bar
      px(s, 7, 15, 26, 4, '#334155');
      px(s, 5, 16, 2, 2, SLV_HI);
      px(s, 33, 16, 2, 2, SLV_HI);
      // Golden typewriter chassis
      px(s, 8, 18, 24, 10, GOLD_2);
      px(s, 9, 19, 22, 8, GOLD_1);
      px(s, 10, 19, 20, 2, GOLD_HI);
      // Slanted keyboard bed with individual pixel keys
      px(s, 6, 26, 28, 8, GOLD_3);
      px(s, 7, 27, 26, 6, '#1e293b');
      for (let kx = 9; kx <= 29; kx += 4) {
        px(s, kx, 28, 2, 2, '#ffffff');
        px(s, kx + 1, 31, 2, 2, GOLD_HI);
      }
      break;
    }

    case 'RARE_FOUNT':
    case 'FNT1': {
      // Tiered golden water fountain spurting bright blue water arcs
      // Top water arcs & droplets
      px(s, 11, 5, 6, 4, '#38bdf8');
      px(s, 23, 5, 6, 4, '#38bdf8');
      px(s, 8, 8, 4, 6, '#7dd3fc');
      px(s, 28, 8, 4, 6, '#7dd3fc');
      px(s, 18, 3, 4, 10, '#bae6fd');
      px(s, 19, 3, 2, 5, '#ffffff');
      // Upper golden tier bowl
      px(s, 12, 13, 16, 4, GOLD_1);
      px(s, 13, 13, 14, 1, GOLD_HI);
      px(s, 17, 17, 6, 7, GOLD_2);
      // Cascading water curtain
      px(s, 10, 16, 3, 9, '#38bdf8');
      px(s, 27, 16, 3, 9, '#38bdf8');
      // Wide lower golden basin & azure pool
      px(s, 5, 24, 30, 3, '#38bdf8');
      px(s, 4, 26, 32, 6, GOLD_1);
      px(s, 6, 27, 28, 2, GOLD_HI);
      px(s, 9, 32, 22, 4, GOLD_3);
      break;
    }

    // =========================================================================
    // 3. ROOMS, PUBLIC PLACES & LANDMARKS
    // =========================================================================
    case 'FRANK1': {
      // Gold-framed portrait of Bellhop Frank wearing his iconic red & gold cap
      px(s, 7, 4, 26, 32, GOLD_2);
      px(s, 8, 5, 24, 30, GOLD_1);
      px(s, 10, 7, 20, 26, '#1e3a8a');
      // Red & gold bellhop pillbox cap
      px(s, 13, 8, 14, 6, '#dc2626');
      px(s, 14, 8, 12, 2, '#f87171');
      px(s, 13, 13, 14, 2, GOLD_1);
      // Frank's face & brown sideburns
      px(s, 13, 15, 14, 10, '#f5cba7');
      px(s, 12, 15, 2, 6, '#78350f');
      px(s, 26, 15, 2, 6, '#78350f');
      px(s, 16, 18, 2, 2, '#111827');
      px(s, 22, 18, 2, 2, '#111827');
      px(s, 17, 22, 6, 1, '#78350f');
      // Red bellhop uniform collar with gold buttons
      px(s, 12, 25, 16, 8, '#b91c1c');
      px(s, 19, 26, 2, 6, GOLD_1);
      break;
    }

    case 'WLK1':
    case 'WEL1': {
      // Ornate golden skeleton hotel key with a crown bow
      // Crown bow handle at top
      px(s, 13, 3, 14, 11, GOLD_2);
      px(s, 11, 6, 18, 7, GOLD_1);
      px(s, 14, 4, 12, 2, GOLD_HI);
      // Hollow cutout inside key bow
      px(s, 16, 8, 8, 4, '#92400e');
      // Collar ring
      px(s, 16, 14, 8, 3, GOLD_HI);
      // Long key shaft
      px(s, 18, 17, 4, 19, GOLD_1);
      px(s, 18, 17, 2, 19, GOLD_HI);
      // Skeleton key bit teeth on right
      px(s, 22, 26, 7, 3, GOLD_1);
      px(s, 22, 30, 5, 2, GOLD_2);
      px(s, 22, 33, 8, 3, GOLD_1);
      break;
    }

    case 'BADGE_NEW':
    case 'PRK1': {
      // Lush pixel oak tree & golden park bench silhouette
      // Trunk
      px(s, 12, 19, 5, 15, '#78350f');
      px(s, 13, 20, 2, 13, '#a16207');
      // Lush layered green oak canopy
      px(s, 8, 5, 15, 12, '#15803d');
      px(s, 5, 9, 20, 11, '#16a34a');
      px(s, 9, 6, 11, 7, '#22c55e');
      px(s, 11, 7, 6, 3, '#86efac');
      // Golden-oak park bench on the right
      px(s, 19, 23, 16, 4, '#d97706');
      px(s, 20, 23, 14, 1, '#fef08a');
      px(s, 18, 27, 18, 3, '#b45309');
      px(s, 20, 30, 3, 5, '#334155');
      px(s, 31, 30, 3, 5, '#334155');
      break;
    }

    case 'CLB1': {
      // Curved ivory mammoth tusk crossed with a crimson VIP velvet rope & gold stanchion
      // Golden VIP stanchion posts on left & right
      px(s, 7, 15, 4, 20, GOLD_2);
      px(s, 7, 13, 4, 3, GOLD_HI);
      px(s, 5, 33, 8, 3, GOLD_1);
      px(s, 29, 15, 4, 20, GOLD_2);
      px(s, 29, 13, 4, 3, GOLD_HI);
      px(s, 27, 33, 8, 3, GOLD_1);
      // Curved ivory mammoth tusk sweeping upward
      px(s, 10, 8, 6, 14, '#fef3c7');
      px(s, 13, 18, 14, 6, '#fde68a');
      px(s, 24, 10, 6, 12, '#fffbeb');
      px(s, 26, 6, 4, 5, '#ffffff');
      px(s, 12, 14, 5, 2, GOLD_1);
      // Draped crimson VIP velvet rope across front
      px(s, 11, 21, 5, 4, '#dc2626');
      px(s, 15, 24, 10, 4, '#b91c1c');
      px(s, 24, 21, 5, 4, '#dc2626');
      px(s, 16, 24, 8, 1, '#f87171');
      break;
    }

    case 'TIKI1': {
      // Carved brown wooden Tiki totem mask with glowing green eyes and tropical leaves
      // Tropical green palm feathers crowning top
      px(s, 7, 3, 8, 5, '#16a34a');
      px(s, 16, 2, 8, 6, '#22c55e');
      px(s, 25, 3, 8, 5, '#16a34a');
      px(s, 18, 3, 4, 3, '#86efac');
      // Carved wooden mask body
      px(s, 9, 8, 22, 27, '#78350f');
      px(s, 11, 9, 18, 25, '#92400e');
      px(s, 12, 10, 4, 22, '#b45309');
      // Red & gold tribal war-paint stripes
      px(s, 11, 10, 18, 2, '#ef4444');
      px(s, 11, 21, 5, 2, '#facc15');
      px(s, 24, 21, 5, 2, '#facc15');
      // Glowing emerald eyes
      px(s, 12, 14, 6, 4, '#4ade80');
      px(s, 14, 15, 2, 2, '#ffffff');
      px(s, 22, 14, 6, 4, '#4ade80');
      px(s, 24, 15, 2, 2, '#ffffff');
      // Carved toothy tiki mouth
      px(s, 13, 25, 14, 7, '#111827');
      for (let tx = 14; tx <= 24; tx += 3) {
        px(s, tx, 26, 2, 5, '#fef3c7');
      }
      break;
    }

    case 'BADGE_LIDO':
    case 'LDO1':
    case 'LD01':
    case 'LDO': {
      // Cheerful yellow rubber duck mid-dive over blue water splashes
      // Rubber duck body & head
      px(s, 9, 14, 18, 12, '#facc15');
      px(s, 11, 15, 14, 4, '#fef08a');
      px(s, 18, 6, 11, 10, '#facc15');
      px(s, 20, 7, 7, 3, '#fef9c3');
      // Wing detail
      px(s, 12, 18, 8, 5, '#eab308');
      // Bright orange bill & glossy black eye
      px(s, 28, 10, 6, 4, '#f97316');
      px(s, 24, 9, 2, 2, '#111827');
      px(s, 24, 9, 1, 1, '#ffffff');
      // Blue water waves & white splash droplets below
      px(s, 5, 25, 30, 8, '#0284c7');
      px(s, 8, 24, 24, 4, '#38bdf8');
      px(s, 6, 21, 3, 3, '#bae6fd');
      px(s, 31, 20, 3, 3, '#ffffff');
      px(s, 11, 26, 6, 2, '#ffffff');
      px(s, 22, 27, 7, 2, '#bae6fd');
      break;
    }

    case 'LDO2':
    case 'LD02': {
      // Classic red-and-white striped lifeguard rescue ring (torus with transparent hole!)
      // Outer rope loops
      px(s, 17, 2, 6, 2, '#d97706');
      px(s, 17, 36, 6, 2, '#d97706');
      px(s, 2, 17, 2, 6, '#d97706');
      px(s, 36, 17, 2, 6, '#d97706');
      // White ring base
      px(s, 11, 4, 18, 32, '#f8fafc');
      px(s, 7, 7, 26, 26, '#f8fafc');
      px(s, 4, 11, 32, 18, '#f8fafc');
      // 4 Red lifeguard stripes (top, bottom, left, right)
      px(s, 15, 4, 10, 8, '#dc2626');
      px(s, 15, 28, 10, 8, '#dc2626');
      px(s, 4, 15, 8, 10, '#dc2626');
      px(s, 28, 15, 8, 10, '#dc2626');
      // Specular highlights
      px(s, 10, 8, 4, 3, '#ffffff');
      px(s, 17, 5, 6, 2, '#f87171');
      // Carve out transparent center hole so it's a true donut lifebuoy!
      s.clearRect(14, 14, 12, 12);
      break;
    }

    case 'RFT1':
    case 'ROOF1': {
      // Tropical blue waterfall & palm tree sunset emblem
      // Warm sunset backdrop disc
      px(s, 10, 5, 20, 28, '#f97316');
      px(s, 6, 9, 28, 20, '#fb923c');
      px(s, 14, 7, 10, 6, '#fef08a');
      // Cascading blue waterfall on right
      px(s, 19, 11, 11, 22, '#0284c7');
      px(s, 21, 11, 7, 22, '#38bdf8');
      px(s, 23, 13, 2, 18, '#ffffff');
      // Palm tree trunk & green fronds on left
      px(s, 11, 14, 3, 17, '#78350f');
      px(s, 5, 9, 14, 4, '#15803d');
      px(s, 7, 7, 12, 4, '#22c55e');
      // White splash foam at base
      px(s, 10, 31, 20, 4, '#e0f2fe');
      break;
    }

    case 'DISCO1': {
      // Sparkling rainbow mirrored disco ball casting cyan & pink light beams
      // Top hanger chain
      px(s, 19, 2, 2, 6, SLV_2);
      // Light beams radiating outward
      px(s, 3, 8, 6, 2, '#22d3ee');
      px(s, 31, 8, 6, 2, '#f472b6');
      px(s, 2, 27, 6, 2, '#fde047');
      px(s, 32, 27, 6, 2, '#22d3ee');
      // Spherical mirror ball
      px(s, 12, 8, 16, 24, '#334155');
      px(s, 8, 12, 24, 16, '#334155');
      // Rainbow mirror facets grid
      const facetCols = ['#22d3ee', '#f472b6', '#fde047', '#ffffff', '#a855f7', '#38bdf8'];
      let fc = 0;
      for (let fy = 10; fy <= 26; fy += 4) {
        for (let fx = 10; fx <= 26; fx += 4) {
          px(s, fx, fy, 3, 3, facetCols[fc % facetCols.length]);
          fc++;
        }
      }
      px(s, 14, 12, 3, 3, '#ffffff');
      break;
    }

    case 'BADGE_DJ':
    case 'DJ1':
    case 'DJ':
    case 'DJ2': {
      // Spinning vinyl turntable with glowing neon headphones
      // Headphone arch & earcups
      px(s, 10, 4, 20, 4, '#ec4899');
      px(s, 7, 7, 4, 8, '#ec4899');
      px(s, 29, 7, 4, 8, '#ec4899');
      px(s, 5, 13, 5, 11, '#db2777');
      px(s, 30, 13, 5, 11, '#db2777');
      // Turntable deck & black vinyl disc
      px(s, 10, 12, 20, 20, SLV_2);
      px(s, 12, 14, 16, 16, '#0f172a');
      px(s, 14, 16, 12, 12, '#1e293b');
      // Neon center label & silver tonearm
      px(s, 17, 19, 6, 6, '#22d3ee');
      px(s, 19, 21, 2, 2, '#ffffff');
      px(s, 26, 15, 2, 10, GOLD_HI);
      break;
    }

    case 'SKULL1': {
      // Pirate skull & crossbones wearing a crimson bandana
      // Crossed white bones behind skull
      px(s, 4, 26, 32, 4, '#e2e8f0');
      px(s, 7, 23, 26, 4, '#f8fafc');
      // Crimson pirate bandana dome & knot on right
      px(s, 11, 5, 18, 8, '#dc2626');
      px(s, 13, 6, 12, 3, '#f87171');
      px(s, 29, 9, 6, 5, '#b91c1c');
      // White skull cranium & jaw
      px(s, 10, 12, 20, 12, '#f8fafc');
      px(s, 12, 13, 16, 3, '#ffffff');
      px(s, 14, 24, 12, 7, '#e2e8f0');
      // Dark eye sockets & nasal cavity
      px(s, 13, 16, 5, 5, '#111827');
      px(s, 22, 16, 5, 5, '#111827');
      px(s, 19, 21, 2, 2, '#111827');
      // Teeth dividers & gold pirate hoop earring
      px(s, 17, 26, 1, 4, '#475569');
      px(s, 20, 26, 1, 4, '#475569');
      px(s, 23, 26, 1, 4, '#475569');
      px(s, 8, 19, 3, 4, GOLD_1);
      break;
    }

    case 'BADGE_BANZAI':
    case 'BNZ1':
    case 'BNZ': {
      // Glowing neon cyan/magenta Battle Banzai lock tile topped with a lightning bolt
      // Isometric glowing Banzai arena floor tile at bottom
      for (let dy = 0; dy < 7; dy++) {
        const w = 4 + dy * 2;
        px(s, 20 - w, 19 + dy, w * 2, 1, '#06b6d4');
        px(s, 20 - w, 32 - dy, w * 2, 1, '#0284c7');
      }
      px(s, 7, 25, 26, 3, '#ec4899');
      px(s, 14, 23, 12, 4, '#a5f3fc');
      // High-voltage golden lightning bolt striking the tile
      px(s, 21, 3, 7, 6, '#fef08a');
      px(s, 16, 8, 9, 6, GOLD_1);
      px(s, 12, 13, 15, 4, '#ffffff');
      px(s, 17, 17, 8, 6, GOLD_1);
      px(s, 15, 22, 5, 5, '#fef08a');
      break;
    }

    case 'BNZ2':
    case 'BNZ3': {
      // Glowing golden & magenta Battle Banzai Grandmaster lock star with twin bolts
      px(s, 18, 2, 4, 36, GOLD_2);
      px(s, 2, 18, 36, 4, GOLD_2);
      px(s, 8, 8, 24, 24, '#db2777');
      px(s, 11, 11, 18, 18, '#22d3ee');
      px(s, 15, 6, 10, 5, '#fef08a');
      px(s, 13, 11, 14, 6, '#ffffff');
      px(s, 15, 17, 10, 7, GOLD_1);
      px(s, 17, 24, 6, 6, '#fef08a');
      break;
    }

    // =========================================================================
    // 4. FOOD, SCI-FI, GAMES & FUN
    // =========================================================================
    case 'ALIEN1': {
      // Classic lime-green pixel Alien head with large glossy black eyes and antennae
      // Twin antennae
      px(s, 10, 3, 3, 3, '#86efac');
      px(s, 11, 6, 2, 4, '#22c55e');
      px(s, 27, 3, 3, 3, '#86efac');
      px(s, 27, 6, 2, 4, '#22c55e');
      // Inverted pear alien cranium & narrow chin
      px(s, 10, 8, 20, 13, '#22c55e');
      px(s, 7, 11, 26, 10, '#4ade80');
      px(s, 11, 21, 18, 6, '#22c55e');
      px(s, 14, 27, 12, 5, '#16a34a');
      px(s, 17, 32, 6, 3, '#15803d');
      px(s, 11, 9, 14, 3, '#86efac');
      // Large slanted glossy black almond eyes
      px(s, 9, 16, 8, 6, '#111827');
      px(s, 11, 21, 6, 2, '#111827');
      px(s, 11, 17, 2, 2, '#ffffff');
      px(s, 23, 16, 8, 6, '#111827');
      px(s, 23, 21, 6, 2, '#111827');
      px(s, 25, 17, 2, 2, '#ffffff');
      break;
    }

    case 'PIZZA1': {
      // Melted golden cheese & red pepperoni pizza slice with toasted crust
      // Golden-brown crust arc at top
      px(s, 6, 5, 28, 5, '#b45309');
      px(s, 8, 4, 24, 3, '#d97706');
      px(s, 10, 5, 20, 1, '#fde68a');
      // Triangular melted yellow cheese slice tapering down to tip
      for (let row = 0; row < 24; row++) {
        const half = Math.max(2, 13 - Math.floor(row * 0.5));
        px(s, 20 - half, 10 + row, half * 2, 1, row % 5 === 0 ? '#fef08a' : '#facc15');
      }
      // Dripping cheese drops on sides
      px(s, 9, 14, 2, 5, '#facc15');
      px(s, 28, 16, 2, 4, '#facc15');
      // Round red pepperoni slices
      px(s, 13, 12, 5, 5, '#dc2626');
      px(s, 14, 13, 2, 1, '#fca5a5');
      px(s, 22, 13, 5, 5, '#dc2626');
      px(s, 23, 14, 2, 1, '#fca5a5');
      px(s, 17, 20, 5, 5, '#b91c1c');
      px(s, 18, 21, 2, 1, '#fca5a5');
      break;
    }

    case 'COLA1': {
      // Glossy red & silver PIXL Cola soda can with fizz bubbles on top
      // Rising fizzy cola bubbles above can
      px(s, 16, 3, 2, 2, '#fef08a');
      px(s, 22, 2, 3, 3, '#ffffff');
      px(s, 19, 6, 2, 2, '#fde047');
      // Silver aluminum top & pull tab
      px(s, 12, 9, 16, 3, SLV_1);
      px(s, 13, 9, 14, 1, SLV_HI);
      px(s, 18, 7, 4, 2, SLV_2);
      // Crimson soda can cylinder
      px(s, 11, 12, 18, 21, '#dc2626');
      px(s, 12, 12, 4, 21, '#ef4444');
      px(s, 13, 12, 2, 21, '#fca5a5');
      // Classic diagonal white PIXL Cola dynamic wave ribbon
      px(s, 11, 22, 6, 3, '#ffffff');
      px(s, 16, 20, 8, 3, '#ffffff');
      px(s, 23, 18, 6, 3, '#ffffff');
      // Silver bottom rim
      px(s, 12, 33, 16, 3, SLV_2);
      px(s, 13, 33, 14, 1, SLV_HI);
      break;
    }

    case 'ROSE1': {
      // Blooming crimson rose with emerald leaves and thorny stem
      // Thorny green stem
      px(s, 18, 19, 3, 17, '#15803d');
      px(s, 19, 19, 1, 17, '#4ade80');
      px(s, 16, 25, 2, 2, '#166534');
      px(s, 21, 29, 2, 2, '#166534');
      // Left & right emerald leaves
      px(s, 9, 22, 9, 5, '#16a34a');
      px(s, 10, 22, 7, 2, '#4ade80');
      px(s, 21, 24, 9, 5, '#16a34a');
      px(s, 22, 24, 7, 2, '#4ade80');
      // Layered blooming crimson rose petals
      px(s, 12, 6, 16, 13, '#be123c');
      px(s, 10, 8, 20, 9, '#e11d48');
      px(s, 13, 7, 14, 6, '#f43f5e');
      // Spiral inner petal highlights
      px(s, 15, 8, 8, 2, '#fda4af');
      px(s, 14, 11, 5, 2, '#ffe4e6');
      px(s, 19, 12, 6, 2, '#fda4af');
      break;
    }

    case 'TROPHY1': {
      // Gleaming engraved golden chalice trophy on a dark marble base
      // Chalice cup bowl
      px(s, 11, 5, 18, 12, GOLD_2);
      px(s, 12, 6, 16, 10, GOLD_1);
      px(s, 13, 6, 5, 9, GOLD_HI);
      // Left & right curved trophy handles
      px(s, 6, 7, 5, 8, GOLD_1);
      px(s, 8, 9, 3, 4, '#111827');
      px(s, 29, 7, 5, 8, GOLD_1);
      px(s, 29, 9, 3, 4, '#111827');
      // Stem
      px(s, 15, 17, 10, 3, GOLD_2);
      px(s, 18, 20, 4, 7, GOLD_1);
      px(s, 19, 20, 2, 7, GOLD_HI);
      // Dark marble pedestal base with gold engraving plate
      px(s, 11, 27, 18, 8, '#1e293b');
      px(s, 9, 33, 22, 3, '#0f172a');
      px(s, 14, 29, 12, 3, GOLD_1);
      break;
    }

    case 'CAMERA1':
    case 'CAM1': {
      // Retro silver & black PIXL camera with lens reflection and flash burst
      // Golden flash burst top-right
      px(s, 26, 3, 8, 8, '#fef08a');
      px(s, 28, 2, 4, 10, '#ffffff');
      px(s, 25, 5, 10, 4, '#ffffff');
      // Top silver rangefinder housing & shutter button
      px(s, 8, 9, 12, 4, SLV_2);
      px(s, 6, 11, 28, 5, SLV_1);
      px(s, 7, 11, 20, 2, SLV_HI);
      px(s, 11, 12, 4, 2, '#0f172a'); // viewfinder window
      // Black textured camera body
      px(s, 6, 16, 28, 16, '#1e293b');
      px(s, 6, 30, 28, 3, SLV_2);
      // Circular silver & cyan glass camera lens in center
      px(s, 14, 15, 12, 14, SLV_1);
      px(s, 13, 16, 14, 12, SLV_2);
      px(s, 16, 18, 8, 8, '#0284c7');
      px(s, 17, 19, 6, 6, '#38bdf8');
      px(s, 17, 19, 3, 2, '#ffffff');
      break;
    }

    case 'GLOBE1':
    case 'GLB1': {
      // Detailed blue ocean & green continent Earth globe tilted on a brass stand
      // Golden brass meridian C-arm & stand base
      px(s, 18, 3, 4, 3, GOLD_1);
      px(s, 26, 6, 6, 22, GOLD_2);
      px(s, 18, 28, 10, 3, GOLD_2);
      px(s, 17, 30, 6, 4, GOLD_1);
      px(s, 12, 33, 16, 3, GOLD_2);
      px(s, 13, 33, 14, 1, GOLD_HI);
      // Spherical blue ocean globe
      px(s, 11, 6, 16, 22, '#0284c7');
      px(s, 8, 9, 22, 16, '#0ea5e9');
      px(s, 11, 8, 6, 4, '#7dd3fc');
      // Green pixel continents
      px(s, 11, 11, 7, 6, '#22c55e');
      px(s, 14, 17, 5, 7, '#16a34a');
      px(s, 21, 10, 6, 8, '#22c55e');
      px(s, 12, 12, 4, 2, '#86efac');
      break;
    }

    case 'ARC1':
    case 'ARCADE1': {
      // Classic retro arcade cabinet with glowing pixel screen, joystick, and buttons
      // Top glowing marquee overhang
      px(s, 9, 4, 22, 6, '#4c1d95');
      px(s, 11, 5, 18, 4, '#f43f5e');
      px(s, 13, 6, 14, 2, '#fde047');
      // Main arcade cabinet body
      px(s, 10, 10, 20, 26, '#1e1b4b');
      px(s, 10, 10, 2, 26, '#4338ca');
      px(s, 28, 10, 2, 26, '#312e81');
      // Glowing cyan/navy CRT game screen
      px(s, 13, 11, 14, 10, '#0284c7');
      px(s, 14, 12, 12, 8, '#22d3ee');
      px(s, 16, 14, 3, 3, '#fef08a'); // pixel spaceship on screen
      px(s, 21, 16, 3, 2, '#ef4444');
      // Control deck with red ball-top joystick & buttons
      px(s, 8, 21, 24, 5, '#334155');
      px(s, 14, 18, 2, 3, SLV_HI);
      px(s, 13, 17, 4, 2, '#ef4444'); // joystick ball
      px(s, 22, 22, 2, 2, '#facc15');
      px(s, 26, 22, 2, 2, '#22c55e');
      // Coin door at bottom
      px(s, 15, 28, 10, 7, '#0f172a');
      px(s, 17, 30, 2, 3, '#ef4444');
      px(s, 21, 30, 2, 3, '#ef4444');
      break;
    }

    case 'DICE1': {
      // Translucent glowing cyan 3D isometric Holo-Dice cube showing crisp white pips
      // Top diamond face
      for (let dy = 0; dy < 7; dy++) {
        const w = 2 + dy * 2;
        px(s, 20 - w, 5 + dy, w * 2, 1, '#a5f3fc');
        px(s, 20 - w, 18 - dy, w * 2, 1, '#67e8f9');
      }
      // Left face
      px(s, 7, 12, 13, 16, '#06b6d4');
      px(s, 7, 28, 13, 4, '#0891b2');
      // Right face
      px(s, 20, 12, 13, 16, '#0284c7');
      px(s, 20, 28, 13, 4, '#0369a1');
      // Crisp white dice pips on all 3 faces
      px(s, 19, 11, 2, 2, '#ffffff'); // top pip (1)
      px(s, 10, 16, 2, 2, '#ffffff'); // left pips (3)
      px(s, 13, 20, 2, 2, '#ffffff');
      px(s, 16, 24, 2, 2, '#ffffff');
      px(s, 23, 16, 2, 2, '#ffffff'); // right pips (4)
      px(s, 28, 16, 2, 2, '#ffffff');
      px(s, 23, 24, 2, 2, '#ffffff');
      px(s, 28, 24, 2, 2, '#ffffff');
      break;
    }

    case 'TELE1': {
      // Tall crimson & gold Imperial Teleporter booth with peaked crown roof
      px(s, 18, 2, 4, 4, GOLD_HI);
      px(s, 11, 6, 18, 4, GOLD_1);
      px(s, 9, 9, 22, 3, GOLD_2);
      // Crimson booth pillars
      px(s, 10, 12, 20, 21, '#991b1b');
      px(s, 11, 12, 4, 21, '#dc2626');
      px(s, 25, 12, 4, 21, '#b91c1c');
      // Glowing cyan/gold portal window in center
      px(s, 15, 14, 10, 17, '#38bdf8');
      px(s, 17, 16, 6, 13, '#bae6fd');
      px(s, 19, 18, 2, 9, '#ffffff');
      // Golden base platform
      px(s, 8, 33, 24, 4, GOLD_1);
      px(s, 9, 33, 22, 1, GOLD_HI);
      break;
    }

    // =========================================================================
    // 5. SEASONAL & HERITAGE EMBLEMS
    // =========================================================================
    case 'XMAS08': {
      // Intricate icy cyan & white 6-pointed pixel snowflake
      // Vertical & horizontal crystal axes
      px(s, 18, 3, 4, 34, '#38bdf8');
      px(s, 3, 18, 34, 4, '#38bdf8');
      px(s, 19, 4, 2, 32, '#ffffff');
      px(s, 4, 19, 32, 2, '#ffffff');
      // Diagonal crystal arms
      for (let i = -11; i <= 11; i++) {
        px(s, 19 + i, 19 + i, 3, 3, '#7dd3fc');
        px(s, 19 + i, 19 - i, 3, 3, '#7dd3fc');
        px(s, 19 + i, 19 + i, 2, 2, '#ffffff');
        px(s, 19 + i, 19 - i, 2, 2, '#ffffff');
      }
      // Snowflake branch tips
      px(s, 14, 7, 12, 2, '#bae6fd');
      px(s, 14, 31, 12, 2, '#bae6fd');
      px(s, 7, 14, 2, 12, '#bae6fd');
      px(s, 31, 14, 2, 12, '#bae6fd');
      // Center ice diamond
      px(s, 16, 16, 8, 8, '#0284c7');
      px(s, 18, 18, 4, 4, '#ffffff');
      break;
    }

    case 'HWN08': {
      // Carved glowing orange jack-o'-lantern pumpkin with wicked grin and green stem
      // Curled green pumpkin stem
      px(s, 18, 3, 5, 6, '#15803d');
      px(s, 20, 2, 5, 3, '#22c55e');
      // Plump ribbed orange pumpkin body
      px(s, 10, 9, 20, 25, '#c2410c');
      px(s, 6, 11, 28, 21, '#ea580c');
      px(s, 8, 10, 24, 22, '#f97316');
      px(s, 14, 9, 12, 24, '#fb923c');
      px(s, 10, 11, 4, 4, '#fdba74');
      // Glowing yellow carved triangular eyes & nose
      px(s, 10, 15, 6, 5, '#fef08a');
      px(s, 12, 13, 3, 2, '#fde047');
      px(s, 24, 15, 6, 5, '#fef08a');
      px(s, 25, 13, 3, 2, '#fde047');
      px(s, 19, 20, 2, 3, '#fef08a');
      // Wicked jagged glowing grin
      px(s, 10, 25, 20, 5, '#fef08a');
      px(s, 13, 25, 3, 2, '#ea580c');
      px(s, 20, 25, 3, 2, '#ea580c');
      px(s, 16, 28, 3, 2, '#ea580c');
      break;
    }

    case 'VAL09': {
      // Plump pink Valentine heart with white angel wings
      // Left & right white feathered angel wings
      px(s, 2, 11, 9, 5, '#ffffff');
      px(s, 3, 16, 8, 5, '#e2e8f0');
      px(s, 5, 21, 6, 4, '#cbd5e1');
      px(s, 29, 11, 9, 5, '#ffffff');
      px(s, 29, 16, 8, 5, '#e2e8f0');
      px(s, 29, 21, 6, 4, '#cbd5e1');
      // Plump pink & ruby heart in center
      px(s, 11, 9, 8, 7, '#ec4899');
      px(s, 21, 9, 8, 7, '#ec4899');
      px(s, 10, 13, 20, 9, '#db2777');
      px(s, 12, 22, 16, 5, '#be185d');
      px(s, 15, 27, 10, 4, '#9d174d');
      px(s, 18, 31, 4, 3, '#831843');
      // Glossy specular shine on heart lobe
      px(s, 13, 11, 4, 3, '#fbcfe8');
      px(s, 13, 11, 2, 2, '#ffffff');
      break;
    }

    case 'SUM09': {
      // Radiant golden summer sun rising over a curling turquoise ocean wave
      // Sunburst rays
      px(s, 18, 3, 4, 22, '#f97316');
      px(s, 6, 14, 28, 4, '#f97316');
      px(s, 10, 7, 20, 18, GOLD_1);
      px(s, 13, 10, 14, 12, '#fef08a');
      px(s, 15, 12, 6, 4, '#ffffff');
      // Curling turquoise ocean wave at bottom
      px(s, 5, 23, 30, 11, '#0284c7');
      px(s, 7, 21, 26, 8, '#0ea5e9');
      px(s, 9, 19, 10, 4, '#38bdf8');
      px(s, 11, 18, 7, 2, '#ffffff');
      px(s, 22, 24, 10, 2, '#bae6fd');
      break;
    }

    case 'RETRO06': {
      // Vintage beige CRT pixel monitor displaying an isometric room
      // Beige CRT monitor casing
      px(s, 6, 5, 28, 23, '#d6d3d1');
      px(s, 7, 6, 26, 21, '#e7e5e4');
      px(s, 7, 6, 26, 2, '#ffffff');
      // Dark teal screen with miniature isometric golden tile & avatar inside
      px(s, 9, 8, 22, 16, '#0f172a');
      px(s, 10, 9, 20, 14, '#0d9488');
      px(s, 14, 17, 12, 4, GOLD_1);
      px(s, 18, 12, 4, 6, '#ef4444');
      px(s, 19, 10, 2, 2, '#fde68a');
      // Power LED & monitor swivel stand base
      px(s, 29, 25, 2, 2, '#22c55e');
      px(s, 15, 28, 10, 4, '#a8a29e');
      px(s, 10, 32, 20, 4, '#d6d3d1');
      break;
    }

    case 'PIXL26': {
      // Bold golden "26" founder medallion crowned with emerald laurels
      // Emerald laurel wreath left & right
      px(s, 4, 12, 5, 16, '#16a34a');
      px(s, 6, 8, 5, 6, '#22c55e');
      px(s, 31, 12, 5, 16, '#16a34a');
      px(s, 29, 8, 5, 6, '#22c55e');
      // Top founder star
      px(s, 18, 3, 4, 4, GOLD_HI);
      // Circular golden medallion
      px(s, 9, 7, 22, 26, GOLD_2);
      px(s, 10, 8, 20, 24, GOLD_1);
      px(s, 12, 10, 16, 20, '#0284c7');
      px(s, 13, 11, 14, 3, '#38bdf8');
      // Bold pixel "26" in center
      drawPixelWord(s, '26', 16, 18, GOLD_HI, '#0c4a6e');
      break;
    }

    case 'DUCK1': {
      // Crowned golden rubber duck on crimson cushion
      px(s, 7, 27, 26, 7, '#991b1b');
      px(s, 9, 27, 22, 2, '#ef4444');
      px(s, 11, 16, 17, 11, GOLD_1);
      px(s, 19, 9, 10, 9, GOLD_1);
      px(s, 13, 17, 10, 3, GOLD_HI);
      px(s, 28, 13, 5, 3, '#ea580c');
      px(s, 25, 11, 2, 2, '#111827');
      // Royal mini crown on duck's head
      px(s, 20, 4, 8, 5, GOLD_HI);
      px(s, 23, 6, 2, 2, '#ef4444');
      break;
    }

    // =========================================================================
    // 6. ACHIEVEMENTS, SOCIAL & BUILDER BADGES
    // =========================================================================
    case 'BADGE_CHECKIN':
    case 'ACH_LOGIN1':
    case 'HTL':
    case 'NEW': {
      // Miniature golden PIXL Hotel skyscraper tower against sky crest
      px(s, 8, 9, 24, 22, '#0284c7');
      px(s, 10, 7, 20, 26, '#38bdf8');
      px(s, 17, 3, 6, 3, '#ef4444');
      px(s, 14, 6, 12, 27, GOLD_2);
      px(s, 15, 7, 10, 25, GOLD_1);
      px(s, 15, 7, 3, 25, GOLD_HI);
      px(s, 9, 16, 5, 17, '#ea580c');
      px(s, 26, 16, 5, 17, '#c2410c');
      for (let wy = 10; wy <= 24; wy += 4) {
        px(s, 17, wy, 2, 2, '#fef08a');
        px(s, 21, wy, 2, 2, '#1e3a8a');
      }
      px(s, 17, 29, 6, 4, '#1e3a8a');
      break;
    }

    case 'BADGE_SOCIAL':
    case 'ACH_CHAT1':
    case 'CHT': {
      // Double overlapping speech bubbles with crimson pixel heart
      px(s, 5, 7, 23, 16, '#ffffff');
      px(s, 9, 23, 5, 4, '#ffffff');
      px(s, 17, 14, 18, 14, '#2dd4bf');
      px(s, 27, 28, 4, 4, '#2dd4bf');
      // Crimson heart inside front bubble
      px(s, 11, 11, 4, 3, '#ef4444');
      px(s, 17, 11, 4, 3, '#ef4444');
      px(s, 10, 13, 12, 4, '#ef4444');
      px(s, 12, 17, 8, 3, '#dc2626');
      px(s, 14, 20, 4, 2, '#dc2626');
      break;
    }

    case 'ACH_PET1':
    case 'PETS1': {
      // Cute orange & white pixel corgi puppy with pointed ears
      // Left & right pointed corgi ears
      px(s, 7, 5, 7, 9, '#d97706');
      px(s, 9, 7, 4, 6, '#fda4af');
      px(s, 26, 5, 7, 9, '#d97706');
      px(s, 27, 7, 4, 6, '#fda4af');
      // Corgi head with white center blaze & cheeks
      px(s, 8, 12, 24, 18, '#f59e0b');
      px(s, 18, 12, 4, 8, '#ffffff');
      px(s, 10, 20, 20, 10, '#ffffff');
      // Glossy puppy eyes & dark nose
      px(s, 12, 16, 3, 3, '#111827');
      px(s, 12, 16, 1, 1, '#ffffff');
      px(s, 25, 16, 3, 3, '#111827');
      px(s, 25, 16, 1, 1, '#ffffff');
      px(s, 18, 21, 4, 3, '#111827');
      // Happy pink tongue & cyan pet collar
      px(s, 18, 25, 4, 5, '#f43f5e');
      px(s, 11, 30, 18, 3, '#0284c7');
      px(s, 18, 32, 4, 4, GOLD_1);
      break;
    }

    case 'BADGE_VOUCHER':
    case 'ACH_VOUCH':
    case 'VCH': {
      // Bright red gift box tied with a golden ribbon bow
      px(s, 10, 5, 8, 5, GOLD_1);
      px(s, 22, 5, 8, 5, GOLD_1);
      px(s, 17, 7, 6, 4, GOLD_HI);
      px(s, 6, 11, 28, 6, '#ef4444');
      px(s, 8, 17, 24, 18, '#dc2626');
      px(s, 17, 11, 6, 24, GOLD_1);
      px(s, 8, 23, 24, 5, GOLD_1);
      px(s, 18, 11, 2, 24, GOLD_HI);
      break;
    }

    case 'BADGE_GOLD':
    case 'ACH_CRED1':
    case 'TRD':
    case 'GLD': {
      // Overflowing brown leather sack spilling shiny gold coins
      px(s, 13, 5, 14, 5, '#d97706');
      px(s, 15, 4, 10, 3, GOLD_1);
      px(s, 14, 10, 12, 3, '#dc2626');
      px(s, 8, 13, 24, 19, '#b45309');
      px(s, 6, 17, 28, 12, '#d97706');
      px(s, 10, 15, 15, 12, '#f59e0b');
      // Spilling gold coin piles at bottom
      px(s, 25, 27, 10, 8, GOLD_1);
      px(s, 26, 27, 6, 2, GOLD_HI);
      px(s, 4, 28, 8, 7, GOLD_1);
      px(s, 5, 28, 5, 2, GOLD_HI);
      drawPixelWord(s, '$', 17, 19, GOLD_HI, '#78350f');
      break;
    }

    case 'ACH_NIGHT': {
      // Golden crescent moon & twinkling stars over a midnight rooftop
      // Midnight indigo sky disc
      px(s, 7, 6, 26, 26, '#1e1b4b');
      px(s, 9, 8, 22, 22, '#312e81');
      // Golden crescent moon
      px(s, 11, 9, 13, 15, GOLD_1);
      px(s, 12, 10, 10, 13, '#fef08a');
      px(s, 17, 11, 9, 11, '#312e81'); // crescent cutout
      // Twinkling stars
      px(s, 25, 10, 3, 3, '#ffffff');
      px(s, 22, 18, 2, 2, GOLD_HI);
      // Dark rooftop silhouette with glowing yellow windows at bottom
      px(s, 7, 26, 26, 8, '#0f172a');
      px(s, 11, 23, 8, 5, '#0f172a');
      px(s, 13, 25, 2, 2, '#fef08a');
      px(s, 23, 28, 2, 2, '#fef08a');
      break;
    }

    case 'ACH_RESPECT1': {
      // Shining golden thumbs-up medal on a royal blue ribbon
      // Royal blue V-ribbon at top
      px(s, 10, 3, 7, 11, '#1d4ed8');
      px(s, 23, 3, 7, 11, '#1d4ed8');
      px(s, 12, 3, 3, 10, '#60a5fa');
      px(s, 25, 3, 3, 10, '#60a5fa');
      // Golden medal disc
      px(s, 9, 13, 22, 22, GOLD_2);
      px(s, 11, 15, 18, 18, GOLD_1);
      // Sculpted white-gold thumbs-up hand inside medal
      px(s, 18, 16, 4, 6, '#ffffff');
      px(s, 16, 21, 10, 8, '#ffffff');
      px(s, 13, 21, 3, 8, '#38bdf8'); // cuff
      break;
    }

    case 'ACH_RESPECT2': {
      // Winged ruby heart medal on a crimson ribbon
      px(s, 11, 3, 6, 10, '#b91c1c');
      px(s, 23, 3, 6, 10, '#b91c1c');
      // Gold wings
      px(s, 3, 16, 8, 8, GOLD_1);
      px(s, 29, 16, 8, 8, GOLD_1);
      px(s, 4, 16, 6, 2, GOLD_HI);
      px(s, 30, 16, 6, 2, GOLD_HI);
      // Ruby heart medallion
      px(s, 11, 13, 8, 7, '#ef4444');
      px(s, 21, 13, 8, 7, '#ef4444');
      px(s, 10, 17, 20, 9, '#dc2626');
      px(s, 13, 26, 14, 5, '#b91c1c');
      px(s, 17, 31, 6, 4, '#991b1b');
      px(s, 13, 15, 3, 3, '#ffffff');
      break;
    }

    case 'ACH_FRIEND1': {
      // Two smiling pixel avatars side by side with a floating heart
      // Floating crimson heart at top center
      px(s, 16, 4, 3, 3, '#ef4444');
      px(s, 21, 4, 3, 3, '#ef4444');
      px(s, 15, 6, 10, 4, '#ef4444');
      px(s, 17, 10, 6, 3, '#dc2626');
      // Left avatar head & teal shirt
      px(s, 6, 13, 11, 4, '#78350f'); // brown hair
      px(s, 6, 16, 11, 9, '#f5cba7');
      px(s, 8, 19, 2, 2, '#111827');
      px(s, 13, 19, 2, 2, '#111827');
      px(s, 5, 25, 13, 9, '#0284c7');
      // Right avatar head & orange shirt
      px(s, 23, 13, 11, 4, '#facc15'); // blonde hair
      px(s, 23, 16, 11, 9, '#ffdfc4');
      px(s, 25, 19, 2, 2, '#111827');
      px(s, 30, 19, 2, 2, '#111827');
      px(s, 22, 25, 13, 9, '#ea580c');
      break;
    }

    case 'ACH_FRIEND2': {
      // Two smiling pixel avatars under a golden shooting-star friendship arch
      px(s, 8, 4, 24, 4, GOLD_1);
      px(s, 17, 2, 6, 6, GOLD_HI);
      // Left avatar
      px(s, 5, 13, 11, 4, '#111827');
      px(s, 5, 16, 11, 9, '#e0ac69');
      px(s, 7, 19, 2, 2, '#111827');
      px(s, 12, 19, 2, 2, '#111827');
      px(s, 4, 25, 13, 9, '#16a34a');
      // Right avatar
      px(s, 24, 13, 11, 4, '#dc2626');
      px(s, 24, 16, 11, 9, '#f5cba7');
      px(s, 26, 19, 2, 2, '#111827');
      px(s, 31, 19, 2, 2, '#111827');
      px(s, 23, 25, 13, 9, '#9333ea');
      // Clasped hands in center
      px(s, 17, 27, 6, 4, GOLD_1);
      break;
    }

    case 'BADGE_STYLIST':
    case 'ACH_LOOK1':
    case 'STY': {
      // Stylish pink & cyan pixel shutter sunglasses with sparkle
      px(s, 18, 3, 4, 10, '#fef08a');
      px(s, 15, 6, 10, 4, '#ffffff');
      // Bold pink & black sunglasses frame
      px(s, 3, 14, 34, 4, '#ec4899');
      px(s, 4, 16, 14, 12, '#db2777');
      px(s, 22, 16, 14, 12, '#db2777');
      // Cyan shutter lenses with white diagonal glare
      px(s, 6, 18, 10, 8, '#0284c7');
      px(s, 24, 18, 10, 8, '#0284c7');
      px(s, 6, 20, 10, 1, '#38bdf8');
      px(s, 6, 23, 10, 1, '#38bdf8');
      px(s, 24, 20, 10, 1, '#38bdf8');
      px(s, 24, 23, 10, 1, '#38bdf8');
      px(s, 7, 18, 3, 3, '#ffffff');
      px(s, 25, 18, 3, 3, '#ffffff');
      break;
    }

    case 'ACH_MOTTO': {
      // Golden feather quill writing on a rolled parchment scroll
      // Rolled cream parchment scroll
      px(s, 6, 10, 22, 23, '#d97706');
      px(s, 8, 11, 18, 21, '#fef3c7');
      px(s, 5, 8, 24, 4, '#f59e0b');
      px(s, 5, 31, 24, 4, '#f59e0b');
      // Ink text lines on scroll
      px(s, 11, 16, 11, 2, '#78350f');
      px(s, 11, 21, 9, 2, '#78350f');
      px(s, 11, 26, 12, 2, '#78350f');
      // Diagonal golden feather quill pen
      px(s, 27, 4, 8, 7, GOLD_HI);
      px(s, 24, 9, 8, 7, GOLD_1);
      px(s, 21, 15, 6, 6, '#f59e0b');
      px(s, 19, 21, 3, 4, SLV_1);
      break;
    }

    case 'BADGE_ARCHITECT':
    case 'ACH_ROOM1':
    case 'ARC': {
      // Isometric miniature room tile paired with a steel builder's wrench
      for (let dy = 0; dy < 8; dy++) {
        const w = 3 + dy * 2;
        px(s, 20 - w, 17 + dy, w * 2, 1, dy % 2 === 0 ? '#eab308' : '#ca8a04');
        px(s, 20 - w, 31 - dy, w * 2, 1, '#a16207');
      }
      // Diagonal steel builder's wrench above tile
      px(s, 11, 5, 7, 7, SLV_1);
      px(s, 13, 5, 3, 3, '#111827'); // wrench jaw notch
      px(s, 16, 10, 6, 14, SLV_2);
      px(s, 17, 10, 2, 14, SLV_HI);
      px(s, 20, 22, 6, 6, '#ef4444');
      break;
    }

    case 'ACH_FURNI1': {
      // Isometric miniature crimson & gold Club Sofa with builder's wrench
      // Club sofa backrest & armrests
      px(s, 8, 12, 24, 11, '#b91c1c');
      px(s, 10, 13, 20, 8, '#dc2626');
      px(s, 12, 14, 16, 2, '#f87171');
      px(s, 6, 17, 5, 11, '#991b1b');
      px(s, 29, 17, 5, 11, '#991b1b');
      // Cushioned seat & golden trim base
      px(s, 10, 21, 20, 6, '#ef4444');
      px(s, 7, 27, 26, 4, GOLD_1);
      // Crossed silver wrench at top
      px(s, 16, 4, 8, 4, SLV_HI);
      px(s, 18, 8, 4, 6, SLV_2);
      break;
    }

    case 'ACH_FURNI2': {
      // Crowned golden luxury Club Sofa with floating diamond sparkles
      px(s, 14, 3, 12, 6, GOLD_HI);
      px(s, 19, 5, 2, 2, '#22d3ee');
      px(s, 8, 12, 24, 11, GOLD_2);
      px(s, 10, 13, 20, 8, GOLD_1);
      px(s, 6, 17, 5, 11, GOLD_2);
      px(s, 29, 17, 5, 11, GOLD_2);
      px(s, 10, 21, 20, 6, '#dc2626');
      px(s, 7, 27, 26, 5, GOLD_HI);
      break;
    }

    case 'ACH_TRADE1': {
      // Two overlapping spinning gold & silver trade coins with exchange arrows
      // Silver coin top-left
      px(s, 5, 6, 16, 16, SLV_2);
      px(s, 7, 8, 12, 12, SLV_1);
      px(s, 9, 9, 6, 2, SLV_HI);
      // Gold coin bottom-right
      px(s, 17, 16, 18, 18, GOLD_2);
      px(s, 19, 18, 14, 14, GOLD_1);
      px(s, 21, 19, 8, 2, GOLD_HI);
      drawPixelWord(s, '$', 24, 22, '#78350f', GOLD_HI);
      // Green & cyan trade arrows
      px(s, 25, 7, 8, 4, '#22c55e');
      px(s, 7, 27, 8, 4, '#38bdf8');
      break;
    }

    default: {
      // Smart deterministic geometric emblem for any custom or unknown code
      drawDeterministicCustomEmblem(s, codeKey);
      break;
    }
  }

  const out = finalizeCustomShapedBadge40(src, unlocked);
  badgeCanvasCache.set(cacheKey, out);
  return out;
}

export function PixelBadge({
  code,
  label,
}: {
  code: 'PC' | 'HC' | 'ADM' | 'MOD' | 'EVT' | 'VIP' | 'USR' | string;
  label?: string;
}) {
  const colors =
    code === 'ADM'
      ? { bg: '#9e1b1b', border: '#000000', text: '#fef08a' }
      : code === 'MOD'
      ? { bg: '#1d4ed8', border: '#000000', text: '#ffffff' }
      : code === 'EVT'
      ? { bg: '#7c3aed', border: '#000000', text: '#fde047' }
      : code === 'VIP'
      ? { bg: '#0d9488', border: '#000000', text: '#ffffff' }
      : code === 'USR'
      ? { bg: '#64748b', border: '#000000', text: '#ffffff' }
      : { bg: '#eab308', border: '#000000', text: '#1c1917' };

  return (
    <span
      title={label ?? code}
      className="inline-flex items-center justify-center px-1.5 py-0.5 font-pixel text-[9px] leading-none rounded-[2px] border select-none whitespace-nowrap"
      style={{
        backgroundColor: colors.bg,
        borderColor: colors.border,
        color: colors.text,
      }}
    >
      {code}
    </span>
  );
}

export function PixelBadgeSprite({
  badgeId,
  unlocked = true,
  size = 40,
  customBadges = [],
  className = '',
}: {
  badgeId: string;
  unlocked?: boolean;
  size?: number;
  customBadges?: CustomBadgeDef[];
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, size, size);

    const sprite = drawCustomShapedBadge40(badgeId, unlocked, customBadges);
    ctx.drawImage(sprite, 0, 0, size, size);
  }, [badgeId, unlocked, size, customBadges]);

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      className={`pixelated bg-transparent ${className}`}
      style={{ width: size, height: size }}
    />
  );
}
