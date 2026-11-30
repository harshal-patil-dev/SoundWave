export const DEFAULT_PALETTE = {
  primary: "#AB140B",
  secondary: "#FF4D2E",
  accent: "#FFB3A7",
  surfaceTint: "rgba(171, 20, 11, 0.08)",
  glow: "rgba(171, 20, 11, 0.22)",
  playerBgBase: "#190E10",
  playerBgMid: "#3E1416",
  playerBgGlow: "#6E231F",
  playerBgAccentGlow: "#571B24",
  playerAccent: "#FFB3A7",
  playerAccentSurface: "rgba(255, 179, 167, 0.14)",
  playerAccentBorder: "rgba(255, 179, 167, 0.26)",
  playerVizStart: "rgba(255, 255, 255, 0.86)",
  playerVizEnd: "#FFB3A7",
};

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function rgbToHsl(r, g, b) {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      default:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }

  return [h * 360, s * 100, l * 100];
}

function hslToRgb(h, s, l) {
  h = ((h % 360) + 360) % 360;
  s = clamp(s, 0, 100) / 100;
  l = clamp(l, 0, 100) / 100;
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) =>
    l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [
    Math.round(f(0) * 255),
    Math.round(f(8) * 255),
    Math.round(f(4) * 255),
  ];
}

function hslToHex(h, s, l) {
  const [r, g, b] = hslToRgb(h, s, l);
  const toHex = (x) => x.toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function hslToRgba(h, s, l, alpha) {
  const [r, g, b] = hslToRgb(h, s, l);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function relativeLuminance(r, g, b) {
  const toLinear = (c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrastRatio(rgbA, rgbB) {
  const lumA = relativeLuminance(rgbA[0], rgbA[1], rgbA[2]);
  const lumB = relativeLuminance(rgbB[0], rgbB[1], rgbB[2]);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

// Ensure --primary stays WCAG AA accessible against both white button text and warm cream (#FFF8F0)
function computeAccessiblePrimary(h, s, l) {
  const white = [255, 255, 255];
  const cream = [255, 248, 240];
  const targetSat = clamp(s < 22 ? 52 : s, 44, 82);
  let lum = clamp(l, 26, 40);

  while (lum > 18) {
    const rgb = hslToRgb(h, targetSat, lum);
    if (contrastRatio(rgb, white) >= 4.7 && contrastRatio(rgb, cream) >= 4.5) {
      break;
    }
    lum -= 2;
  }

  return {
    hex: hslToHex(h, targetSat, lum),
    sat: targetSat,
    lum,
  };
}

function hueDistance(a, b) {
  const diff = Math.abs(((a % 360) + 360) % 360 - (((b % 360) + 360) % 360));
  return diff > 180 ? 360 - diff : diff;
}

function createPaletteFromHsls(dominant, secondaryHsl = null) {
  const [h, s, l] = dominant;
  const primary = computeAccessiblePrimary(h, s, l);

  const [h2Raw, s2Raw] = secondaryHsl || [(h + 34) % 360, s];
  const h2 = hueDistance(h, h2Raw) >= 22 ? h2Raw : (h + 34) % 360;

  const backdropSat = clamp(s < 18 ? 34 : s * 0.96, 34, 74);
  const accentSat = clamp(s2Raw < 22 ? 54 : s2Raw, 50, 86);

  return {
    primary: primary.hex,
    secondary: hslToHex(
      h2,
      clamp(primary.sat + 6, 50, 88),
      clamp(primary.lum + 14, 42, 54)
    ),
    accent: hslToHex(h2, clamp(accentSat, 54, 84), 80),
    surfaceTint: hslToRgba(h, primary.sat, primary.lum, 0.08),
    glow: hslToRgba(h, primary.sat, primary.lum, 0.24),
    playerBgBase: hslToHex(h, clamp(backdropSat * 0.78, 28, 54), 10),
    playerBgMid: hslToHex(h, clamp(backdropSat * 0.96, 38, 70), 20),
    playerBgGlow: hslToHex(h, clamp(backdropSat * 1.05, 48, 82), 34),
    playerBgAccentGlow: hslToHex(h2, clamp(accentSat * 0.85, 42, 76), 28),
    playerAccent: hslToHex(h2, clamp(accentSat, 58, 86), 78),
    playerAccentSurface: hslToRgba(h2, clamp(accentSat, 54, 82), 70, 0.16),
    playerAccentBorder: hslToRgba(h2, clamp(accentSat, 54, 82), 74, 0.32),
    playerVizStart: "rgba(255, 255, 255, 0.9)",
    playerVizEnd: hslToHex(h2, clamp(accentSat, 60, 86), 76),
  };
}

const paletteCache = new Map();

export function getCachedPalette(imageSrc) {
  if (!imageSrc) return null;
  return paletteCache.get(imageSrc) || null;
}

function isCrossOriginUrl(src) {
  if (typeof window === "undefined" || !src) return false;
  if (src.startsWith("data:") || src.startsWith("blob:")) return false;
  try {
    const parsed = new URL(src, window.location.href);
    return parsed.origin !== window.location.origin;
  } catch {
    return false;
  }
}

export async function extractPaletteFromImage(imageSrc) {
  if (!imageSrc) {
    return DEFAULT_PALETTE;
  }

  if (paletteCache.has(imageSrc)) {
    return paletteCache.get(imageSrc);
  }

  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      if (isCrossOriginUrl(imageSrc)) {
        el.crossOrigin = "anonymous";
      }
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = imageSrc;
    });

    if (typeof img.decode === "function") {
      await img.decode().catch(() => {});
    }

    if (!img.naturalWidth || !img.naturalHeight) {
      return DEFAULT_PALETTE;
    }

    const canvas = document.createElement("canvas");
    const size = 48;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return DEFAULT_PALETTE;
    ctx.drawImage(img, 0, 0, size, size);

    const { data } = ctx.getImageData(0, 0, size, size);

    // 18 hue bins (20 degrees each) to capture true dominant & secondary color harmony
    const NUM_BINS = 18;
    const bins = Array.from({ length: NUM_BINS }, () => ({
      weight: 0,
      rSum: 0,
      gSum: 0,
      bSum: 0,
      count: 0,
    }));

    let allRSum = 0;
    let allGSum = 0;
    let allBSum = 0;
    let allCount = 0;

    for (let i = 0; i < data.length; i += 4) {
      const alpha = data[i + 3];
      if (alpha < 128) continue;

      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const [h, s, l] = rgbToHsl(r, g, b);

      allRSum += r;
      allGSum += g;
      allBSum += b;
      allCount++;

      // Skip near-black, near-white, and flat gray pixels when scoring color buckets
      if (l < 11 || l > 89 || s < 14) continue;

      const lumBalance = 1 - Math.abs(l - 48) / 52;
      const satBoost = 0.35 + (s / 100) * 1.65;
      const pixelWeight = satBoost * (0.4 + lumBalance * 0.6);

      const binIdx =
        Math.floor((((h % 360) + 360) % 360) / (360 / NUM_BINS)) % NUM_BINS;
      const bucket = bins[binIdx];
      bucket.weight += pixelWeight;
      bucket.rSum += r * pixelWeight;
      bucket.gSum += g * pixelWeight;
      bucket.bSum += b * pixelWeight;
      bucket.count++;
    }

    const ranked = bins
      .map((b, idx) => ({ ...b, idx }))
      .filter((b) => b.count > 0 && b.weight > 0)
      .sort((a, b) => b.weight - a.weight);

    if (ranked.length === 0) {
      if (allCount > 0) {
        const avgHsl = rgbToHsl(
          allRSum / allCount,
          allGSum / allCount,
          allBSum / allCount
        );
        const palette = createPaletteFromHsls(avgHsl, null);
        paletteCache.set(imageSrc, palette);
        return palette;
      }
      return DEFAULT_PALETTE;
    }

    const top = ranked[0];
    const domHsl = rgbToHsl(
      top.rSum / top.weight,
      top.gSum / top.weight,
      top.bSum / top.weight
    );

    // Pick strongest contrasting secondary hue (including vibrant teal/crimson/blue highlights >= 4.5% weight)
    let secHsl = null;
    for (let i = 1; i < ranked.length; i++) {
      const candidate = ranked[i];
      if (candidate.weight < top.weight * 0.045) break;
      const candHsl = rgbToHsl(
        candidate.rSum / candidate.weight,
        candidate.gSum / candidate.weight,
        candidate.bSum / candidate.weight
      );
      if (hueDistance(domHsl[0], candHsl[0]) >= 24) {
        secHsl = candHsl;
        break;
      }
    }

    const palette = createPaletteFromHsls(domHsl, secHsl);
    paletteCache.set(imageSrc, palette);
    return palette;
  } catch {
    return DEFAULT_PALETTE;
  }
}

export function getExpandedPlayerThemeStyle(palette) {
  const active = palette || DEFAULT_PALETTE;
  return {
    "--player-bg-base": active.playerBgBase || DEFAULT_PALETTE.playerBgBase,
    "--player-bg-mid": active.playerBgMid || DEFAULT_PALETTE.playerBgMid,
    "--player-bg-glow": active.playerBgGlow || DEFAULT_PALETTE.playerBgGlow,
    "--player-bg-accent-glow":
      active.playerBgAccentGlow || DEFAULT_PALETTE.playerBgAccentGlow,
    "--player-accent": active.playerAccent || DEFAULT_PALETTE.playerAccent,
    "--player-accent-surface":
      active.playerAccentSurface || DEFAULT_PALETTE.playerAccentSurface,
    "--player-accent-border":
      active.playerAccentBorder || DEFAULT_PALETTE.playerAccentBorder,
    "--player-viz-start":
      active.playerVizStart || DEFAULT_PALETTE.playerVizStart,
    "--player-viz-end": active.playerVizEnd || DEFAULT_PALETTE.playerVizEnd,
  };
}
