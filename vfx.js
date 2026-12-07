// Igloo Defense — Multi-Phase Hybrid AI-Sprite + Extracted-Parts VFX Engine (v8f9)
// Combines recolorable AI art parts, staggered chain hits, and caster motion + afterimages.

export const VFX_PALETTES = {
  enemy: null, // Original AI sprite colors
  ally_ice: {
    label: "❄️ 얼음 블루",
    primary: "#1c7ed6",
    secondary: "#74c0fc",
    accent: "#a5d8ff",
    core: "#ffffff",
    glow: "rgba(51, 154, 240, 0.45)",
  },
  ally_gold: {
    label: "👑 황금 황제",
    primary: "#e67700",
    secondary: "#ffd43b",
    accent: "#fff3bf",
    core: "#fffef0",
    glow: "rgba(250, 176, 5, 0.45)",
  },
  ally_emerald: {
    label: "🌌 에메랄드 오로라",
    primary: "#099268",
    secondary: "#38d9a9",
    accent: "#c3fae8",
    core: "#ffffff",
    glow: "rgba(18, 184, 134, 0.45)",
  },
  ally_sakura: {
    label: "🌸 벚꽃 핑크",
    primary: "#d6336c",
    secondary: "#f783ac",
    accent: "#ffdeeb",
    core: "#fff5f9",
    glow: "rgba(230, 73, 128, 0.45)",
  },
  ally_violet: {
    label: "🔮 아케인 퍼플",
    primary: "#5f3dc4",
    secondary: "#b197fc",
    accent: "#e5dbff",
    core: "#ffffff",
    glow: "rgba(112, 72, 232, 0.45)",
  },
};

export const ENEMY_SKILL_PALETTES = {
  bowling: { primary: "#f76707", secondary: "#ffa94d", accent: "#ffe8cc", core: "#ffffff", glow: "rgba(247, 103, 7, 0.45)" },
  zigzag: { primary: "#f59f00", secondary: "#ffe066", accent: "#fff3bf", core: "#ffffff", glow: "rgba(250, 176, 5, 0.45)" },
  beam: { primary: "#1098ad", secondary: "#3bc9db", accent: "#c5f6fa", core: "#ffffff", glow: "rgba(34, 184, 207, 0.45)" },
  icespike: { primary: "#e03131", secondary: "#ff8787", accent: "#ffc9c9", core: "#ffffff", glow: "rgba(250, 82, 82, 0.45)" },
  iceberg: { primary: "#1c7ed6", secondary: "#74c0fc", accent: "#d0ebff", core: "#ffffff", glow: "rgba(51, 154, 240, 0.45)" },
  lightning: { primary: "#f08c00", secondary: "#ffd43b", accent: "#ff6b6b", core: "#ffffff", glow: "rgba(255, 196, 25, 0.48)" },
  claw: { primary: "#e64980", secondary: "#ff8787", accent: "#ffd43b", core: "#ffffff", glow: "rgba(240, 101, 149, 0.45)" },
  dash: { primary: "#099268", secondary: "#20c997", accent: "#ffe066", core: "#ffffff", glow: "rgba(32, 201, 151, 0.45)" },
  fan: { primary: "#228be6", secondary: "#74c0fc", accent: "#e7f5ff", core: "#ffffff", glow: "rgba(77, 171, 247, 0.45)" },
  shuriken: { primary: "#3b5bdb", secondary: "#748ffc", accent: "#dbe4ff", core: "#ffffff", glow: "rgba(92, 124, 250, 0.45)" },
  rune: { primary: "#9c36b5", secondary: "#da77f2", accent: "#99e9f2", core: "#ffffff", glow: "rgba(190, 75, 219, 0.48)" },
  phantom: { primary: "#c92a2a", secondary: "#ff6b6b", accent: "#ffd43b", core: "#fff9db", glow: "rgba(240, 62, 62, 0.48)" },
  quake: { primary: "#d9480f", secondary: "#ff922b", accent: "#ffd8a8", core: "#fff4e6", glow: "rgba(255, 146, 43, 0.45)" },
  frostspike: { primary: "#0c8599", secondary: "#3bc9db", accent: "#e3fafc", core: "#ffffff", glow: "rgba(59, 201, 219, 0.45)" },
  boulder: { primary: "#4c6ef5", secondary: "#91a7ff", accent: "#dbe4ff", core: "#ffffff", glow: "rgba(116, 143, 252, 0.45)" },
  wall: { primary: "#1864ab", secondary: "#4dabf7", accent: "#d0ebff", core: "#ffffff", glow: "rgba(51, 154, 240, 0.48)" },
  tornado: { primary: "#15aabf", secondary: "#66d9e8", accent: "#e3fafc", core: "#ffffff", glow: "rgba(102, 217, 232, 0.45)" },
  aurora: { primary: "#862e9c", secondary: "#38d9a9", accent: "#74c0fc", core: "#ffffff", glow: "rgba(174, 62, 201, 0.48)" },
};

export const SKILL_SHAKE_POWER = {
  bowling: 9,
  zigzag: 9,
  beam: 10,
  icespike: 12,
  iceberg: 14,
  lightning: 16,
  claw: 10,
  dash: 11,
  fan: 8,
  shuriken: 11,
  rune: 13,
  phantom: 15,
  quake: 15,
  frostspike: 13,
  boulder: 16,
  wall: 14,
  tornado: 12,
  aurora: 18,
};

const PART_KEYS = [
  "part_fishbone",
  "part_shuriken",
  "part_meteor",
  "part_bolt",
  "part_spike_ruby",
  "part_spike_cyan",
  "part_rune_circle",
  "part_rune_pillar",
  "part_aurora_curtain",
  "part_aurora_star",
  "part_hex_wall",
  "part_claw_arc",
];

const ALL_FX_KINDS = Object.keys(ENEMY_SKILL_PALETTES);
const FX_PART_DEPS = {
  icespike: ["part_spike_ruby"],
  lightning: ["part_bolt"],
  claw: ["part_claw_arc"],
  fan: ["part_fishbone"],
  shuriken: ["part_shuriken"],
  rune: ["part_rune_circle", "part_rune_pillar"],
  phantom: ["part_claw_arc"],
  frostspike: ["part_spike_cyan"],
  boulder: ["part_meteor"],
  wall: ["part_hex_wall"],
  aurora: ["part_aurora_curtain", "part_aurora_star"],
};
const vfxSprites = {};
const recolorCache = new Map();

// Single pre-allocated offscreen buffer for zero-allocation caster afterimage tinting
let _afterimageCanvas = null;
let _afterimageCtx = null;

function ensureAfterimageBuffer(w, h) {
  if (typeof document === "undefined") return null;
  if (!_afterimageCanvas) {
    _afterimageCanvas = document.createElement("canvas");
    _afterimageCtx = _afterimageCanvas.getContext("2d");
  }
  if (_afterimageCanvas.width < w || _afterimageCanvas.height < h) {
    _afterimageCanvas.width = Math.max(_afterimageCanvas.width, w);
    _afterimageCanvas.height = Math.max(_afterimageCanvas.height, h);
  }
  return _afterimageCtx;
}

function _loadVfxKey(key, relPath, ver = "9p5", baseDir = "./assets/vfx") {
  if (typeof Image === "undefined") return Promise.resolve();
  if (vfxSprites[key]) return vfxSprites[key]._decodePromise || Promise.resolve();
  const img = new Image();
  img.decoding = "async";
  const p = new Promise((resolve) => {
    const done = () => {
      if (typeof img.decode === "function") img.decode().catch(() => {}).finally(resolve);
      else resolve();
    };
    img.onload = done;
    img.onerror = resolve;
  });
  img._decodePromise = p;
  img.src = `${baseDir}/${relPath}?v=${ver}`;
  vfxSprites[key] = img;
  return p;
}

export function ensureVfxKinds(kinds = [], ver = "9p5", baseDir = "./assets/vfx") {
  if (typeof Image === "undefined") return Promise.resolve();
  const tasks = [];
  const seenParts = new Set();
  for (const kind of kinds) {
    if (!kind || !ENEMY_SKILL_PALETTES[kind]) continue;
    tasks.push(_loadVfxKey(kind, `vfx_${kind}.webp`, ver, baseDir));
    for (const part of FX_PART_DEPS[kind] || []) {
      if (!seenParts.has(part)) {
        seenParts.add(part);
        tasks.push(_loadVfxKey(part, `parts/${part}.webp`, ver, baseDir));
      }
    }
  }
  return Promise.all(tasks);
}

export function preloadVfxSprites(ver = "9p5", baseDir = "./assets/vfx") {
  if (typeof Image === "undefined") return Promise.resolve();
  const tasks = [];
  for (const kind of ALL_FX_KINDS) tasks.push(_loadVfxKey(kind, `vfx_${kind}.webp`, ver, baseDir));
  for (const part of PART_KEYS) tasks.push(_loadVfxKey(part, `parts/${part}.webp`, ver, baseDir));
  return Promise.all(tasks);
}

function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function getVfxDrawable(spriteKey, paletteKey) {
  const baseImg = vfxSprites[spriteKey];
  if (!baseImg || !baseImg.complete || baseImg.naturalWidth === 0) return null;
  if (!paletteKey || paletteKey === "enemy" || !VFX_PALETTES[paletteKey]) {
    return baseImg;
  }

  const cacheKey = `${spriteKey}__${paletteKey}`;
  if (recolorCache.has(cacheKey)) return recolorCache.get(cacheKey);
  if (typeof document === "undefined") return baseImg;

  const pal = VFX_PALETTES[paletteKey];
  const c1 = hexToRgb(pal.primary);
  const c2 = hexToRgb(pal.secondary);
  const c3 = hexToRgb(pal.core);

  const w = baseImg.naturalWidth;
  const h = baseImg.naturalHeight;
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const cctx = cv.getContext("2d");
  cctx.drawImage(baseImg, 0, 0);

  const imgData = cctx.getImageData(0, 0, w, h);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] === 0) continue;
    const L = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;
    let r, g, b;
    if (L < 0.42) {
      const k = 0.65 + (L / 0.42) * 0.35;
      r = c1[0] * k;
      g = c1[1] * k;
      b = c1[2] * k;
    } else if (L < 0.78) {
      const u = (L - 0.42) / 0.36;
      r = c1[0] + (c2[0] - c1[0]) * u;
      g = c1[1] + (c2[1] - c1[1]) * u;
      b = c1[2] + (c2[2] - c1[2]) * u;
    } else {
      const u = (L - 0.78) / 0.22;
      r = c2[0] + (c3[0] - c2[0]) * u;
      g = c2[1] + (c3[1] - c2[1]) * u;
      b = c2[2] + (c3[2] - c2[2]) * u;
    }
    d[i] = Math.min(255, Math.round(r));
    d[i + 1] = Math.min(255, Math.round(g));
    d[i + 2] = Math.min(255, Math.round(b));
  }
  cctx.putImageData(imgData, 0, 0);
  recolorCache.set(cacheKey, cv);
  return cv;
}

export function resolvePalette(fxKind, paletteKey = "enemy", customPalette = null) {
  if (customPalette) return customPalette;
  if (paletteKey && paletteKey !== "enemy" && VFX_PALETTES[paletteKey]) {
    return VFX_PALETTES[paletteKey];
  }
  return ENEMY_SKILL_PALETTES[fxKind] || ENEMY_SKILL_PALETTES.bowling;
}

const SUBHIT_PRESETS = {
  bowling: [[0.42, 9]],
  zigzag: [[0.18, 8], [0.36, 9], [0.56, 12]],
  beam: [[0.18, 8], [0.42, 10]],
  icespike: [[0.14, 7], [0.24, 8], [0.34, 9], [0.45, 10], [0.56, 13]],
  iceberg: [[0.36, 15]],
  lightning: [[0.12, 11], [0.34, 13], [0.56, 16]],
  claw: [[0.14, 7], [0.26, 8], [0.39, 10], [0.52, 12]],
  dash: [[0.24, 9], [0.46, 12]],
  fan: [[0.28, 7], [0.39, 8], [0.50, 9]],
  shuriken: [[0.26, 8], [0.44, 9], [0.62, 11]],
  rune: [[0.14, 6], [0.40, 14]],
  phantom: [[0.22, 9], [0.48, 12], [0.68, 16]],
  quake: [[0.38, 16]],
  frostspike: [[0.16, 9], [0.34, 11], [0.52, 14]],
  boulder: [[0.25, 10], [0.45, 13], [0.64, 16]],
  wall: [[0.20, 8], [0.40, 10], [0.60, 14]],
  tornado: [[0.26, 8], [0.52, 12]],
  aurora: [[0.16, 6], [0.38, 8], [0.68, 18]],
};

export function createSkillVfx({
  fxKind,
  originX,
  targetX,
  groundY,
  range = 160,
  dir = -1,
  paletteKey = "enemy",
  customPalette = null,
  scale = 1.0,
  dur = 1.15,
  onSubHit = null,
}) {
  ensureVfxKinds([fxKind]);
  const pal = resolvePalette(fxKind, paletteKey, customPalette);
  const resolvedTargetX =
    typeof targetX === "number" ? targetX : originX + dir * Math.max(85, range * 0.78);
  const subDefs = SUBHIT_PRESETS[fxKind] || [[0.3, SKILL_SHAKE_POWER[fxKind] || 10]];
  return {
    fxKind,
    originX,
    targetX: resolvedTargetX,
    groundY,
    range,
    dir: dir >= 0 ? 1 : -1,
    paletteKey,
    pal,
    scale,
    t: 0,
    dur,
    onSubHit,
    subHits: subDefs.map(([at, power]) => ({ at, power, fired: false })),
    shards: Array.from({ length: 16 }, (_, i) => ({
      ang: -Math.PI * (0.06 + (i / 15) * 0.88),
      spd: 72 + ((i * 53) % 120),
      sz: 3.4 + (i % 4) * 1.6,
      ox: ((i * 31) % 42) - 21,
    })),
  };
}

function clamp01(x) {
  return x < 0 ? 0 : x > 1 ? 1 : x;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function easeOutCubic(x) {
  return 1 - Math.pow(1 - clamp01(x), 3);
}

function easeInOutCubic(x) {
  const t = clamp01(x);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutBack(x) {
  const t = clamp01(x);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

// Compute kinematic pose & staggered ghost trail for a given normalized progress p in [0..1]
function evalCasterPose(fx, p) {
  const span = fx.targetX - fx.originX;
  const dir = fx.dir;
  const sc = fx.scale;
  let dx = 0;
  let dy = 0;
  let rot = 0;
  let sx = 1;
  let sy = 1;

  switch (fx.fxKind) {
    case "bowling": {
      if (p < 0.45) {
        const u = easeInOutCubic(p / 0.45);
        dx = span * 0.88 * u;
        dy = -Math.sin(u * Math.PI) * 20 * sc;
        rot = u * Math.PI * 6 * dir;
        sx = 0.92;
        sy = 0.92;
      } else {
        const u = easeOutCubic((p - 0.45) / 0.55);
        dx = lerp(span * 0.88, 0, u);
        dy = -Math.sin(u * Math.PI) * 28 * sc;
        rot = (1 - u) * Math.PI * 6 * dir;
      }
      break;
    }
    case "zigzag": {
      // 3 crisp zigzag hops matching the electric dash trajectory
      const hopY1 = -52 * sc;
      const hopY2 = -18 * sc;
      if (p < 0.22) {
        const u = easeOutCubic(p / 0.22);
        dx = span * 0.42 * u;
        dy = hopY1 * u;
        rot = -0.14 * dir;
        sx = 1.12;
        sy = 0.88;
      } else if (p < 0.44) {
        const u = easeOutCubic((p - 0.22) / 0.22);
        dx = lerp(span * 0.42, span * 0.72, u);
        dy = lerp(hopY1, hopY2, u);
        rot = 0.16 * dir;
        sx = 1.14;
        sy = 0.88;
      } else if (p < 0.66) {
        const u = easeOutCubic((p - 0.44) / 0.22);
        dx = lerp(span * 0.72, span * 0.92, u);
        dy = lerp(hopY2, -8 * sc, u);
        rot = -0.18 * dir;
      } else {
        const u = easeInOutCubic((p - 0.66) / 0.34);
        dx = lerp(span * 0.92, 0, u);
        dy = -Math.sin(u * Math.PI) * 24 * sc;
      }
      break;
    }
    case "dash": {
      if (p < 0.1) {
        const u = p / 0.1;
        dx = -dir * 18 * sc * u;
        sx = 1 + 0.12 * u;
        sy = 1 - 0.12 * u;
      } else if (p < 0.48) {
        const u = easeOutCubic((p - 0.1) / 0.38);
        dx = lerp(-dir * 18 * sc, span * 0.94, u);
        dy = -Math.sin(u * Math.PI) * 14 * sc;
        rot = 0.22 * dir;
        sx = 1.18;
        sy = 0.86;
      } else if (p < 0.64) {
        dx = span * 0.94;
        rot = 0.08 * dir;
      } else {
        const u = easeInOutCubic((p - 0.64) / 0.36);
        dx = lerp(span * 0.94, 0, u);
        dy = -Math.sin(u * Math.PI) * 18 * sc;
      }
      break;
    }
    case "claw": {
      if (p < 0.48) {
        const u = easeOutCubic(p / 0.48);
        dx = span * 0.84 * u;
        dy = -Math.sin(u * Math.PI) * 74 * sc;
        rot = (u - 0.5) * 0.32 * dir;
      } else {
        const u = easeInOutCubic((p - 0.48) / 0.52);
        dx = lerp(span * 0.84, 0, u);
        dy = -Math.sin(u * Math.PI) * 32 * sc;
      }
      break;
    }
    case "phantom": {
      // 2-pass cross slash teleport + snap back
      if (p < 0.28) {
        const u = easeOutCubic(p / 0.28);
        dx = lerp(0, span * 0.96, u);
        dy = lerp(0, -68 * sc, u);
        rot = -0.25 * dir;
        sx = 1.15;
        sy = 0.88;
      } else if (p < 0.54) {
        const u = easeOutCubic((p - 0.28) / 0.26);
        dx = lerp(span * 0.96, span * 0.62, u);
        dy = lerp(-68 * sc, -6 * sc, u);
        rot = 0.28 * dir;
      } else if (p < 0.74) {
        const u = easeOutCubic((p - 0.54) / 0.2);
        dx = lerp(span * 0.62, span * 0.88, u);
        dy = -Math.sin(u * Math.PI) * 36 * sc;
      } else {
        const u = easeInOutCubic((p - 0.74) / 0.26);
        dx = lerp(span * 0.88, 0, u);
        dy = -Math.sin(u * Math.PI) * 16 * sc;
      }
      break;
    }
    case "quake": {
      if (p < 0.38) {
        const u = p / 0.38;
        dx = span * 0.45 * easeOutCubic(u);
        dy = -Math.sin(u * Math.PI) * 96 * sc;
        rot = -0.1 * dir * Math.sin(u * Math.PI);
      } else if (p < 0.56) {
        const u = (p - 0.38) / 0.18;
        dx = span * 0.45;
        sx = 1 + Math.sin(u * Math.PI) * 0.22;
        sy = 1 - Math.sin(u * Math.PI) * 0.18;
      } else {
        const u = easeInOutCubic((p - 0.56) / 0.44);
        dx = lerp(span * 0.45, 0, u);
        dy = -Math.sin(u * Math.PI) * 18 * sc;
      }
      break;
    }
    case "shuriken": {
      if (p < 0.42) {
        const u = p / 0.42;
        dx = -dir * 26 * sc * Math.sin(u * Math.PI);
        dy = -Math.sin(u * Math.PI) * 58 * sc;
        rot = -u * Math.PI * 2 * dir;
      }
      break;
    }
    case "frostspike": {
      if (p < 0.56) {
        const wave = Math.sin(clamp01(p / 0.28) * Math.PI);
        const wave2 = Math.sin(clamp01((p - 0.24) / 0.28) * Math.PI);
        dx = dir * (wave * 24 + wave2 * 36) * sc;
        sy = 1 - Math.max(wave, wave2) * 0.08;
        sx = 1 + Math.max(wave, wave2) * 0.08;
      }
      break;
    }
    default: {
      // Crisp anticipation/recoil pulse for ranged/caster skills
      if (p < 0.22) {
        const wave = Math.sin((p / 0.22) * Math.PI);
        dx = -dir * 12 * sc * wave;
        sx = 1 + 0.08 * wave;
        sy = 1 - 0.07 * wave;
      }
      break;
    }
  }
  return { dx, dy, rot, sx, sy };
}

const AFTERIMAGE_CONFIG = {
  bowling: { count: 4, step: 0.045, maxAlpha: 0.52 },
  zigzag: { count: 3, step: 0.075, maxAlpha: 0.62 },
  dash: { count: 4, step: 0.048, maxAlpha: 0.58 },
  claw: { count: 3, step: 0.052, maxAlpha: 0.52 },
  phantom: { count: 4, step: 0.055, maxAlpha: 0.6 },
  quake: { count: 2, step: 0.055, maxAlpha: 0.44 },
  shuriken: { count: 2, step: 0.05, maxAlpha: 0.48 },
  frostspike: { count: 2, step: 0.05, maxAlpha: 0.42 },
};

export function getCasterTransform(fx) {
  if (!fx) {
    return { dx: 0, dy: 0, rot: 0, sx: 1, sy: 1, afterimages: [] };
  }
  const p = clamp01(fx.t / fx.dur);
  const main = evalCasterPose(fx, p);
  const cfg = AFTERIMAGE_CONFIG[fx.fxKind];
  const afterimages = [];
  if (cfg && p < 0.92) {
    for (let i = 1; i <= cfg.count; i++) {
      const gp = p - i * cfg.step;
      if (gp <= 0.01) continue;
      const gpose = evalCasterPose(fx, gp);
      // Skip near-overlapping afterimages when caster is idle at origin
      if (Math.hypot(gpose.dx - main.dx, gpose.dy - main.dy) < 5 && Math.abs(gpose.rot - main.rot) < 0.25) {
        continue;
      }
      afterimages.push({
        ...gpose,
        alpha: cfg.maxAlpha * (1 - (i - 1) / cfg.count) * (1 - clamp01((p - 0.72) / 0.2)),
        color: i % 2 === 1 ? fx.pal.secondary : fx.pal.primary,
      });
    }
  }
  return { ...main, afterimages };
}

export function drawCasterWithAfterimages(ctx, sheet, fIdx, fw, fh, baseX, groundY, dh, dir, fx) {
  if (!sheet || !sheet.complete || sheet.naturalWidth === 0) return;
  const dw = dh * (fw / fh);
  const tf = getCasterTransform(fx);
  const footY = groundY + 10;

  // Dynamic ground shadow shrinks with leap height
  const heightRatio = Math.max(0.45, 1 + tf.dy / 160);
  ctx.save();
  ctx.fillStyle = "rgba(38, 72, 108, 0.24)";
  ctx.beginPath();
  ctx.ellipse(baseX + tf.dx, groundY, 44 * heightRatio, 10 * heightRatio, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const sxSrc = fIdx * fw;

  // Draw tinted afterimages using a single shared offscreen buffer
  if (tf.afterimages.length > 0) {
    const bw = Math.ceil(fw);
    const bh = Math.ceil(fh);
    const bctx = ensureAfterimageBuffer(bw, bh);
    for (let i = tf.afterimages.length - 1; i >= 0; i--) {
      const af = tf.afterimages[i];
      if (af.alpha <= 0.02) continue;
      let stamp = sheet;
      let stampX = sxSrc;
      let stampW = fw;
      let stampH = fh;
      if (bctx) {
        bctx.save();
        bctx.globalCompositeOperation = "copy";
        bctx.clearRect(0, 0, _afterimageCanvas.width, _afterimageCanvas.height);
        bctx.drawImage(sheet, sxSrc, 0, fw, fh, 0, 0, bw, bh);
        bctx.globalCompositeOperation = "source-atop";
        bctx.fillStyle = af.color;
        bctx.fillRect(0, 0, bw, bh);
        bctx.restore();
        stamp = _afterimageCanvas;
        stampX = 0;
        stampW = bw;
        stampH = bh;
      }
      ctx.save();
      ctx.globalAlpha = af.alpha;
      ctx.translate(baseX + af.dx, footY + af.dy);
      if (af.rot !== 0) {
        ctx.translate(0, -dh * 0.48);
        ctx.rotate(af.rot);
        ctx.translate(0, dh * 0.48);
      }
      if (dir === 1) ctx.scale(-1, 1);
      ctx.scale(af.sx, af.sy);
      ctx.drawImage(stamp, stampX, 0, stampW, stampH, -dw / 2, -dh, dw, dh);
      ctx.restore();
    }
  }

  // Draw primary transformed caster
  ctx.save();
  ctx.translate(baseX + tf.dx, footY + tf.dy);
  if (tf.rot !== 0) {
    ctx.translate(0, -dh * 0.48);
    ctx.rotate(tf.rot);
    ctx.translate(0, dh * 0.48);
  }
  if (dir === 1) ctx.scale(-1, 1);
  ctx.scale(tf.sx, tf.sy);
  ctx.drawImage(sheet, sxSrc, 0, fw, fh, -dw / 2, -dh, dw, dh);
  ctx.restore();
}

function drawShockRing(ctx, x, y, rx, ry, color, alpha, lw = 4) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(2, rx), Math.max(1, ry), 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawGlowSpot(ctx, x, y, r, pal, alpha) {
  if (alpha <= 0.01) return;
  ctx.save();
  // Normal blend with rich primary/secondary colors stays vivid on bright white snow
  ctx.globalAlpha = clamp01(alpha * 0.55);
  const g = ctx.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, pal.secondary);
  g.addColorStop(0.45, pal.primary);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawShards(ctx, fx, cx, cy, p) {
  if (p < 0.08) return;
  const sp = clamp01((p - 0.08) / 0.92);
  const fade = 1 - sp;
  for (let i = 0; i < fx.shards.length; i++) {
    const s = fx.shards[i];
    const px = cx + s.ox + Math.cos(s.ang) * s.spd * sp * fx.scale;
    const py = cy - 10 + Math.sin(s.ang) * s.spd * sp * fx.scale + 135 * sp * sp;
    ctx.save();
    ctx.globalAlpha = fade * 0.92;
    ctx.fillStyle = i % 2 === 0 ? fx.pal.core : fx.pal.secondary;
    ctx.translate(px, py);
    ctx.rotate(sp * 7 + i);
    ctx.beginPath();
    ctx.moveTo(0, -s.sz);
    ctx.lineTo(s.sz * 0.65, 0);
    ctx.lineTo(0, s.sz);
    ctx.lineTo(-s.sz * 0.65, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function drawSpriteCentered(ctx, drawable, x, y, dw, dh, flipX, rot = 0, alpha = 1, additive = false) {
  if (!drawable || alpha <= 0.01) return;
  ctx.save();
  if (additive) ctx.globalCompositeOperation = "lighter";
  ctx.globalAlpha = clamp01(alpha);
  ctx.translate(x, y);
  if (flipX) ctx.scale(-1, 1);
  if (rot !== 0) ctx.rotate(rot);
  ctx.drawImage(drawable, -dw / 2, -dh / 2, dw, dh);
  ctx.restore();
}

function drawSpriteGrounded(ctx, drawable, x, groundY, dw, dh, flipX, sx = 1, sy = 1, alpha = 1) {
  if (!drawable || alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp01(alpha);
  ctx.translate(x, groundY);
  if (flipX) ctx.scale(-1, 1);
  ctx.scale(sx, sy);
  ctx.drawImage(drawable, -dw / 2, -dh, dw, dh);
  ctx.restore();
}

function drawEnergyBolt(ctx, x1, y1, x2, y2, pal, width, alpha) {
  if (alpha <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = clamp01(alpha * 0.85);
  ctx.lineCap = "round";
  ctx.strokeStyle = pal.primary;
  ctx.lineWidth = width * 2.1;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.strokeStyle = pal.secondary;
  ctx.lineWidth = width * 1.15;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.strokeStyle = pal.core;
  ctx.lineWidth = width * 0.45;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

function spriteAspect(drawable, fallback = 1) {
  if (!drawable) return fallback;
  const sw = drawable.naturalWidth || drawable.width || 1;
  const sh = drawable.naturalHeight || drawable.height || 1;
  return sw / Math.max(1, sh);
}

function drawMultiPhaseSkillVfx(ctx, fx) {
  const p = clamp01(fx.t / fx.dur);
  const fade = p < 0.76 ? 1 : clamp01((1 - p) / 0.24);
  const { originX, targetX, groundY, dir, pal, scale, paletteKey } = fx;
  const span = targetX - originX;
  const flipX = dir === 1;

  const mainDrw = getVfxDrawable(fx.fxKind, paletteKey);
  const partDrw = (key) => getVfxDrawable(key, paletteKey) || mainDrw;

  switch (fx.fxKind) {
    // 1. Bowling Spin Dash + Vortex Trail
    case "bowling": {
      const drw = mainDrw;
      const asp = spriteAspect(drw, 1.1);
      const goU = easeInOutCubic(clamp01(p / 0.45));
      const retU = p > 0.45 ? easeOutCubic((p - 0.45) / 0.55) : 0;
      const vx = p < 0.45 ? originX + span * 0.88 * goU : lerp(originX + span * 0.88, originX, retU);

      // Rolling water-spark trail behind dash
      if (p < 0.62) {
        drawEnergyBolt(ctx, originX, groundY - 26 * scale, vx, groundY - 26 * scale, pal, 8 * scale, fade * 0.48);
      }
      if (drw) {
        const dh = (p < 0.45 ? 118 + goU * 52 : 170 - retU * 60) * scale;
        drawSpriteGrounded(ctx, drw, vx, groundY + 12 * scale, dh * asp, dh, flipX, 0.95 + Math.sin(p * 30) * 0.08, 1, fade * 0.92);
      }
      if (p > 0.34) {
        const ip = clamp01((p - 0.34) / 0.56);
        drawGlowSpot(ctx, targetX, groundY - 30 * scale, 78 * scale, pal, (1 - ip) * 0.7);
        drawShockRing(ctx, targetX, groundY, (22 + ip * 96) * scale, (8 + ip * 28) * scale, pal.primary, (1 - ip) * 0.9, 4.5);
        drawShards(ctx, fx, targetX, groundY, ip);
      }
      break;
    }

    // 2. Zigzag 3-Hop Lightning Dash
    case "zigzag": {
      const p1 = { x: originX + span * 0.42, y: groundY - 72 * scale };
      const p2 = { x: originX + span * 0.72, y: groundY - 24 * scale };
      const p3 = { x: targetX, y: groundY - 30 * scale };
      const startPt = { x: originX, y: groundY - 30 * scale };

      if (p > 0.04 && p < 0.78) {
        const s1 = clamp01(p / 0.22);
        drawEnergyBolt(ctx, startPt.x, startPt.y, lerp(startPt.x, p1.x, s1), lerp(startPt.y, p1.y, s1), pal, 7 * scale, fade);
      }
      if (p > 0.2 && p < 0.8) {
        const s2 = clamp01((p - 0.2) / 0.22);
        drawEnergyBolt(ctx, p1.x, p1.y, lerp(p1.x, p2.x, s2), lerp(p1.y, p2.y, s2), pal, 8 * scale, fade);
      }
      if (p > 0.4 && p < 0.85) {
        const s3 = clamp01((p - 0.4) / 0.22);
        drawEnergyBolt(ctx, p2.x, p2.y, lerp(p2.x, p3.x, s3), lerp(p2.y, p3.y, s3), pal, 9 * scale, fade);
      }
      if (p > 0.18 && mainDrw) {
        const asp = spriteAspect(mainDrw, 1.1);
        const dh = 152 * scale;
        const dw = Math.max(dh * asp, Math.abs(span) * 0.86);
        const rev = clamp01((p - 0.18) / 0.42);
        drawSpriteGrounded(ctx, mainDrw, originX + span * 0.56, groundY + 14 * scale, dw, dh, flipX, 0.86 + rev * 0.2, 1, fade * clamp01(rev * 1.4));
      }
      // Corner spark bursts
      [
        [0.18, p1],
        [0.36, p2],
        [0.56, p3],
      ].forEach(([at, pt]) => {
        if (p > at) {
          const lp = clamp01((p - at) / 0.42);
          drawGlowSpot(ctx, pt.x, pt.y, 46 * scale, pal, (1 - lp) * 0.75);
          if (pt === p3) {
            drawShockRing(ctx, targetX, groundY, (22 + lp * 100) * scale, (8 + lp * 30) * scale, pal.secondary, (1 - lp) * 0.9, 4.5);
            drawShards(ctx, fx, targetX, groundY, lp);
          }
        }
      });
      break;
    }

    // 3. Hydro/Frost Cannon Beam (Charge -> Full-Span Blast -> Collapse)
    case "beam": {
      const muzzleX = originX + dir * 24 * scale;
      const beamY = groundY - 36 * scale;
      if (p < 0.22) {
        const cp = clamp01(p / 0.16);
        drawGlowSpot(ctx, muzzleX, beamY, (20 + cp * 40) * scale, pal, 0.9);
        drawShockRing(ctx, muzzleX, beamY, (32 - cp * 18) * scale, (44 - cp * 24) * scale, pal.accent, cp * 0.85, 3);
      }
      if (p >= 0.08 && mainDrw) {
        const fullSpan = Math.abs(targetX - muzzleX) + 64 * scale;
        const extend = easeOutCubic(clamp01((p - 0.08) / 0.16));
        const dw = Math.max(70, fullSpan * extend);
        const thickness = p > 0.72 ? clamp01((1 - p) / 0.28) : 1;
        const dh = 108 * scale * thickness * (1 + Math.sin(p * 34) * 0.06);

        drawGlowSpot(ctx, muzzleX, beamY, 48 * scale, pal, fade * 0.8);
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.translate(muzzleX, beamY);
        if (flipX) ctx.scale(-1, 1);
        ctx.drawImage(mainDrw, -dw, -dh / 2, dw, dh);
        ctx.restore();

        if (extend > 0.75) {
          const ip = clamp01((p - 0.2) / 0.8);
          drawGlowSpot(ctx, targetX, beamY, 76 * scale, pal, fade * 0.7);
          drawShockRing(ctx, targetX, groundY, (24 + ip * 86) * scale, (8 + ip * 26) * scale, pal.secondary, fade * 0.88, 4);
          drawShards(ctx, fx, targetX, groundY, ip);
        }
      }
      break;
    }

    // 4. Staggered Crimson Crystal Surge (5 Sequential Ruby Spikes -> Finale Cluster)
    case "icespike": {
      const spk = partDrw("part_spike_ruby");
      const asp = spriteAspect(spk, 0.54);
      const count = 5;
      for (let i = 0; i < count; i++) {
        const startAt = 0.06 + i * 0.095;
        if (p < startAt) continue;
        const lp = clamp01((p - startAt) / 0.22);
        const pop = easeOutBack(lp);
        const frac = 0.28 + (i / (count - 1)) * 0.74;
        const sxPos = originX + span * frac;
        const dh = (92 + i * 16) * scale;
        const lf = p < 0.72 ? 1 : clamp01((1 - p) / 0.28);
        drawGlowSpot(ctx, sxPos, groundY - 12 * scale, (28 + i * 5) * scale, pal, lf * 0.45);
        drawSpriteGrounded(ctx, spk, sxPos, groundY + 8 * scale, dh * asp, dh, flipX, 0.92, Math.max(0.15, pop), lf * 0.95);
        drawShockRing(ctx, sxPos, groundY, (12 + lp * 40) * scale, (4 + lp * 12) * scale, pal.secondary, (1 - clamp01((p - startAt) / 0.45)) * 0.75, 3);
      }
      if (p > 0.46 && mainDrw) {
        const cp = clamp01((p - 0.46) / 0.22);
        const dh = 152 * scale;
        drawSpriteGrounded(ctx, mainDrw, targetX, groundY + 10 * scale, dh * spriteAspect(mainDrw, 1), dh, flipX, 1, Math.max(0.2, easeOutBack(cp)), fade * 0.85);
        drawShards(ctx, fx, targetX, groundY, clamp01((p - 0.46) / 0.54));
      }
      break;
    }

    // 5. Colossal Falling Iceberg + Frost Quake
    case "iceberg": {
      const ringAlpha = p < 0.45 ? clamp01(p / 0.14) * 0.82 : fade * 0.6;
      drawShockRing(ctx, targetX, groundY, 64 * scale, 20 * scale, pal.secondary, ringAlpha, 3);
      if (mainDrw) {
        const asp = spriteAspect(mainDrw, 0.85);
        const drop = clamp01((p - 0.08) / 0.28);
        const dropEase = drop * drop;
        const startX = targetX - dir * 56 * scale;
        const cx = lerp(startX, targetX, dropEase);
        const cy = lerp(groundY - 220 * scale, groundY + 8 * scale, dropEase);
        let sx = 1;
        let sy = 1;
        if (drop >= 0.98) {
          const bounce = Math.sin(clamp01((p - 0.36) / 0.26) * Math.PI);
          sx = 1 + bounce * 0.16;
          sy = 1 - bounce * 0.12;
        }
        const dh = 186 * scale;
        drawSpriteGrounded(ctx, mainDrw, cx, cy, dh * asp, dh, flipX, sx, sy, fade * clamp01(p / 0.1));
      }
      if (p > 0.34) {
        const ip = clamp01((p - 0.34) / 0.66);
        drawGlowSpot(ctx, targetX, groundY - 28 * scale, 102 * scale, pal, (1 - ip) * 0.78);
        drawShockRing(ctx, targetX, groundY, (28 + ip * 118) * scale, (10 + ip * 36) * scale, pal.primary, (1 - ip) * 0.94, 5.5);
        drawShockRing(ctx, targetX, groundY, (18 + ip * 82) * scale, (6 + ip * 24) * scale, pal.core, (1 - ip) * 0.9, 3);
        drawShards(ctx, fx, targetX, groundY, ip);
      }
      break;
    }

    // 6. 3-Beat Sequential Sky Lightning Bolts
    case "lightning": {
      const bolt = partDrw("part_bolt");
      const asp = spriteAspect(bolt, 0.44);
      const strikes = [
        { at: 0.1, x: targetX - dir * 68 * scale, h: 196 * scale },
        { at: 0.32, x: targetX + dir * 62 * scale, h: 204 * scale },
        { at: 0.54, x: targetX, h: 236 * scale },
      ];
      for (const st of strikes) {
        // Early telegraph target ring
        if (p < st.at) {
          const tp = clamp01(p / st.at);
          drawShockRing(ctx, st.x, groundY, (32 - tp * 14) * scale, (11 - tp * 4) * scale, pal.secondary, tp * 0.75, 2.5);
          continue;
        }
        const lp = clamp01((p - st.at) / 0.44);
        const strikeAlpha = clamp01(1 - (lp - 0.25) / 0.75);
        const dropPop = easeOutCubic(clamp01(lp / 0.18));
        drawGlowSpot(ctx, st.x, groundY - 14 * scale, 72 * scale, pal, strikeAlpha * 0.72);
        drawSpriteGrounded(ctx, bolt, st.x, groundY + 6 * scale, st.h * asp, st.h * dropPop, flipX, 1, 1, strikeAlpha);
        drawShockRing(ctx, st.x, groundY, (18 + lp * 76) * scale, (6 + lp * 22) * scale, pal.primary, (1 - lp) * 0.92, 4);
        drawShockRing(ctx, st.x, groundY, (10 + lp * 48) * scale, (4 + lp * 14) * scale, pal.core, (1 - lp) * 0.85, 2.5);
      }
      if (p > 0.54) {
        drawShards(ctx, fx, targetX, groundY, clamp01((p - 0.54) / 0.46));
      }
      break;
    }

    // 7. 4-Slash Diagonal Claw Fury + Afterimages
    case "claw": {
      const arc = partDrw("part_claw_arc");
      const asp = spriteAspect(arc, 0.91);
      const slashes = [
        { at: 0.1, ox: -22, oy: -64, ang: -0.35, flip: false, sz: 124 },
        { at: 0.22, ox: 18, oy: -48, ang: 0.3, flip: true, sz: 132 },
        { at: 0.35, ox: -10, oy: -58, ang: -0.1, flip: false, sz: 142 },
        { at: 0.48, ox: 8, oy: -50, ang: 0.18, flip: true, sz: 158 },
      ];
      for (const sl of slashes) {
        if (p < sl.at) continue;
        const lp = clamp01((p - sl.at) / 0.38);
        const pop = easeOutBack(clamp01(lp / 0.3));
        const a = clamp01(1 - Math.max(0, lp - 0.35) / 0.65);
        const sxPos = targetX + sl.ox * dir * scale;
        const syPos = groundY + sl.oy * scale;
        const dh = sl.sz * scale * pop;
        drawGlowSpot(ctx, sxPos, syPos, 46 * scale, pal, a * 0.55);
        drawSpriteCentered(ctx, arc, sxPos, syPos, dh * asp, dh, flipX !== sl.flip, sl.ang * dir, a, false);
      }
      if (p > 0.44) {
        const ip = clamp01((p - 0.44) / 0.56);
        drawShockRing(ctx, targetX, groundY, (22 + ip * 94) * scale, (8 + ip * 28) * scale, pal.primary, (1 - ip) * 0.88, 4.5);
        drawShards(ctx, fx, targetX, groundY, ip);
      }
      break;
    }

    // 8. Sonic Emerald Mach Pierce + Full-Field Speedlines
    case "dash": {
      if (p > 0.08 && p < 0.78) {
        const dashU = easeOutCubic(clamp01((p - 0.08) / 0.38));
        const headX = lerp(originX, targetX + dir * 24 * scale, dashU);
        drawEnergyBolt(ctx, originX, groundY - 40 * scale, headX, groundY - 40 * scale, pal, 10 * scale, fade * 0.65);
        drawEnergyBolt(ctx, originX, groundY - 22 * scale, headX - dir * 18, groundY - 22 * scale, pal, 5 * scale, fade * 0.55);
      }
      if (p > 0.14 && mainDrw) {
        const asp = spriteAspect(mainDrw, 1.0);
        const ext = easeOutCubic(clamp01((p - 0.14) / 0.28));
        const dh = 152 * scale;
        const dw = Math.max(dh * asp, Math.abs(span) * 0.88 * ext);
        drawSpriteGrounded(ctx, mainDrw, originX + span * 0.54, groundY + 12 * scale, dw, dh, flipX, 1, 1, fade);
      }
      if (p > 0.38) {
        const ip = clamp01((p - 0.38) / 0.62);
        drawGlowSpot(ctx, targetX, groundY - 34 * scale, 82 * scale, pal, (1 - ip) * 0.72);
        drawShockRing(ctx, targetX, groundY, (24 + ip * 104) * scale, (8 + ip * 30) * scale, pal.primary, (1 - ip) * 0.9, 4.5);
        drawShards(ctx, fx, targetX, groundY, ip);
      }
      break;
    }

    // 9. 5-Fishbone Fanning Homing Barrage
    case "fan": {
      const fish = partDrw("part_fishbone");
      const asp = spriteAspect(fish, 3.4);
      const count = 5;
      for (let i = 0; i < count; i++) {
        const offset = i - 2; // -2..+2
        const startAt = 0.04 + Math.abs(offset) * 0.04;
        if (p < startAt) continue;
        const flyP = clamp01((p - startAt) / 0.42);
        const hitFade = p < startAt + 0.42 ? 1 : clamp01(1 - (p - (startAt + 0.42)) / 0.22);
        const startX = originX + dir * 24 * scale;
        const startY = groundY - 46 * scale;
        const endX = targetX + offset * 14 * scale;
        const endY = groundY - (26 + offset * 10) * scale;
        const cx = lerp(startX, endX, easeOutCubic(flyP));
        const fanArc = Math.sin(flyP * Math.PI) * offset * 34 * scale;
        const cy = lerp(startY, endY, flyP) + fanArc;
        const tilt = Math.cos(flyP * Math.PI) * offset * 0.24 * dir;
        const dh = 42 * scale;
        drawSpriteCentered(ctx, fish, cx, cy, dh * asp, dh, flipX, tilt, hitFade * fade);
      }
      if (p > 0.3) {
        const ip = clamp01((p - 0.3) / 0.7);
        drawGlowSpot(ctx, targetX, groundY - 30 * scale, 76 * scale, pal, (1 - ip) * 0.7);
        drawShockRing(ctx, targetX, groundY, (20 + ip * 88) * scale, (7 + ip * 26) * scale, pal.secondary, (1 - ip) * 0.88, 4);
        drawShards(ctx, fx, targetX, groundY, ip);
      }
      break;
    }

    // 10. 3-Spinning Shurikens Thrown -> Orbiting Vortex Snap at Target
    case "shuriken": {
      const sh = partDrw("part_shuriken");
      const asp = spriteAspect(sh, 1.09);
      const num = 3;
      const centerY = groundY - 52 * scale;

      // Halo vortex ring blooms around target as shurikens arrive
      if (p > 0.28 && mainDrw) {
        const vp = clamp01((p - 0.28) / 0.32);
        const vScale = easeOutBack(vp) * (p > 0.7 ? clamp01((1 - p) / 0.3) : 1);
        const dh = 158 * scale * Math.max(0.1, vScale);
        drawSpriteCentered(ctx, mainDrw, targetX, centerY, dh * spriteAspect(mainDrw, 0.98), dh, flipX, dir * p * 9, fade * 0.78, false);
      }

      for (let i = 0; i < num; i++) {
        const launchAt = i * 0.08;
        if (p < launchAt) continue;
        const fly = easeOutCubic(clamp01((p - launchAt) / 0.28));
        const orbAngle = (i * (Math.PI * 2)) / num + p * 11 * dir;
        const orbR = p < 0.56 ? 44 * scale : lerp(44, 6, clamp01((p - 0.56) / 0.24)) * scale;
        const ox = targetX + Math.cos(orbAngle) * orbR;
        const oy = centerY + Math.sin(orbAngle) * orbR * 0.62;
        const cx = lerp(originX + dir * 16 * scale, ox, fly);
        const cy = lerp(groundY - 46 * scale, oy, fly) - Math.sin(fly * Math.PI) * 32 * scale;
        const dh = 54 * scale;
        drawSpriteCentered(ctx, sh, cx, cy, dh * asp, dh, flipX, dir * p * 22 + i, fade, false);
      }
      if (p > 0.44) {
        const ip = clamp01((p - 0.44) / 0.56);
        drawGlowSpot(ctx, targetX, centerY, 72 * scale, pal, (1 - ip) * 0.7);
        drawShockRing(ctx, targetX, groundY, (22 + ip * 92) * scale, (8 + ip * 26) * scale, pal.primary, (1 - ip) * 0.9, 4);
        drawShards(ctx, fx, targetX, groundY, ip);
      }
      break;
    }

    // 11. Twinkling Ground Rune Seal -> Rising Nebula Pillar
    case "rune": {
      const circle = partDrw("part_rune_circle");
      const pillar = partDrw("part_rune_pillar");
      const ringPop = easeOutBack(clamp01(p / 0.2));
      const cDh = 82 * scale * Math.max(0.2, ringPop);
      const cDw = cDh * spriteAspect(circle, 2.16);
      // Horizontal perspective seal under target
      drawGlowSpot(ctx, targetX, groundY - 10 * scale, 88 * scale, pal, fade * 0.55);
      drawSpriteCentered(ctx, circle, targetX, groundY - 2 * scale, cDw, cDh, flipX, 0, fade * 0.96);

      if (p > 0.22) {
        const pp = easeOutCubic(clamp01((p - 0.22) / 0.22));
        const pDh = 186 * scale;
        const pDw = pDh * spriteAspect(pillar, 0.92);
        const breathe = 1 + Math.sin(p * 18) * 0.06;
        drawSpriteGrounded(ctx, pillar, targetX, groundY + 4 * scale, pDw * breathe, pDh, flipX, 1, Math.max(0.1, pp), fade * 0.95);
        const ip = clamp01((p - 0.26) / 0.74);
        drawShockRing(ctx, targetX, groundY, (26 + ip * 96) * scale, (8 + ip * 26) * scale, pal.primary, (1 - ip) * 0.88, 4);
        drawShards(ctx, fx, targetX, groundY, ip);
      }
      break;
    }

    // 12. Two-Pass Shadow Cross Slash -> Crimson-Gold Emblem Detonation
    case "phantom": {
      const arc = partDrw("part_claw_arc");
      const asp = spriteAspect(arc, 0.91);
      const cy = groundY - 56 * scale;
      // Pass 1: diagonal slash
      if (p > 0.08 && p < 0.72) {
        const s1 = clamp01((p - 0.08) / 0.2);
        const a1 = p < 0.45 ? s1 : clamp01(1 - (p - 0.45) / 0.27);
        drawSpriteCentered(ctx, arc, targetX, cy, 178 * scale * asp * s1, 178 * scale * s1, flipX, -0.58 * dir, a1, false);
      }
      // Pass 2: cross diagonal slash
      if (p > 0.34 && p < 0.85) {
        const s2 = clamp01((p - 0.34) / 0.18);
        const a2 = p < 0.6 ? s2 : clamp01(1 - (p - 0.6) / 0.25);
        drawSpriteCentered(ctx, arc, targetX, cy, 186 * scale * asp * s2, 186 * scale * s2, !flipX, 0.58 * dir, a2, false);
      }
      // Climax: Full X Phantom Crest rupturing outward
      if (p > 0.46 && mainDrw) {
        const xp = easeOutBack(clamp01((p - 0.46) / 0.18));
        const dh = 188 * scale * xp;
        const mFade = p < 0.78 ? 1 : clamp01((1 - p) / 0.22);
        drawGlowSpot(ctx, targetX, cy, 98 * scale, pal, mFade * 0.82);
        drawSpriteCentered(ctx, mainDrw, targetX, cy, dh * spriteAspect(mainDrw, 1), dh, flipX, 0, mFade);
        const ip = clamp01((p - 0.52) / 0.48);
        drawShockRing(ctx, targetX, groundY, (28 + ip * 114) * scale, (9 + ip * 32) * scale, pal.primary, (1 - ip) * 0.92, 5);
        drawShards(ctx, fx, targetX, groundY, ip);
      }
      break;
    }

    // 13. High-Jump Molten Quake Slam
    case "quake": {
      const slamX = originX + span * 0.55;
      // Airborne telegraph ring before landing
      if (p < 0.38) {
        const u = clamp01(p / 0.38);
        drawShockRing(ctx, slamX, groundY, (42 - u * 14) * scale, (14 - u * 4) * scale, pal.secondary, u * 0.68, 2.5);
      }
      if (p >= 0.34 && mainDrw) {
        const ip = clamp01((p - 0.34) / 0.66);
        const pop = easeOutBack(clamp01((p - 0.34) / 0.18));
        const dh = 178 * scale;
        drawGlowSpot(ctx, targetX, groundY - 26 * scale, 108 * scale, pal, (1 - ip) * 0.78);
        drawSpriteGrounded(ctx, mainDrw, targetX, groundY + 12 * scale, dh * spriteAspect(mainDrw, 1.05), dh, flipX, 1.06, Math.max(0.15, pop), fade);
        drawShockRing(ctx, targetX, groundY, (32 + ip * 136) * scale, (10 + ip * 38) * scale, pal.primary, (1 - ip) * 0.94, 6);
        drawShockRing(ctx, slamX, groundY, (24 + ip * 112) * scale, (8 + ip * 30) * scale, pal.secondary, (1 - ip) * 0.82, 4);
        drawShards(ctx, fx, targetX, groundY, ip);
      }
      break;
    }

    // 14. 3-Wave Glacial Ridge Frostspikes
    case "frostspike": {
      const spk = partDrw("part_spike_cyan");
      const asp = spriteAspect(spk, 0.45);
      const count = 3;
      for (let i = 0; i < count; i++) {
        const startAt = 0.08 + i * 0.16;
        if (p < startAt) continue;
        const lp = clamp01((p - startAt) / 0.22);
        const pop = easeOutBack(lp);
        const xPos = originX + span * (0.42 + i * 0.29);
        const dh = (128 + i * 24) * scale;
        const lf = p < 0.74 ? 1 : clamp01((1 - p) / 0.26);
        drawGlowSpot(ctx, xPos, groundY - 18 * scale, (44 + i * 10) * scale, pal, lf * 0.56);
        drawSpriteGrounded(ctx, spk, xPos, groundY + 10 * scale, dh * asp, dh, flipX, 1, Math.max(0.15, pop), lf);
        drawShockRing(ctx, xPos, groundY, (18 + lp * 58) * scale, (6 + lp * 16) * scale, pal.secondary, (1 - clamp01((p - startAt) / 0.45)) * 0.82, 3.5);
      }
      if (p > 0.5) {
        drawShards(ctx, fx, targetX, groundY, clamp01((p - 0.5) / 0.5));
      }
      break;
    }

    // 15. 3-Meteor Diagonal Orbital Bombardment
    case "boulder": {
      const met = partDrw("part_meteor");
      const asp = spriteAspect(met, 0.99);
      const meteors = [
        { startAt: 0.06, landAt: 0.26, offX: 54 * dir, sz: 128 },
        { startAt: 0.22, landAt: 0.45, offX: -38 * dir, sz: 146 },
        { startAt: 0.38, landAt: 0.64, offX: 0, sz: 184 },
      ];
      for (const m of meteors) {
        const impX = targetX + m.offX * scale;
        if (p < m.startAt) continue;
        // Target reticle before impact
        if (p < m.landAt) {
          const fly = clamp01((p - m.startAt) / (m.landAt - m.startAt));
          const easeFly = fly * fly;
          drawShockRing(ctx, impX, groundY, (42 - fly * 18) * scale, (14 - fly * 5) * scale, pal.secondary, 0.72, 2.5);
          const sxPos = impX - dir * 130 * scale;
          const syPos = groundY - 220 * scale;
          const cx = lerp(sxPos, impX, easeFly);
          const cy = lerp(syPos, groundY + 10 * scale, easeFly);
          const dh = m.sz * scale;
          drawSpriteGrounded(ctx, met, cx, cy, dh * asp, dh, flipX, 1, 1, clamp01(fly * 4));
        } else {
          const ip = clamp01((p - m.landAt) / 0.42);
          const holdFade = 1 - ip;
          drawGlowSpot(ctx, impX, groundY - 22 * scale, m.sz * 0.55 * scale, pal, holdFade * 0.78);
          drawShockRing(ctx, impX, groundY, (22 + ip * m.sz * 0.65) * scale, (8 + ip * m.sz * 0.2) * scale, pal.primary, holdFade * 0.92, 4.5);
          drawShockRing(ctx, impX, groundY, (12 + ip * m.sz * 0.42) * scale, (5 + ip * m.sz * 0.12) * scale, pal.core, holdFade * 0.85, 2.5);
        }
      }
      if (p > 0.62) {
        drawShards(ctx, fx, targetX, groundY, clamp01((p - 0.62) / 0.38));
      }
      break;
    }

    // 16. Advancing Hexagonal Fortress Barriers
    case "wall": {
      const hex = partDrw("part_hex_wall");
      const asp = spriteAspect(hex, 0.62);
      const count = 3;
      for (let i = 0; i < count; i++) {
        const startAt = i * 0.12;
        if (p < startAt) continue;
        const march = easeOutCubic(clamp01((p - startAt) / 0.46));
        const endX = targetX - dir * (count - 1 - i) * 32 * scale;
        const wx = lerp(originX + dir * 24 * scale, endX, march);
        const dh = (146 + i * 16) * scale;
        const alpha = fade * (0.45 + i * 0.25) * clamp01((p - startAt) / 0.12);
        drawGlowSpot(ctx, wx, groundY - dh * 0.45, 58 * scale, pal, alpha * 0.45);
        drawSpriteGrounded(ctx, hex, wx, groundY + 12 * scale, dh * asp, dh, flipX, 1, easeOutBack(clamp01((p - startAt) / 0.18)), alpha);
      }
      if (p > 0.4) {
        const ip = clamp01((p - 0.4) / 0.6);
        drawShockRing(ctx, targetX, groundY, (26 + ip * 102) * scale, (9 + ip * 30) * scale, pal.primary, (1 - ip) * 0.88, 4.5);
        drawShards(ctx, fx, targetX, groundY, ip);
      }
      break;
    }

    // 17. Escalating Traveling Cryo-Tornado
    case "tornado": {
      if (mainDrw) {
        const asp = spriteAspect(mainDrw, 1.0);
        const travel = easeOutCubic(clamp01(p / 0.62));
        const cx = lerp(originX + dir * 30 * scale, targetX, travel);
        const sway = Math.sin(p * 28) * 9 * scale;
        const grow = 0.62 + 0.56 * Math.min(1, p / 0.52);
        const dh = 186 * scale * grow;
        drawGlowSpot(ctx, cx, groundY - dh * 0.4, 72 * scale * grow, pal, fade * 0.5);
        drawSpriteGrounded(ctx, mainDrw, cx + sway, groundY + 10 * scale, dh * asp, dh, flipX, 1 + Math.sin(p * 32) * 0.06, 1, fade);
        drawShockRing(ctx, cx, groundY, 44 * scale * grow, 13 * scale * grow, pal.secondary, fade * 0.68, 3);
      }
      if (p > 0.44) {
        const ip = clamp01((p - 0.44) / 0.56);
        drawShockRing(ctx, targetX, groundY, (24 + ip * 96) * scale, (8 + ip * 28) * scale, pal.primary, (1 - ip) * 0.9, 4.5);
        drawShards(ctx, fx, targetX, groundY, ip);
      }
      break;
    }

    // 18. Empress Grand 3-Phase Aurora Finale
    case "aurora": {
      const curtain = partDrw("part_aurora_curtain");
      const star = partDrw("part_aurora_star");
      // Phase 1: Ground prismatic beacon (0 -> 0.72)
      const beaconFade = p < 0.72 ? clamp01(p / 0.14) : fade;
      drawGlowSpot(ctx, targetX, groundY - 12 * scale, 82 * scale, pal, beaconFade * 0.55);
      drawShockRing(ctx, targetX, groundY, 68 * scale, 20 * scale, pal.secondary, beaconFade * 0.78, 3);

      // Phase 2: Sky Aurora Curtain unfurling overhead (0.14 -> 0.95)
      if (p > 0.12) {
        const cp = clamp01((p - 0.12) / 0.24);
        const cFade = clamp01(cp) * fade;
        const dh = 136 * scale;
        const dw = dh * spriteAspect(curtain, 1.38);
        const wave = 1 + Math.sin(p * 10) * 0.06;
        drawSpriteCentered(ctx, curtain, targetX, groundY - 126 * scale, dw * wave, dh * easeOutCubic(cp), flipX, Math.sin(p * 6) * 0.04, cFade * 0.95, false);
      }

      // Phase 3: Starlight Core Meteor Drop + Prismatic Shockwaves (0.34 -> 1.0)
      if (p > 0.32) {
        const drop = clamp01((p - 0.32) / 0.36);
        const dropEase = drop * drop;
        const sxPos = targetX - dir * 32 * scale;
        const syPos = groundY - 196 * scale;
        const starX = lerp(sxPos, targetX, dropEase);
        const starY = lerp(syPos, groundY - 38 * scale, dropEase);
        const dh = 132 * scale * (drop >= 0.98 ? 1.12 + Math.sin(clamp01((p - 0.68) / 0.16) * Math.PI) * 0.18 : 1);
        drawGlowSpot(ctx, starX, starY, 64 * scale, pal, fade * 0.8);
        drawSpriteCentered(ctx, star, starX, starY, dh * spriteAspect(star, 1), dh, flipX, p * 4 * dir, fade, false);

        if (drop >= 0.94) {
          const ip = clamp01((p - 0.66) / 0.34);
          drawGlowSpot(ctx, targetX, groundY - 30 * scale, 128 * scale, pal, (1 - ip) * 0.92);
          drawShockRing(ctx, targetX, groundY, (32 + ip * 145) * scale, (11 + ip * 44) * scale, pal.primary, (1 - ip) * 0.96, 6);
          drawShockRing(ctx, targetX, groundY, (20 + ip * 105) * scale, (7 + ip * 32) * scale, pal.secondary, (1 - ip) * 0.9, 4);
          drawShockRing(ctx, targetX, groundY, (12 + ip * 66) * scale, (4 + ip * 18) * scale, pal.core, (1 - ip) * 0.9, 2.5);
          drawShards(ctx, fx, targetX, groundY, ip);
        }
      }
      break;
    }

    default: {
      if (mainDrw) {
        const dh = 164 * scale;
        drawSpriteGrounded(ctx, mainDrw, targetX, groundY + 10 * scale, dh * spriteAspect(mainDrw, 1), dh, flipX, 1, 1, fade);
      }
      drawShockRing(ctx, targetX, groundY, (24 + p * 92) * scale, (8 + p * 26) * scale, pal.primary, fade * 0.9, 4.5);
      drawShards(ctx, fx, targetX, groundY, p);
      break;
    }
  }
}

export function updateAndDrawSkillVfx(ctx, list, dt) {
  for (let i = list.length - 1; i >= 0; i--) {
    const fx = list[i];
    fx.t += dt;
    const p = clamp01(fx.t / fx.dur);

    if (fx.onSubHit && fx.subHits) {
      for (const sh of fx.subHits) {
        if (!sh.fired && p >= sh.at) {
          sh.fired = true;
          fx.onSubHit(sh.power);
        }
      }
    }

    drawMultiPhaseSkillVfx(ctx, fx);
    if (fx.t >= fx.dur) {
      list.splice(i, 1);
    }
  }
}
