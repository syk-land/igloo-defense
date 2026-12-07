// Igloo Defense: Polar Invasion — Game Data & Balance (24 Units, 18 Stages, Multi-Boss)

export const WORLD = {
  WIDTH: 1000,
  HEIGHT: 500,
  GROUND_Y: 392,
  IGLOO_X: 118,
  IGLOO_HIT_X: 168,
  SPAWN_ALLY_X: 175,
  SPAWN_ENEMY_X: 955,
};

// Ally unlock order: 기본 > 중거리(창병) > 방패 > 원거리 > 기사(만능물리) > 황제
export const PENGUIN_ORDER = [
  "basic",
  "spear",
  "shield",
  "snowball",
  "armor",
  "emperor",
];

export const PENGUIN_TYPES = {
  basic: {
    id: "basic",
    name: "기본 펭귄",
    role: "근접",
    unlockLv: 0,
    hp: 75,
    atk: 12,
    def: 1,
    range: 42,
    atkCd: 0.98,
    speed: 88,
    size: 62,
    sprite: "./assets/penguin_basic.webp",
    desc: "빠르게 합류하는 귀여운 기본 박치기 펭귄",
  },
  spear: {
    id: "spear",
    name: "창병 펭귄",
    role: "중거리 창병",
    unlockLv: 1,
    hp: 95,
    atk: 17,
    def: 2,
    range: 118,
    atkCd: 1.15,
    speed: 80,
    size: 70,
    thrustRange: 128,
    pierce: 2,
    slowRatio: 0.22,
    slowDur: 1.2,
    sprite: "./assets/penguin_spear.webp",
    desc: "전열 뒤에서 얼음창으로 최대 2마리를 관통 찌르기 + 둔화",
  },
  shield: {
    id: "shield",
    name: "방패 펭귄",
    role: "방패 탱커",
    unlockLv: 2,
    hp: 225,
    atk: 11,
    def: 7,
    range: 44,
    atkCd: 1.25,
    speed: 68,
    size: 70,
    kbResist: 0.85,
    knockback: 14,
    sprite: "./assets/penguin_shield.webp",
    desc: "얼음 방패로 전선을 버티고 적을 밀쳐내는 튼튼한 탱커",
  },
  snowball: {
    id: "snowball",
    name: "눈덩이 펭귄",
    role: "원거리",
    unlockLv: 3,
    hp: 78,
    atk: 26,
    def: 1,
    range: 265,
    atkCd: 1.12,
    speed: 76,
    size: 68,
    projectile: "snowball",
    splashRange: 46,
    slowRatio: 0.2,
    slowDur: 1.0,
    sprite: "./assets/penguin_snowball.webp",
    desc: "후방 원거리에서 눈덩이를 포물선 투척해 범위 피해+둔화",
  },
  armor: {
    id: "armor",
    name: "기사 펭귄",
    role: "만능 물리",
    unlockLv: 4,
    hp: 250,
    atk: 34,
    def: 8,
    range: 60,
    atkCd: 1.12,
    speed: 78,
    size: 74,
    splashRange: 72,
    splashMax: 3,
    knockback: 16,
    kbResist: 0.55,
    sprite: "./assets/penguin_armor.webp",
    desc: "공방·기동·범위 강타를 모두 갖춘 만능 물리 정예 기사",
  },
  emperor: {
    id: "emperor",
    name: "황제 펭귄",
    role: "버퍼",
    unlockLv: 5,
    hp: 280,
    atk: 28,
    def: 7,
    range: 135,
    atkCd: 1.15,
    speed: 72,
    size: 80,
    auraRange: 205,
    auraAtkSpd: 0.25,
    auraDef: 4,
    sprite: "./assets/penguin_emperor.webp",
    desc: "주변 아군 공속 +25%, 방어력 +4 황제 오라 지휘관",
  },
};

// Base spawn weight table by unlock level (Lv.0 ~ Lv.5)
export const BASE_WEIGHTS_BY_UNLOCK = [
  { basic: 100 },
  { basic: 55, spear: 45 },
  { basic: 34, spear: 34, shield: 32 },
  { basic: 20, spear: 24, shield: 26, snowball: 30 },
  { basic: 12, spear: 18, shield: 22, snowball: 24, armor: 24 },
  { basic: 10, spear: 16, shield: 20, snowball: 22, armor: 22, emperor: 10 },
];

export const TRIBE_META = {
  seal: { label: "물개", color: "#339af0", badge: "🦭" },
  cat: { label: "고양이", color: "#f06595", badge: "🐱" },
  bear: { label: "북극곰", color: "#20c997", badge: "🐻‍❄️" },
};

// 18 Enemy Types: 6 Seals (Balanced), 6 Cats (Fast/High ASPD/Low HP), 6 Polar Bears (Slow/High ATK/High HP)
export const ENEMY_TYPES = {
  // === SEAL TRIBE (6) ===
  basic: {
    id: "basic",
    tribe: "seal",
    name: "기본 물개",
    hp: 65,
    atk: 10,
    def: 0,
    range: 42,
    atkCd: 1.2,
    speed: 55,
    size: 64,
    fish: 5,
    sprite: "./assets/seal_basic.webp",
  },
  spotted: {
    id: "spotted",
    tribe: "seal",
    name: "점박이 물개",
    hp: 48,
    atk: 13,
    def: 0,
    range: 42,
    atkCd: 0.85,
    speed: 92,
    size: 62,
    fish: 8,
    sprite: "./assets/seal_spotted.webp",
  },
  spit: {
    id: "spit",
    tribe: "seal",
    name: "침 뱉는 물개",
    hp: 64,
    atk: 16,
    def: 1,
    range: 210,
    atkCd: 1.4,
    speed: 54,
    size: 68,
    fish: 12,
    projectile: "bubble",
    sprite: "./assets/seal_spit.webp",
  },
  tank: {
    id: "tank",
    tribe: "seal",
    name: "덩치 물개",
    hp: 260,
    atk: 23,
    def: 6,
    range: 50,
    atkCd: 1.8,
    speed: 38,
    size: 86,
    fish: 24,
    knockback: 28,
    sprite: "./assets/seal_tank.webp",
  },
  charge: {
    id: "charge",
    tribe: "seal",
    name: "빙산 돌진 물개",
    hp: 140,
    atk: 36,
    def: 3,
    range: 46,
    atkCd: 1.5,
    speed: 102,
    size: 72,
    fish: 22,
    firstHitMult: 1.75,
    iglooMult: 2.0,
    sprite: "./assets/seal_charge.webp",
  },
  boss: {
    id: "boss",
    tribe: "seal",
    name: "대왕 바다코끼리",
    hp: 950,
    atk: 42,
    def: 8,
    range: 68,
    atkCd: 2.1,
    speed: 32,
    size: 118,
    fish: 120,
    isBoss: true,
    kbResist: 0.75,
    sprite: "./assets/seal_boss.webp",
  },

  // === CAT TRIBE (6) — Fast movement, fast attack speed, low HP ===
  cat_basic: {
    id: "cat_basic",
    tribe: "cat",
    name: "눈고양이",
    hp: 38,
    atk: 9,
    def: 0,
    range: 40,
    atkCd: 0.65,
    speed: 108,
    size: 58,
    fish: 6,
    sprite: "./assets/cat_basic.webp",
  },
  cat_agile: {
    id: "cat_agile",
    tribe: "cat",
    name: "치타 눈고양이",
    hp: 32,
    atk: 12,
    def: 0,
    range: 42,
    atkCd: 0.55,
    speed: 138,
    size: 58,
    fish: 9,
    firstHitMult: 1.7,
    sprite: "./assets/cat_agile.webp",
  },
  cat_fish: {
    id: "cat_fish",
    tribe: "cat",
    name: "생선가시 고양이",
    hp: 40,
    atk: 11,
    def: 0,
    range: 215,
    atkCd: 0.85,
    speed: 92,
    size: 62,
    fish: 13,
    projectile: "fishbone",
    sprite: "./assets/cat_fish.webp",
  },
  cat_ninja: {
    id: "cat_ninja",
    tribe: "cat",
    name: "서리 닌자 고양이",
    hp: 58,
    atk: 18,
    def: 2,
    range: 52,
    atkCd: 0.68,
    speed: 124,
    size: 64,
    fish: 20,
    firstHitMult: 2.0,
    sprite: "./assets/cat_ninja.webp",
  },
  cat_witch: {
    id: "cat_witch",
    tribe: "cat",
    name: "눈꽃 마법 고양이",
    hp: 54,
    atk: 16,
    def: 1,
    range: 235,
    atkCd: 1.0,
    speed: 88,
    size: 66,
    fish: 24,
    projectile: "frostball",
    slowRatio: 0.3,
    slowDur: 1.5,
    sprite: "./assets/cat_witch.webp",
  },
  cat_boss: {
    id: "cat_boss",
    tribe: "cat",
    name: "괴도 눈고양이 대장",
    hp: 680,
    atk: 34,
    def: 5,
    range: 64,
    atkCd: 1.05,
    speed: 78,
    size: 102,
    fish: 120,
    isBoss: true,
    kbResist: 0.55,
    sprite: "./assets/cat_boss.webp",
  },

  // === POLAR BEAR TRIBE (6) — Slow movement, high ATK, high HP ===
  bear_basic: {
    id: "bear_basic",
    tribe: "bear",
    name: "아기 북극곰",
    hp: 135,
    atk: 19,
    def: 3,
    range: 46,
    atkCd: 1.6,
    speed: 40,
    size: 72,
    fish: 10,
    kbResist: 0.35,
    sprite: "./assets/bear_basic.webp",
  },
  bear_ice: {
    id: "bear_ice",
    tribe: "bear",
    name: "얼음 주먹 북극곰",
    hp: 210,
    atk: 28,
    def: 5,
    range: 54,
    atkCd: 1.75,
    speed: 36,
    size: 80,
    fish: 18,
    splashRange: 64,
    splashMax: 3,
    kbResist: 0.5,
    sprite: "./assets/bear_ice.webp",
  },
  bear_throw: {
    id: "bear_throw",
    tribe: "bear",
    name: "바위 던지는 북극곰",
    hp: 195,
    atk: 32,
    def: 4,
    range: 210,
    atkCd: 2.1,
    speed: 34,
    size: 82,
    fish: 22,
    projectile: "iceboulder",
    splashRange: 55,
    kbResist: 0.4,
    sprite: "./assets/bear_throw.webp",
  },
  bear_shield: {
    id: "bear_shield",
    tribe: "bear",
    name: "빙벽 방패 북극곰",
    hp: 420,
    atk: 26,
    def: 10,
    range: 52,
    atkCd: 1.9,
    speed: 29,
    size: 90,
    fish: 32,
    knockback: 32,
    kbResist: 0.85,
    sprite: "./assets/bear_shield.webp",
  },
  bear_frost: {
    id: "bear_frost",
    tribe: "bear",
    name: "눈보라 주술 북극곰",
    hp: 290,
    atk: 36,
    def: 6,
    range: 175,
    atkCd: 2.0,
    speed: 32,
    size: 88,
    fish: 34,
    projectile: "frostbreath",
    slowRatio: 0.4,
    slowDur: 2.0,
    kbResist: 0.6,
    sprite: "./assets/bear_frost.webp",
  },
  bear_boss: {
    id: "bear_boss",
    tribe: "bear",
    name: "극지의 제왕 북극곰",
    hp: 1450,
    atk: 58,
    def: 12,
    range: 76,
    atkCd: 2.3,
    speed: 24,
    size: 126,
    fish: 160,
    isBoss: true,
    kbResist: 0.9,
    sprite: "./assets/bear_boss.webp",
  },
};

export const SEAL_TYPES = ENEMY_TYPES;

export const IN_UPGRADES = {
  cooldown: {
    id: "cooldown",
    name: "쿨타임 감소",
    icon: "⏱️",
    maxLv: 12,
    cost: (lv) => Math.round(25 * Math.pow(1.4, lv)),
    valueText: (lv) => `${Math.max(0.55, 3.0 - lv * 0.21).toFixed(2)}s`,
  },
  atk: {
    id: "atk",
    name: "공격력 증가",
    icon: "⚔️",
    maxLv: 15,
    cost: (lv) => Math.round(25 * Math.pow(1.36, lv)),
    valueText: (lv) => `+${lv * 20}%`,
  },
  def: {
    id: "def",
    name: "방어력 증가",
    icon: "🛡️",
    maxLv: 15,
    cost: (lv) => Math.round(25 * Math.pow(1.36, lv)),
    valueText: (lv) => `+${lv * 2}`,
  },
  iglooHp: {
    id: "iglooHp",
    name: "이글루 체력",
    icon: "🏠",
    maxLv: 15,
    cost: (lv) => Math.round(30 * Math.pow(1.33, lv)),
    valueText: (lv) => `+${lv * 160}`,
  },
  unlock: {
    id: "unlock",
    name: "펭귄 종류+",
    icon: "🐧",
    maxLv: 5,
    costs: [60, 140, 280, 480, 800],
    cost: (lv) => [60, 140, 280, 480, 800][lv] ?? 9999,
    valueText: (lv) => `${lv + 1} / 6종`,
  },
};

export const META_CORE_UPGRADES = [
  {
    id: "startFish",
    name: "초기 자금 증가",
    icon: "🐟",
    desc: "매 스테이지 시작 보유 은빛 생선 증가",
    maxLv: 12,
    baseCost: 10,
    costMult: 1.38,
    effectText: (lv) => `시작 생선 ${25 + lv * 45}`,
  },
  {
    id: "metaAtk",
    name: "펭귄 영구 공격력",
    icon: "⚔️",
    desc: "모든 아군 펭귄과 눈보라 피해 영구 증가",
    maxLv: 17,
    normalMaxLv: 12,
    baseCost: 15,
    costMult: 1.38,
    effectText: (lv) => `공격력 +${getMetaBonus("metaAtk", lv)}%`,
  },
  {
    id: "metaHp",
    name: "펭귄 영구 체력",
    icon: "❤️",
    desc: "모든 아군 펭귄 최대 체력 영구 증가",
    maxLv: 17,
    normalMaxLv: 12,
    baseCost: 15,
    costMult: 1.38,
    effectText: (lv) => `체력 +${getMetaBonus("metaHp", lv)}%`,
  },
  {
    id: "baseIglooHp",
    name: "이글루 기본 체력",
    icon: "🏠",
    desc: "이글루 시작 최대 체력 영구 증가",
    maxLv: 17,
    normalMaxLv: 12,
    baseCost: 10,
    costMult: 1.36,
    effectText: (lv) => `기본 HP ${550 + getMetaBonus("baseIglooHp", lv)}`,
  },
  {
    id: "fishBonus",
    name: "은빛 생선 획득량",
    icon: "✨",
    desc: "적 처치·스테이지 은빛 생선 보상 증가",
    maxLv: 12,
    baseCost: 20,
    costMult: 1.4,
    effectText: (lv) => `획득량 +${lv * 9}%`,
  },
  {
    id: "skillHaste",
    name: "액티브 스킬 가속",
    icon: "❄️",
    desc: "눈보라·펭귄 대돌격 쿨타임 영구 단축",
    maxLv: 6,
    baseCost: 30,
    costMult: 1.5,
    effectText: (lv) => `쿨타임 -${lv * 4}%`,
  },
];

// Order matches PENGUIN_ORDER: spear -> shield -> snowball -> armor -> emperor
export const META_PROB_UPGRADES = [
  {
    id: "prob_spear",
    unitId: "spear",
    name: "창병 펭귄 확률 UP",
    weightPerLv: 4,
    maxLv: 5,
    baseCost: 12,
    costMult: 1.45,
  },
  {
    id: "prob_shield",
    unitId: "shield",
    name: "방패 펭귄 확률 UP",
    weightPerLv: 4,
    maxLv: 5,
    baseCost: 18,
    costMult: 1.45,
  },
  {
    id: "prob_snowball",
    unitId: "snowball",
    name: "눈덩이 펭귄 확률 UP",
    weightPerLv: 5,
    maxLv: 5,
    baseCost: 28,
    costMult: 1.48,
  },
  {
    id: "prob_armor",
    unitId: "armor",
    name: "기사 펭귄 확률 UP",
    weightPerLv: 5,
    maxLv: 5,
    baseCost: 45,
    costMult: 1.5,
  },
  {
    id: "prob_emperor",
    unitId: "emperor",
    name: "황제 펭귄 확률 UP",
    weightPerLv: 4,
    maxLv: 5,
    baseCost: 65,
    costMult: 1.55,
  },
];

// Positive-only 3-tribe affinity matrix (no feels-bad < 1.0x penalty)
export const TRIBE_AFFINITY = {
  basic: {},
  spear: { cat: 1.3 },
  shield: { seal: 1.25 },
  snowball: { bear: 1.3 },
  armor: { seal: 1.15, cat: 1.15, bear: 1.15 },
  emperor: {},
};

export function getAffinityBonus(allyTypeId, enemyTribe, inEmperorAura = false) {
  const row = TRIBE_AFFINITY[allyTypeId];
  const base = (row && enemyTribe && row[enemyTribe]) || 1.0;
  if (inEmperorAura && base > 1.0) {
    return Number((base + 0.1).toFixed(2));
  }
  return base;
}

export const BREAK_CONFIG = {
  groggyDur: 3.5,
  groggyDmgMult: 1.5,
  immuneCd: 12.0,
  rushHitsEarly: 4,
  rushHitsLate: 6,
};

export function isTranscendUnlocked(save) {
  return Boolean((save?.bestStage || 0) >= 36 || (save?.hardClearedStages?.length || 0) >= 6);
}

export function getEffectiveMetaMaxLv(upg, save) {
  if (!upg) return 0;
  if (upg.normalMaxLv && !isTranscendUnlocked(save)) return upg.normalMaxLv;
  return upg.maxLv || 0;
}

export function getMetaBonus(id, lv) {
  const n = Math.max(0, Number(lv) || 0);
  const base = Math.min(n, 12);
  const extra = Math.max(0, n - 12);
  if (id === "metaAtk") return base * 12 + extra * 8;
  if (id === "metaHp") return base * 14 + extra * 9;
  if (id === "baseIglooHp") return base * 110 + extra * 70;
  return n;
}

export function getMetaCost(upg, lv) {
  if (lv >= 12) {
    const lv11 = upg.baseCost * Math.pow(upg.costMult, 11);
    return Math.round(lv11 * Math.pow(1.08, lv - 11));
  }
  return Math.round(upg.baseCost * Math.pow(upg.costMult, lv));
}

export function getSpawnProbabilities(unlockLv, metaState) {
  const clamped = Math.max(0, Math.min(5, unlockLv));
  const base = BASE_WEIGHTS_BY_UNLOCK[clamped];
  const weights = {};
  let total = 0;

  for (const [unitId, w] of Object.entries(base)) {
    let bonus = 0;
    const probDef = META_PROB_UPGRADES.find((p) => p.unitId === unitId);
    if (probDef) {
      const lv = metaState[probDef.id] || 0;
      bonus = lv * probDef.weightPerLv;
    }
    weights[unitId] = w + bonus;
    total += weights[unitId];
  }

  const probs = {};
  for (const [unitId, w] of Object.entries(weights)) {
    probs[unitId] = total > 0 ? w / total : 0;
  }
  return { weights, probs, total };
}

// 18 Distinct Boss AoE Skills (every unit has a unique AoE name, effect, color, and fxKind)
export const BOSS_AOE_SKILLS = {
  // Seals (6) — reaction window 1.35~1.50s
  basic: {
    name: "360° 볼링 충격파",
    cd: 7.5,
    windup: 1.4,
    range: 118,
    dmgMult: 1.45,
    knockback: 26,
    color: "#ff922b",
    fxKind: "bowling",
  },
  spotted: {
    name: "황금 잔상 3연 대시",
    cd: 6.8,
    windup: 1.35,
    range: 128,
    dmgMult: 1.4,
    knockback: 22,
    color: "#fcc419",
    fxKind: "zigzag",
  },
  spit: {
    name: "고압 물대포 빔",
    cd: 7.2,
    windup: 1.4,
    range: 175,
    dmgMult: 1.35,
    slowRatio: 0.35,
    slowDur: 2.2,
    color: "#22b8cf",
    fxKind: "beam",
  },
  tank: {
    name: "거대 얼음 송곳 융기",
    cd: 8.2,
    windup: 1.5,
    range: 132,
    dmgMult: 1.5,
    knockback: 36,
    stunDur: 0.9,
    color: "#fa5252",
    fxKind: "icespike",
  },
  charge: {
    name: "빙산 낙하 폭발",
    cd: 7.4,
    windup: 1.4,
    range: 185,
    dmgMult: 1.5,
    knockback: 24,
    slowRatio: 0.4,
    slowDur: 2.0,
    color: "#339af0",
    fxKind: "iceberg",
  },
  boss: {
    name: "왕관 하늘 번개 소환",
    cd: 9.0,
    windup: 1.5,
    range: 145,
    dmgMult: 1.35,
    knockback: 32,
    stunDur: 1.2,
    summon: "basic",
    summonCount: 2,
    color: "#ff6b6b",
    fxKind: "lightning",
  },

  // Cats (6) — reaction window 1.30~1.45s
  cat_basic: {
    name: "질풍 연타 할퀴기",
    cd: 5.8,
    windup: 1.35,
    range: 120,
    dmgMult: 1.35,
    knockback: 18,
    color: "#ff8787",
    fxKind: "claw",
  },
  cat_agile: {
    name: "초음속 4연 분신 쇄도",
    cd: 5.5,
    windup: 1.3,
    range: 155,
    dmgMult: 1.4,
    knockback: 22,
    color: "#20c997",
    fxKind: "dash",
  },
  cat_fish: {
    name: "생선가시 부채꼴 탄막",
    cd: 6.4,
    windup: 1.35,
    range: 200,
    dmgMult: 1.3,
    slowRatio: 0.3,
    slowDur: 1.8,
    color: "#4dabf7",
    fxKind: "fan",
  },
  cat_ninja: {
    name: "만월 수리검 회오리",
    cd: 6.2,
    windup: 1.35,
    range: 168,
    dmgMult: 1.5,
    knockback: 28,
    color: "#5c7cfa",
    fxKind: "shuriken",
  },
  cat_witch: {
    name: "별빛 눈꽃 마법진 폭발",
    cd: 7.0,
    windup: 1.45,
    range: 190,
    dmgMult: 1.4,
    slowRatio: 0.45,
    slowDur: 2.5,
    color: "#be4bdb",
    fxKind: "rune",
  },
  cat_boss: {
    name: "괴도 유성 난무",
    cd: 7.4,
    windup: 1.45,
    range: 175,
    dmgMult: 1.5,
    knockback: 26,
    summon: "cat_basic",
    summonCount: 2,
    color: "#f03e3e",
    fxKind: "phantom",
  },

  // Polar Bears (6) — reaction window 1.50~1.65s
  bear_basic: {
    name: "곰발 대지 강타",
    cd: 8.0,
    windup: 1.5,
    range: 132,
    dmgMult: 1.45,
    knockback: 36,
    color: "#ff922b",
    fxKind: "quake",
  },
  bear_ice: {
    name: "쌍빙권 지면 파쇄",
    cd: 8.2,
    windup: 1.5,
    range: 148,
    dmgMult: 1.5,
    knockback: 32,
    slowRatio: 0.35,
    slowDur: 2.0,
    color: "#3bc9db",
    fxKind: "frostspike",
  },
  bear_throw: {
    name: "거대 빙괴 유성 투하",
    cd: 8.6,
    windup: 1.58,
    range: 205,
    dmgMult: 1.55,
    knockback: 26,
    stunDur: 0.9,
    color: "#748ffc",
    fxKind: "boulder",
  },
  bear_shield: {
    name: "절대 빙벽 충격파",
    cd: 9.0,
    windup: 1.58,
    range: 142,
    dmgMult: 1.4,
    knockback: 54,
    stunDur: 1.1,
    color: "#339af0",
    fxKind: "wall",
  },
  bear_frost: {
    name: "극한 눈보라 토네이도",
    cd: 8.5,
    windup: 1.55,
    range: 195,
    dmgMult: 1.45,
    slowRatio: 0.55,
    slowDur: 2.8,
    color: "#66d9e8",
    fxKind: "tornado",
  },
  bear_boss: {
    name: "극지 오로라 메테오",
    cd: 9.5,
    windup: 1.65,
    range: 195,
    dmgMult: 1.55,
    knockback: 40,
    stunDur: 1.4,
    slowRatio: 0.45,
    slowDur: 2.4,
    summon: "bear_basic",
    summonCount: 2,
    color: "#ae3ec9",
    fxKind: "aurora",
  },
};

// 6 Chapters x 6 Stages metadata & progressive difficulty scaling helpers
export const CHAPTERS = [
  { id: 1, short: "Ch.1 기초", title: "기초 전선 · 3종족 첫 조우", start: 1, end: 6 },
  { id: 2, short: "Ch.2 중급", title: "원거리 & 탱커 합류", start: 7, end: 12 },
  { id: 3, short: "Ch.3 정예", title: "정예 병종 & 바다코끼리", start: 13, end: 18 },
  { id: 4, short: "Ch.4 마법", title: "마법 · 빙벽 · 괴도 대장", start: 19, end: 24 },
  { id: 5, short: "Ch.5 대공세", title: "3종족 총력전 & 북극곰 제왕", start: 25, end: 30 },
  { id: 6, short: "Ch.6 제왕", title: "최종 결전 · 각성 3대 제왕", start: 31, end: 36 },
];

const NORMAL_CHAPTER_BANDS = [
  { hpMult: 1.0, atkMult: 1.0, bossHpMult: 1.0, spawnMult: 1.0, speedMult: 1.0 }, // St.1~5
  { hpMult: 1.22, atkMult: 1.25, bossHpMult: 1.45, spawnMult: 0.92, speedMult: 1.03 }, // Ch.2
  { hpMult: 1.38, atkMult: 1.4, bossHpMult: 1.7, spawnMult: 0.88, speedMult: 1.06 }, // Ch.3
  { hpMult: 1.55, atkMult: 1.52, bossHpMult: 1.95, spawnMult: 0.85, speedMult: 1.08 }, // Ch.4
  { hpMult: 1.78, atkMult: 1.68, bossHpMult: 2.25, spawnMult: 0.82, speedMult: 1.1 }, // Ch.5
  { hpMult: 2.05, atkMult: 1.85, bossHpMult: 2.6, spawnMult: 0.79, speedMult: 1.12 }, // Ch.6
];

export function getStageEnemyScale(stageNum) {
  const st = Math.max(1, Number(stageNum) || 1);
  const s = st - 1;
  const baseHp = 1 + 0.018 * s + 0.00045 * s * s;
  const baseAtk = 1 + 0.01 * s + 0.00022 * s * s;
  const baseFish = 1 + 0.055 * s + 0.001 * s * s;
  const band =
    st === 6
      ? { hpMult: 1.08, atkMult: 1.12, bossHpMult: 1.3, spawnMult: 0.96, speedMult: 1.0 }
      : NORMAL_CHAPTER_BANDS[Math.min(NORMAL_CHAPTER_BANDS.length - 1, Math.floor((st - 1) / 6))];
  return {
    hpMult: Number((baseHp * band.hpMult).toFixed(2)),
    atkMult: Number((baseAtk * band.atkMult).toFixed(2)),
    bossHpMult: Number(band.bossHpMult.toFixed(2)),
    fishMult: Number(baseFish.toFixed(2)),
    spawnMult: Number(band.spawnMult.toFixed(2)),
    speedMult: Number(band.speedMult.toFixed(2)),
  };
}

export const DAILY_BONUS_REPLAY_MAX = 3;

export const TACTICAL_DROP_CONFIG = {
  basic: { cost: 20, cd: 6.0, kb: 60 },
  spear: { cost: 30, cd: 7.5, kb: 70 },
  shield: { cost: 40, cd: 9.0, kb: 105 },
  snowball: { cost: 50, cd: 10.5, kb: 80 },
  armor: { cost: 70, cd: 12.0, kb: 115 },
  emperor: { cost: 90, cd: 14.0, kb: 125 },
};

export function getStageClearGold(stageObj, isReplay = false, isHard = false, isDailyBonus = false) {
  const base = (stageObj?.clearGold || 0) * (isHard ? 2 : 1);
  if (!isReplay || isDailyBonus) return base;
  return Math.max(5, Math.round(base * 0.3));
}

export function getStageEntryUpgrades(stageIdx, isSandbox = false) {
  if (stageIdx <= 0) {
    return { cooldown: 0, atk: 0, def: 0, iglooHp: 0, unlock: 0 };
  }
  const bonus = isSandbox ? 2 : 0;
  return {
    cooldown: Math.min(11, Math.floor(stageIdx * 0.27) + bonus),
    atk: Math.min(14, Math.floor(stageIdx * 0.32) + bonus),
    def: Math.min(13, Math.floor(stageIdx * 0.28) + bonus),
    iglooHp: Math.min(8, Math.floor(stageIdx * 0.18) + (isSandbox ? 1 : 0)),
    unlock: Math.min(5, Math.floor((stageIdx + 2) / 5) + (isSandbox ? 1 : 0)),
  };
}

// 36 Finely-Grained Stages (6 Chapters x 6 Stages):
// Progressive unit introduction + all 18 enemy types featured as unique bosses
export const STAGES = [
  // ==================== CHAPTER 1: 기초 전선 · 3종족 첫 조우 ====================
  {
    stage: 1,
    subtitle: "물개 정찰대",
    interval: 2.6,
    clearSilver: 35,
    clearGold: 10,
    waves: { basic: 8 },
    stageBosses: [
      { triggerAt: 0.85, phaseLabel: "보스", typeId: "basic", title: "거대 기본 물개", sizeScale: 1.55, hpMult: 4.0, atkMult: 1.4, fishMult: 5 },
    ],
  },
  {
    stage: 2,
    subtitle: "질주하는 눈고양이",
    interval: 2.3,
    clearSilver: 40,
    clearGold: 12,
    waves: { cat_basic: 10 },
    stageBosses: [
      { triggerAt: 0.85, phaseLabel: "보스", typeId: "cat_basic", title: "거대 눈고양이", sizeScale: 1.55, hpMult: 5.2, atkMult: 1.45, fishMult: 5 },
    ],
  },
  {
    stage: 3,
    subtitle: "묵직한 아기 북극곰",
    interval: 2.4,
    clearSilver: 48,
    clearGold: 15,
    waves: { bear_basic: 6, basic: 3 },
    stageBosses: [
      { triggerAt: 0.85, phaseLabel: "보스", typeId: "bear_basic", title: "거대 아기 북극곰", sizeScale: 1.5, hpMult: 3.0, atkMult: 1.4, fishMult: 4 },
    ],
  },
  {
    stage: 4,
    subtitle: "점박이 물개 기습",
    interval: 2.15,
    clearSilver: 55,
    clearGold: 18,
    waves: { basic: 7, spotted: 6 },
    stageBosses: [
      { triggerAt: 0.85, phaseLabel: "보스", typeId: "spotted", title: "우두머리 점박이 물개", sizeScale: 1.58, hpMult: 5.2, atkMult: 1.5, fishMult: 5 },
    ],
  },
  {
    stage: 5,
    subtitle: "치타 고양이 고속 돌격",
    interval: 1.85,
    clearSilver: 62,
    clearGold: 22,
    waves: { cat_basic: 10, cat_agile: 8 },
    stageBosses: [
      { triggerAt: 0.85, phaseLabel: "보스", typeId: "cat_agile", title: "질풍 치타 고양이", sizeScale: 1.55, hpMult: 8.2, atkMult: 1.5, fishMult: 6 },
    ],
  },
  {
    stage: 6,
    subtitle: "[Ch.1 결전] 3종족 기본 대연합",
    interval: 1.95,
    clearSilver: 80,
    clearGold: 32,
    waves: { basic: 8, cat_basic: 9, bear_basic: 5 },
    stageBosses: [
      { triggerAt: 0.45, phaseLabel: "1차 보스", typeId: "basic", title: "거대 기본 물개", sizeScale: 1.52, hpMult: 4.6, atkMult: 1.5, fishMult: 5 },
      { triggerAt: 0.92, phaseLabel: "2차 보스", typeId: "cat_basic", title: "대장 눈고양이", sizeScale: 1.58, hpMult: 7.2, atkMult: 1.55, fishMult: 6 },
    ],
  },

  // ==================== CHAPTER 2: 원거리 & 탱커 합류 ====================
  {
    stage: 7,
    subtitle: "생선가시 저격대",
    interval: 1.65,
    clearSilver: 88,
    clearGold: 35,
    waves: { cat_basic: 9, cat_agile: 8, cat_fish: 8 },
    stageBosses: [
      { triggerAt: 0.86, phaseLabel: "보스", typeId: "cat_fish", title: "거대 생선가시 고양이", sizeScale: 1.55, hpMult: 8.4, atkMult: 1.55, fishMult: 6 },
    ],
  },
  {
    stage: 8,
    subtitle: "침 뱉는 물개 포격진",
    interval: 1.85,
    clearSilver: 95,
    clearGold: 38,
    waves: { basic: 6, spotted: 8, spit: 6 },
    stageBosses: [
      { triggerAt: 0.86, phaseLabel: "보스", typeId: "spit", title: "거대 물폭탄 물개", sizeScale: 1.55, hpMult: 5.6, atkMult: 1.5, fishMult: 5 },
    ],
  },
  {
    stage: 9,
    subtitle: "얼음 주먹 북극곰 진격",
    interval: 1.9,
    clearSilver: 102,
    clearGold: 42,
    waves: { bear_basic: 6, bear_ice: 5, basic: 5 },
    stageBosses: [
      { triggerAt: 0.86, phaseLabel: "보스", typeId: "bear_ice", title: "거대 얼음주먹 북극곰", sizeScale: 1.5, hpMult: 3.1, atkMult: 1.48, fishMult: 4 },
    ],
  },
  {
    stage: 10,
    subtitle: "물개 · 고양이 원거리 합동",
    interval: 1.75,
    clearSilver: 115,
    clearGold: 48,
    waves: { spotted: 8, spit: 6, cat_agile: 7, cat_fish: 6 },
    stageBosses: [
      { triggerAt: 0.45, phaseLabel: "1차 보스", typeId: "spotted", title: "우두머리 점박이 물개", sizeScale: 1.58, hpMult: 6.0, atkMult: 1.55, fishMult: 6 },
      { triggerAt: 0.92, phaseLabel: "2차 보스", typeId: "cat_fish", title: "명사수 생선가시 고양이", sizeScale: 1.55, hpMult: 7.6, atkMult: 1.58, fishMult: 6 },
    ],
  },
  {
    stage: 11,
    subtitle: "덩치 물개 방어선",
    interval: 1.8,
    clearSilver: 122,
    clearGold: 52,
    waves: { spotted: 8, spit: 6, tank: 4 },
    stageBosses: [
      { triggerAt: 0.88, phaseLabel: "보스", typeId: "tank", title: "거대 덩치 물개", sizeScale: 1.5, hpMult: 2.8, atkMult: 1.48, fishMult: 4 },
    ],
  },
  {
    stage: 12,
    subtitle: "[Ch.2 결전] 빙원 중형 연합군",
    interval: 1.7,
    clearSilver: 140,
    clearGold: 62,
    waves: { spit: 6, tank: 4, cat_fish: 6, bear_ice: 5 },
    stageBosses: [
      { triggerAt: 0.44, phaseLabel: "1차 보스", typeId: "bear_ice", title: "거대 얼음주먹 북극곰", sizeScale: 1.5, hpMult: 3.4, atkMult: 1.52, fishMult: 4 },
      { triggerAt: 0.92, phaseLabel: "2차 보스", typeId: "tank", title: "강철 덩치 물개", sizeScale: 1.52, hpMult: 3.2, atkMult: 1.52, fishMult: 4 },
    ],
  },

  // ==================== CHAPTER 3: 정예 병종 등장 & 첫 대보스 ====================
  {
    stage: 13,
    subtitle: "서리 닌자 고양이 침투",
    interval: 1.45,
    clearSilver: 148,
    clearGold: 66,
    waves: { cat_agile: 10, cat_fish: 8, cat_ninja: 9 },
    stageBosses: [
      { triggerAt: 0.88, phaseLabel: "보스", typeId: "cat_ninja", title: "그림자 닌자 고양이", sizeScale: 1.55, hpMult: 9.8, atkMult: 1.58, fishMult: 6 },
    ],
  },
  {
    stage: 14,
    subtitle: "바위 던지는 북극곰 포위",
    interval: 1.7,
    clearSilver: 155,
    clearGold: 70,
    waves: { bear_basic: 5, bear_ice: 5, bear_throw: 5 },
    stageBosses: [
      { triggerAt: 0.88, phaseLabel: "보스", typeId: "bear_throw", title: "거대 바위 북극곰", sizeScale: 1.5, hpMult: 3.3, atkMult: 1.52, fishMult: 4 },
    ],
  },
  {
    stage: 15,
    subtitle: "빙산 돌진 물개 강습",
    interval: 1.65,
    clearSilver: 162,
    clearGold: 74,
    waves: { spotted: 8, tank: 4, charge: 5 },
    stageBosses: [
      { triggerAt: 0.88, phaseLabel: "보스", typeId: "charge", title: "폭주 빙산 물개", sizeScale: 1.55, hpMult: 4.4, atkMult: 1.55, fishMult: 5 },
    ],
  },
  {
    stage: 16,
    subtitle: "고속 암살 · 닌자와 치타",
    interval: 1.38,
    clearSilver: 175,
    clearGold: 82,
    waves: { cat_agile: 12, cat_ninja: 10, spotted: 8 },
    stageBosses: [
      { triggerAt: 0.44, phaseLabel: "1차 보스", typeId: "cat_agile", title: "초음속 치타 고양이", sizeScale: 1.55, hpMult: 11.0, atkMult: 1.62, fishMult: 6 },
      { triggerAt: 0.92, phaseLabel: "2차 보스", typeId: "cat_ninja", title: "질풍 닌자 고양이", sizeScale: 1.55, hpMult: 10.5, atkMult: 1.62, fishMult: 6 },
    ],
  },
  {
    stage: 17,
    subtitle: "물개 정예 친위대",
    interval: 1.55,
    clearSilver: 185,
    clearGold: 88,
    waves: { spit: 7, tank: 5, charge: 6 },
    stageBosses: [
      { triggerAt: 0.44, phaseLabel: "1차 보스", typeId: "spit", title: "해일 물폭탄 물개", sizeScale: 1.56, hpMult: 7.2, atkMult: 1.6, fishMult: 5 },
      { triggerAt: 0.92, phaseLabel: "2차 보스", typeId: "charge", title: "극한 빙산 물개", sizeScale: 1.56, hpMult: 4.8, atkMult: 1.6, fishMult: 5 },
    ],
  },
  {
    stage: 18,
    subtitle: "[Ch.3 결전] 대왕 바다코끼리 강림",
    interval: 1.5,
    clearSilver: 210,
    clearGold: 105,
    waves: { spotted: 8, spit: 6, tank: 4, charge: 5, bear_throw: 4 },
    stageBosses: [
      { triggerAt: 0.44, phaseLabel: "1차 보스", typeId: "bear_throw", title: "거대 바위 북극곰", sizeScale: 1.5, hpMult: 3.5, atkMult: 1.55, fishMult: 4 },
      { triggerAt: 0.92, phaseLabel: "2차 대보스", typeId: "boss", title: "대왕 바다코끼리", sizeScale: 1.08, hpMult: 1.12, atkMult: 1.15, fishMult: 1.2 },
    ],
  },

  // ==================== CHAPTER 4: 마법 · 빙벽 · 주술 정예 & 괴도 고양이 대장 ====================
  {
    stage: 19,
    subtitle: "눈꽃 마법 고양이 출현",
    interval: 1.32,
    clearSilver: 215,
    clearGold: 110,
    waves: { cat_fish: 10, cat_ninja: 9, cat_witch: 9 },
    stageBosses: [
      { triggerAt: 0.88, phaseLabel: "보스", typeId: "cat_witch", title: "눈꽃 마법 고양이 여왕", sizeScale: 1.56, hpMult: 12.5, atkMult: 1.65, fishMult: 6 },
    ],
  },
  {
    stage: 20,
    subtitle: "빙벽 방패 북극곰 방진",
    interval: 1.55,
    clearSilver: 225,
    clearGold: 115,
    waves: { bear_ice: 6, bear_throw: 5, bear_shield: 4 },
    stageBosses: [
      { triggerAt: 0.88, phaseLabel: "보스", typeId: "bear_shield", title: "절대 빙벽 북극곰", sizeScale: 1.45, hpMult: 2.5, atkMult: 1.52, fishMult: 4 },
    ],
  },
  {
    stage: 21,
    subtitle: "눈보라 주술 북극곰 강림",
    interval: 1.55,
    clearSilver: 235,
    clearGold: 120,
    waves: { bear_ice: 5, bear_shield: 4, bear_frost: 5 },
    stageBosses: [
      { triggerAt: 0.88, phaseLabel: "보스", typeId: "bear_frost", title: "만년설 주술 북극곰", sizeScale: 1.5, hpMult: 3.4, atkMult: 1.55, fishMult: 4 },
    ],
  },
  {
    stage: 22,
    subtitle: "고양이 군단 총공세",
    interval: 1.25,
    clearSilver: 250,
    clearGold: 130,
    waves: { cat_agile: 12, cat_fish: 10, cat_ninja: 10, cat_witch: 9 },
    stageBosses: [
      { triggerAt: 0.44, phaseLabel: "1차 보스", typeId: "cat_ninja", title: "질풍 닌자 고양이", sizeScale: 1.55, hpMult: 12.0, atkMult: 1.65, fishMult: 6 },
      { triggerAt: 0.92, phaseLabel: "2차 보스", typeId: "cat_witch", title: "서리 마녀 고양이", sizeScale: 1.58, hpMult: 13.0, atkMult: 1.68, fishMult: 6 },
    ],
  },
  {
    stage: 23,
    subtitle: "북극곰 중장갑 돌파",
    interval: 1.48,
    clearSilver: 260,
    clearGold: 138,
    waves: { bear_ice: 6, bear_throw: 5, bear_shield: 5, bear_frost: 5 },
    stageBosses: [
      { triggerAt: 0.44, phaseLabel: "1차 보스", typeId: "bear_shield", title: "만년 빙벽 북극곰", sizeScale: 1.46, hpMult: 2.7, atkMult: 1.58, fishMult: 4 },
      { triggerAt: 0.92, phaseLabel: "2차 보스", typeId: "bear_frost", title: "눈보라 대주술 북극곰", sizeScale: 1.52, hpMult: 3.7, atkMult: 1.58, fishMult: 4 },
    ],
  },
  {
    stage: 24,
    subtitle: "[Ch.4 결전] 괴도 눈고양이 대장",
    interval: 1.25,
    clearSilver: 285,
    clearGold: 155,
    waves: { tank: 6, charge: 7, cat_ninja: 10, cat_witch: 9 },
    stageBosses: [
      { triggerAt: 0.42, phaseLabel: "1차 보스", typeId: "cat_witch", title: "서리 마녀 고양이", sizeScale: 1.58, hpMult: 13.2, atkMult: 1.7, fishMult: 6 },
      { triggerAt: 0.92, phaseLabel: "2차 대보스", typeId: "cat_boss", title: "괴도 눈고양이 대장", sizeScale: 1.1, hpMult: 1.65, atkMult: 1.3, fishMult: 1.2 },
    ],
  },

  // ==================== CHAPTER 5: 3종족 혼합 대공세 & 극지 제왕 북극곰 ====================
  {
    stage: 25,
    subtitle: "철벽과 화력의 협공",
    interval: 1.38,
    clearSilver: 295,
    clearGold: 160,
    waves: { tank: 5, bear_shield: 5, spit: 7, cat_fish: 7 },
    stageBosses: [
      { triggerAt: 0.42, phaseLabel: "1차 보스", typeId: "spit", title: "해일 물폭탄 물개", sizeScale: 1.58, hpMult: 8.2, atkMult: 1.68, fishMult: 6 },
      { triggerAt: 0.92, phaseLabel: "2차 보스", typeId: "bear_shield", title: "만년 빙벽 북극곰", sizeScale: 1.48, hpMult: 2.9, atkMult: 1.6, fishMult: 4 },
    ],
  },
  {
    stage: 26,
    subtitle: "빙결 마법 · 슬로우 폭풍",
    interval: 1.35,
    clearSilver: 305,
    clearGold: 168,
    waves: { cat_witch: 8, bear_frost: 6, spit: 6, charge: 5 },
    stageBosses: [
      { triggerAt: 0.42, phaseLabel: "1차 보스", typeId: "cat_witch", title: "서리 마녀 고양이", sizeScale: 1.58, hpMult: 12.0, atkMult: 1.72, fishMult: 6 },
      { triggerAt: 0.92, phaseLabel: "2차 보스", typeId: "bear_frost", title: "눈보라 대주술 북극곰", sizeScale: 1.52, hpMult: 4.0, atkMult: 1.62, fishMult: 5 },
    ],
  },
  {
    stage: 27,
    subtitle: "광속 기습과 중장갑 (첫 3연전!)",
    interval: 1.32,
    clearSilver: 320,
    clearGold: 178,
    waves: { cat_agile: 9, cat_ninja: 7, charge: 6, bear_ice: 6 },
    stageBosses: [
      { triggerAt: 0.34, phaseLabel: "1차 보스", typeId: "cat_agile", title: "초음속 치타 고양이", sizeScale: 1.56, hpMult: 11.0, atkMult: 1.7, fishMult: 6 },
      { triggerAt: 0.66, phaseLabel: "2차 보스", typeId: "charge", title: "폭주 빙산 물개", sizeScale: 1.58, hpMult: 5.4, atkMult: 1.68, fishMult: 5 },
      { triggerAt: 0.95, phaseLabel: "3차 보스", typeId: "bear_ice", title: "거대 얼음주먹 북극곰", sizeScale: 1.52, hpMult: 4.0, atkMult: 1.62, fishMult: 5 },
    ],
  },
  {
    stage: 28,
    subtitle: "하늘에서 내리는 빙괴 (3연전)",
    interval: 1.3,
    clearSilver: 335,
    clearGold: 188,
    waves: { bear_throw: 6, bear_frost: 5, cat_fish: 7, spit: 7, tank: 5 },
    stageBosses: [
      { triggerAt: 0.34, phaseLabel: "1차 보스", typeId: "cat_fish", title: "명사수 생선가시 고양이", sizeScale: 1.56, hpMult: 10.5, atkMult: 1.7, fishMult: 6 },
      { triggerAt: 0.66, phaseLabel: "2차 보스", typeId: "tank", title: "강철 덩치 물개", sizeScale: 1.55, hpMult: 3.8, atkMult: 1.65, fishMult: 5 },
      { triggerAt: 0.95, phaseLabel: "3차 보스", typeId: "bear_throw", title: "거대 바위 북극곰", sizeScale: 1.52, hpMult: 4.1, atkMult: 1.65, fishMult: 5 },
    ],
  },
  {
    stage: 29,
    subtitle: "극지 제왕 친위대 (3연전)",
    interval: 1.28,
    clearSilver: 350,
    clearGold: 200,
    waves: { tank: 5, charge: 6, bear_ice: 5, bear_shield: 5, bear_frost: 5 },
    stageBosses: [
      { triggerAt: 0.34, phaseLabel: "1차 보스", typeId: "bear_shield", title: "만년 빙벽 북극곰", sizeScale: 1.48, hpMult: 3.0, atkMult: 1.62, fishMult: 4 },
      { triggerAt: 0.66, phaseLabel: "2차 보스", typeId: "charge", title: "극한 빙산 물개", sizeScale: 1.6, hpMult: 5.6, atkMult: 1.7, fishMult: 6 },
      { triggerAt: 0.95, phaseLabel: "3차 보스", typeId: "bear_frost", title: "눈보라 대주술 북극곰", sizeScale: 1.52, hpMult: 4.2, atkMult: 1.65, fishMult: 5 },
    ],
  },
  {
    stage: 30,
    subtitle: "[Ch.5 결전] 극지의 제왕 북극곰",
    interval: 1.32,
    clearSilver: 380,
    clearGold: 225,
    waves: { spit: 6, tank: 5, charge: 6, bear_throw: 5, bear_shield: 5, bear_frost: 5 },
    stageBosses: [
      { triggerAt: 0.42, phaseLabel: "1차 보스", typeId: "bear_shield", title: "만년 빙벽 북극곰", sizeScale: 1.48, hpMult: 3.1, atkMult: 1.62, fishMult: 4 },
      { triggerAt: 0.92, phaseLabel: "2차 대보스", typeId: "bear_boss", title: "극지의 제왕 북극곰", sizeScale: 1.08, hpMult: 1.15, atkMult: 1.18, fishMult: 1.2 },
    ],
  },

  // ==================== CHAPTER 6: 최종 결전 · 3대 제왕 연합 & 각성 엔드게임 ====================
  {
    stage: 31,
    subtitle: "3종족 정예 전면전 (3연전)",
    interval: 1.25,
    clearSilver: 395,
    clearGold: 235,
    waves: { spit: 6, charge: 6, cat_ninja: 8, cat_witch: 7, bear_ice: 6, bear_throw: 5 },
    stageBosses: [
      { triggerAt: 0.34, phaseLabel: "1차 보스", typeId: "cat_ninja", title: "질풍 닌자 고양이", sizeScale: 1.56, hpMult: 11.5, atkMult: 1.72, fishMult: 6 },
      { triggerAt: 0.66, phaseLabel: "2차 보스", typeId: "spit", title: "해일 물폭탄 물개", sizeScale: 1.58, hpMult: 8.8, atkMult: 1.72, fishMult: 6 },
      { triggerAt: 0.95, phaseLabel: "3차 보스", typeId: "bear_shield", title: "만년 빙벽 북극곰", sizeScale: 1.48, hpMult: 3.1, atkMult: 1.64, fishMult: 4 },
    ],
  },
  {
    stage: 32,
    subtitle: "마법과 폭풍의 회랑 (3연전)",
    interval: 1.22,
    clearSilver: 415,
    clearGold: 250,
    waves: { tank: 5, charge: 6, cat_agile: 9, cat_witch: 8, bear_shield: 5, bear_frost: 6 },
    stageBosses: [
      { triggerAt: 0.34, phaseLabel: "1차 보스", typeId: "cat_witch", title: "서리 마녀 고양이", sizeScale: 1.58, hpMult: 12.8, atkMult: 1.76, fishMult: 6 },
      { triggerAt: 0.66, phaseLabel: "2차 보스", typeId: "charge", title: "극한 빙산 물개", sizeScale: 1.6, hpMult: 5.9, atkMult: 1.72, fishMult: 6 },
      { triggerAt: 0.95, phaseLabel: "3차 보스", typeId: "bear_frost", title: "눈보라 대주술 북극곰", sizeScale: 1.52, hpMult: 4.3, atkMult: 1.68, fishMult: 5 },
    ],
  },
  {
    stage: 33,
    subtitle: "쌍제왕 협공 · 괴도와 바다코끼리",
    interval: 1.12,
    clearSilver: 440,
    clearGold: 270,
    waves: { spit: 7, tank: 6, charge: 7, cat_agile: 10, cat_ninja: 10, cat_witch: 9 },
    stageBosses: [
      { triggerAt: 0.42, phaseLabel: "1차 대보스", typeId: "cat_boss", title: "괴도 눈고양이 대장", sizeScale: 1.12, hpMult: 1.65, atkMult: 1.32, fishMult: 1.3 },
      { triggerAt: 0.92, phaseLabel: "2차 대보스", typeId: "boss", title: "대왕 바다코끼리", sizeScale: 1.12, hpMult: 1.5, atkMult: 1.3, fishMult: 1.3 },
    ],
  },
  {
    stage: 34,
    subtitle: "쌍제왕 협공 · 바다코끼리와 북극곰",
    interval: 1.2,
    clearSilver: 465,
    clearGold: 290,
    waves: { tank: 6, charge: 6, bear_ice: 6, bear_throw: 5, bear_shield: 5, bear_frost: 6 },
    stageBosses: [
      { triggerAt: 0.42, phaseLabel: "1차 대보스", typeId: "boss", title: "대왕 바다코끼리", sizeScale: 1.14, hpMult: 1.42, atkMult: 1.35, fishMult: 1.3 },
      { triggerAt: 0.92, phaseLabel: "2차 대보스", typeId: "bear_boss", title: "극지의 제왕 북극곰", sizeScale: 1.12, hpMult: 1.25, atkMult: 1.25, fishMult: 1.3 },
    ],
  },
  {
    stage: 35,
    subtitle: "극지 3대 군단장 집결 (3대보스)",
    interval: 1.18,
    clearSilver: 500,
    clearGold: 320,
    waves: { tank: 6, charge: 6, cat_ninja: 8, cat_witch: 7, bear_ice: 5, bear_shield: 5, bear_frost: 5 },
    stageBosses: [
      { triggerAt: 0.34, phaseLabel: "1차 대보스", typeId: "cat_boss", title: "괴도 눈고양이 대장", sizeScale: 1.12, hpMult: 1.55, atkMult: 1.38, fishMult: 1.3 },
      { triggerAt: 0.66, phaseLabel: "2차 대보스", typeId: "boss", title: "대왕 바다코끼리", sizeScale: 1.14, hpMult: 1.5, atkMult: 1.38, fishMult: 1.3 },
      { triggerAt: 0.95, phaseLabel: "3차 대보스", typeId: "bear_boss", title: "극지의 제왕 북극곰", sizeScale: 1.12, hpMult: 1.35, atkMult: 1.28, fishMult: 1.3 },
    ],
  },
  {
    stage: 36,
    subtitle: "[최종 결전] 각성 3대 제왕 강림",
    interval: 1.12,
    clearSilver: 0,
    clearGold: 420,
    waves: { spit: 6, tank: 6, charge: 7, cat_agile: 9, cat_ninja: 8, cat_witch: 8, bear_throw: 5, bear_shield: 5, bear_frost: 6 },
    stageBosses: [
      { triggerAt: 0.34, phaseLabel: "1차 제왕", typeId: "cat_boss", title: "각성 괴도 고양이 제왕", sizeScale: 1.16, hpMult: 1.9, atkMult: 1.5, fishMult: 1.5 },
      { triggerAt: 0.66, phaseLabel: "2차 제왕", typeId: "boss", title: "각성 대왕 바다코끼리", sizeScale: 1.18, hpMult: 1.95, atkMult: 1.5, fishMult: 1.5 },
      { triggerAt: 0.96, phaseLabel: "최종 제왕", typeId: "bear_boss", title: "각성 극지 제왕 북극곰", sizeScale: 1.18, hpMult: 1.7, atkMult: 1.42, fishMult: 1.8 },
    ],
  },
];

// ==================== PHASE 2: TRIBES, MISSIONS, MILESTONES, RELICS, BLESSINGS, ACHIEVEMENTS ====================

const COUNTER_HINT_BY_TRIBE = {
  seal: "🛡️방패",
  cat: "🔱창병",
  bear: "❄️눈덩이",
};

export function getStageTribes(stageObj) {
  const seen = new Set();
  const order = ["seal", "cat", "bear"];
  if (stageObj?.waves) {
    for (const key of Object.keys(stageObj.waves)) {
      const t = ENEMY_TYPES[key]?.tribe;
      if (t) seen.add(t);
    }
  }
  if (stageObj?.stageBosses) {
    for (const sb of stageObj.stageBosses) {
      const t = ENEMY_TYPES[sb.typeId]?.tribe;
      if (t) seen.add(t);
    }
  }
  const tribes = order.filter((t) => seen.has(t));
  const badges = tribes.map((t) => TRIBE_META[t]?.badge || "").join("");
  const counters = tribes.map((t) => COUNTER_HINT_BY_TRIBE[t]).filter(Boolean);
  return {
    tribes,
    badges,
    counterHint: counters.length ? `추천 ${counters.join("·")}` : "",
  };
}

export function getStageMissions(stageObj) {
  const st = stageObj || STAGES[0];
  const stNum = st.stage;
  const firstGold = st.clearGold || 10;
  const hpReq = stNum >= 25 ? 65 : 75;
  const hasBoss = Array.isArray(st.stageBosses) && st.stageBosses.length > 0;
  const useBreakGoal = hasBoss && stNum >= 6;
  const timeLimit = stNum <= 2 ? 45 : 65;
  const speedStarSec = (st.stageBosses?.length > 1 || stNum % 6 === 0) ? 45 : 35;

  return [
    {
      idx: 0,
      id: "clear",
      label: "스테이지 클리어",
      bonus: 0,
    },
    {
      idx: 1,
      id: "hp",
      hpReq,
      label: `이글루 HP ${hpReq}%↑`,
      bonus: Math.max(4, Math.round(firstGold * 0.25)),
    },
    useBreakGoal
      ? {
          idx: 2,
          id: "break",
          breakReq: 1,
          speedStarSec,
          label: `브레이크 1회 / ${speedStarSec}초 쾌속`,
          bonus: Math.max(6, Math.round(firstGold * 0.35)),
        }
      : {
          idx: 2,
          id: "time",
          timeLimit,
          label: `${timeLimit}초 내 클리어`,
          bonus: Math.max(6, Math.round(firstGold * 0.35)),
        },
  ];
}

export const STAR_MILESTONES = [
  { stars: 9, gold: 25, unlockSlot: 0, rewardText: "+25 🌟" },
  { stars: 18, gold: 50, unlockSlot: 2, rewardText: "+50 🌟 · 유물 슬롯 2 해금" },
  { stars: 36, gold: 120, unlockSlot: 0, rewardText: "+120 🌟" },
  { stars: 54, gold: 200, unlockSlot: 3, rewardText: "+200 🌟 · 유물 슬롯 3 해금" },
  { stars: 72, gold: 320, unlockSlot: 0, rewardText: "+320 🌟" },
  { stars: 90, gold: 450, unlockSlot: 0, rewardText: "+450 🌟" },
  { stars: 108, gold: 700, unlockSlot: 0, rewardText: "+700 🌟 · 👑 극지 제왕 칭호" },
];

export function getMaxRelicSlots(totalStars) {
  if (totalStars >= 54) return 3;
  if (totalStars >= 18) return 2;
  return 1;
}

export const RELICS = [
  { id: "ice_wall_seal", tier: "Ch.1", minBest: 0, cost: 40, icon: "🧊", name: "빙벽의 인장", desc: "눈보라 시전 시 전선 앞에 4초간 빙벽(HP 15%) 소환" },
  { id: "swift_horn", tier: "Ch.1", minBest: 0, cost: 50, icon: "📯", name: "신속의 나팔", desc: "전투 시작 시 첫 눈보라 쿨타임 0초 · 초기 펭귄 2기 즉시 출격" },
  { id: "shatter_hammer", tier: "Ch.1", minBest: 3, cost: 60, icon: "🔨", name: "파쇄의 얼음망치", desc: "보스 카운터 브레이크 성공 시 은빛 생선 +60 즉시 획득" },
  { id: "steel_shield", tier: "Ch.2", minBest: 6, cost: 70, icon: "🛡️", name: "강철 눈꽃방패", desc: "방패 펭귄 넉백 2배 · 피격 시 20% 확률로 공격자 1초 빙결" },
  { id: "frost_spear", tier: "Ch.3", minBest: 12, cost: 110, icon: "🔱", name: "서리 창날", desc: "창병 펭귄 관통 타겟 수 2인 → 3인 확장" },
  { id: "avalanche_pouch", tier: "Ch.3", minBest: 12, cost: 130, icon: "❄️", name: "눈사태 주머니", desc: "눈덩이 펭귄 3회 공격마다 범위 +40% 거대 눈덩이 투척" },
  { id: "charge_banner", tier: "Ch.4", minBest: 18, cost: 150, icon: "🚩", name: "돌격의 깃발", desc: "대돌격 브레이크 필요 타수 -2회 · 지속 중 아군 넉백 면역" },
  { id: "golden_net", tier: "Ch.4", minBest: 18, cost: 180, icon: "🕸️", name: "황금 어망", desc: "전투 중 내부 업그레이드 구매 시 15% 확률로 비용 50% 환급" },
  { id: "emperor_decree", tier: "Ch.5", minBest: 24, cost: 260, icon: "📜", name: "황제의 칙령", desc: "황제 펭귄 출격 시 3초간 전장 아군 전원 공격속도 +30%" },
  { id: "polar_mirror", tier: "Ch.5", minBest: 24, cost: 300, icon: "🪞", name: "극야의 거울", desc: "보스 브레이크 그로기 3.5초 → 5.0초 연장 · 받는 피해 1.65배" },
  { id: "emergency_stove", tier: "Ch.6", minBest: 30, cost: 340, icon: "🔥", name: "이글루 비상 난로", desc: "이글루 HP 50% 이하 첫 진입 시 무료 눈보라 발동 + HP 20% 회복" },
  { id: "aurora_heart", tier: "Ch.6", minBest: 30, cost: 400, icon: "🌌", name: "오로라 심장", desc: "액티브 스킬 발동 시 최상위 해금 펭귄 1기 즉시 무료 증원" },
];

export const ARCTIC_BLESSINGS = [
  { id: "bliz_spears", tag: "시너지", icon: "❄️", name: "얼음창 소나기", desc: "눈보라 발동 시 창병 펭귄 2기 즉시 출격" },
  { id: "break_haste", reqBoss: true, tag: "시너지", icon: "⚡", name: "파쇄의 환류", desc: "보스 브레이크 성공 시 모든 스킬 쿨타임 40% 즉시 단축" },
  { id: "emp_double_snow", reqUnits: ["snowball", "emperor"], tag: "시너지", icon: "👑", name: "황실 폭설 포격", desc: "황제 오라 내 눈덩이 펭귄 공격 시 추가 눈덩이 1발 연사" },
  { id: "pierce_lance", reqUnit: "spear", tag: "시너지", icon: "🔱", name: "관통 얼음창", desc: "창병 펭귄 사거리 +35px · 고양이 상성 배율 +0.20x" },
  { id: "frost_bomb", reqUnit: "snowball", tag: "시너지", icon: "💣", name: "서리 폭발탄", desc: "눈덩이 펭귄 적중 시 주변 소범위 추가 빙결 피해(+40%)" },
  { id: "knight_crit", reqUnit: "armor", tag: "시너지", icon: "⚔️", name: "기사단 치명타", desc: "기사 펭귄 공격 시 25% 확률로 1.8배 치명타 폭발" },
  { id: "emp_majesty", reqUnit: "emperor", tag: "시너지", icon: "✨", name: "황제의 위엄", desc: "황제 오라 반경 +45% · 오라 내 아군 공격력 +15%" },
  { id: "weak_spot", reqBoss: true, tag: "브레이크", icon: "🎯", name: "약점 간파", desc: "그로기 상태 보스에게 가하는 피해 배율 +0.35x 추가" },
  { id: "break_shock", reqBoss: true, tag: "브레이크", icon: "💥", name: "연쇄 충격파", desc: "보스 브레이크 성공 시 전장 일반 적 전원 2초 기절" },
  { id: "deep_freeze", tag: "스킬", icon: "🌨️", name: "극한 한파", desc: "눈보라 지속시간 +2초 · 빙결 피해 +60%" },
  { id: "fierce_rush", reqRush: true, tag: "스킬", icon: "🔥", name: "맹렬한 돌격", desc: "대돌격 지속 중 아군 이동속도·공격속도 추가 +25%" },
  { id: "shield_wall", reqAnyUnit: ["shield", "armor"], tag: "전선", icon: "🛡️", name: "철벽 방패진", desc: "방패·기사 펭귄 최대 HP +35% · 넉백 저항 +30%" },
  { id: "bountiful_fish", repeatable: true, tag: "전술", icon: "🐟", name: "풍어 만선", desc: "즉시 은빛 생선 +80 획득 · 적 처치 생선 +20%" },
  { id: "emergency_squad", repeatable: true, tag: "전술", icon: "🐧", name: "긴급 증원군", desc: "현재 해금된 랜덤 펭귄 4기 즉시 출격" },
  { id: "last_stand", tag: "전술", icon: "❤️‍🔥", name: "배수의 진", desc: "이글루 현재 HP -15%(최소 1) 대신 전군 공격력 +35%·쿨타임 -15%" },
  { id: "frost_momentum", tag: "전선", icon: "🌬️", name: "극지 돌풍행군", desc: "전군 이동속도 +18% · 공격속도 +12%" },
  { id: "igloo_fortify", repeatable: true, tag: "방어", icon: "🏠", name: "이글루 빙결보강", desc: "이글루 최대 HP +200 · 즉시 HP 25% 회복" },
  { id: "fever_spark", repeatable: true, tag: "피버", icon: "🌈", name: "오로라 불꽃", desc: "극지 피버 게이지 충전 +45% · 즉시 +35% 충전" },
];

export const ACHIEVEMENTS = [
  { id: "st_1", name: "첫 극지 방어", desc: "Stage 1 클리어", gold: 15, check: (s) => s.bestStage >= 1 },
  { id: "ch_1", name: "물개 군단 격파", desc: "Ch.1 (Stage 6) 정복", gold: 30, check: (s) => s.bestStage >= 6 },
  { id: "ch_2", name: "눈고양이 질풍 돌파", desc: "Ch.2 (Stage 12) 정복", gold: 45, check: (s) => s.bestStage >= 12 },
  { id: "ch_3", name: "대왕 바다코끼리 승전", desc: "Ch.3 (Stage 18) 정복", gold: 65, check: (s) => s.bestStage >= 18 },
  { id: "ch_4", name: "괴도 눈고양이 제압", desc: "Ch.4 (Stage 24) 정복", gold: 90, check: (s) => s.bestStage >= 24 },
  { id: "ch_5", name: "극지 제왕 북극곰 격파", desc: "Ch.5 (Stage 30) 정복", gold: 120, check: (s) => s.bestStage >= 30 },
  { id: "ch_6", name: "극지 수호자", desc: "최종 Stage 36 클리어", gold: 200, check: (s) => s.bestStage >= 36 },
  { id: "brk_1", name: "완벽한 카운터", desc: "보스 브레이크 1회 성공", gold: 20, check: (s) => (s.stats?.totalBreaks || 0) >= 1 },
  { id: "brk_5", name: "전술 지휘관", desc: "보스 브레이크 누적 5회", gold: 40, check: (s) => (s.stats?.totalBreaks || 0) >= 5 },
  { id: "brk_15", name: "브레이크 마스터", desc: "보스 브레이크 누적 15회", gold: 80, check: (s) => (s.stats?.totalBreaks || 0) >= 15 },
  { id: "star_9", name: "별빛 수집가", desc: "미션 별 누적 9★ 달성", gold: 20, check: (s) => countTotalStars(s) >= 9 },
  { id: "star_27", name: "빙하 정복자", desc: "미션 별 누적 27★ 달성", gold: 45, check: (s) => countTotalStars(s) >= 27 },
  { id: "star_54", name: "별자리 지배자", desc: "미션 별 누적 54★ 달성", gold: 90, check: (s) => countTotalStars(s) >= 54 },
  { id: "star_90", name: "완벽주의 사령관", desc: "미션 별 누적 90★ 달성", gold: 140, check: (s) => countTotalStars(s) >= 90 },
  { id: "rel_1", name: "고대 유물 발견", desc: "극지 유물 1종 해금", gold: 20, check: (s) => (s.unlockedRelics?.length || 0) >= 1 },
  { id: "rel_4", name: "유물 수집가", desc: "극지 유물 4종 해금", gold: 50, check: (s) => (s.unlockedRelics?.length || 0) >= 4 },
  { id: "rel_8", name: "유물 전승자", desc: "극지 유물 8종 해금", gold: 100, check: (s) => (s.unlockedRelics?.length || 0) >= 8 },
  { id: "bls_3", name: "극지의 축복", desc: "전투 중 축복 카드 3회 선택", gold: 20, check: (s) => (s.stats?.totalBlessings || 0) >= 3 },
  { id: "kill_250", name: "백전노장 군단", desc: "적 누적 250마리 격파", gold: 40, check: (s) => (s.stats?.totalKills || 0) >= 250 },
  { id: "flawless", name: "무결점 수호", desc: "이글루 무피해(HP 100%)로 스테이지 클리어", gold: 35, check: (s) => Boolean(s.stats?.flawlessClear) },
  { id: "endless_5", name: "무한의 선봉", desc: "무한 서바이벌 Wave 5 도달", gold: 35, check: (s) => (s.endlessBestWave || 0) >= 5 },
  { id: "endless_10", name: "빙하의 수호성", desc: "무한 서바이벌 Wave 10 도달", gold: 80, check: (s) => (s.endlessBestWave || 0) >= 10 },
  { id: "boss_rush_1", name: "6제왕 정복자", desc: "보스 러시 6연전 완주", gold: 100, check: (s) => (s.bossRushClears || 0) >= 1 },
  { id: "hard_1", name: "혹한의 시련", desc: "어려움 난이도 스테이지 1개 클리어", gold: 40, check: (s) => (s.hardClearedStages?.length || 0) >= 1 },
  { id: "hard_ch1", name: "혹한 Ch.1 정복", desc: "어려움 Ch.1 (Stage 6) 클리어", gold: 120, check: (s) => (s.hardClearedStages || []).includes(6) },
];

function _sumStarMap(map) {
  let total = 0;
  for (const v of Object.values(map || {})) {
    if (Array.isArray(v)) total += v.filter(Boolean).length;
    else if (typeof v === "number") total += v;
  }
  return total;
}

export function countModeStars(save, isHard = false) {
  return _sumStarMap(isHard ? save?.hardStageStars : save?.stageStars);
}

export function countTotalStars(save) {
  return _sumStarMap(save?.stageStars) + _sumStarMap(save?.hardStageStars);
}

export function getCodexEnemyReward(typeId) {
  return ENEMY_TYPES[typeId]?.isBoss ? 15 : 6;
}

// ==================== PHASE 3: CHAPTER ENV, ENDLESS, BOSS RUSH ====================

export const CHAPTER_ENV = {
  1: {
    id: 1,
    icon: "❄️",
    name: "평온한 빙원",
    gimmick: null,
    hint: "기초 방어 전선",
    skyTop: "#9abae8",
    skyMid: "#bed1f3",
    skyLow: "#dfdaf2",
    skyGlow: "#fae0d8",
    horizon: "#fff4ea",
    ridgeFar: "#c9d7f0",
    snowTop: "#ffffff",
    snowBot: "#cfe6fa",
    seaTop: "#76c4ec",
    seaMid: "#4e9fd6",
    seaBot: "#357fb8",
  },
  2: {
    id: 2,
    icon: "🌬️",
    name: "노을 칼바람",
    gimmick: "gale",
    hint: "주기적 칼바람: 원거리 -15%, 근접·방패 +20%",
    skyTop: "#7f8ec9",
    skyMid: "#c49bc4",
    skyLow: "#e8a8ad",
    skyGlow: "#f4b59f",
    horizon: "#ffe2c6",
    ridgeFar: "#c8b3cf",
    snowTop: "#fff8f3",
    snowBot: "#d9d8ec",
    seaTop: "#7aa8d8",
    seaMid: "#4d82bd",
    seaBot: "#345f96",
  },
  3: {
    id: 3,
    icon: "🧊",
    name: "심해 결빙만",
    gimmick: "ice_floor",
    hint: "중앙 빙판 지대: 이속 +20% · 넉백 거리 +35%",
    skyTop: "#5d8cb8",
    skyMid: "#83b4d4",
    skyLow: "#b2dcf0",
    skyGlow: "#d2f0fb",
    horizon: "#dff5ff",
    ridgeFar: "#a7cde2",
    snowTop: "#f4fdff",
    snowBot: "#b9e3f5",
    seaTop: "#49b2cf",
    seaMid: "#298aa8",
    seaBot: "#1b5f7d",
  },
  4: {
    id: 4,
    icon: "🌌",
    name: "오로라 공명",
    gimmick: "aurora_haste",
    hint: "오로라 공명: 스킬 쿨회복 +25% · 보스 차징 +15%",
    skyTop: "#3c4b85",
    skyMid: "#5964a8",
    skyLow: "#8882c8",
    skyGlow: "#b4a3e0",
    horizon: "#c5b8eb",
    ridgeFar: "#8c93c9",
    snowTop: "#f2f3ff",
    snowBot: "#c3ccf2",
    seaTop: "#5c88c4",
    seaMid: "#39619c",
    seaBot: "#244273",
  },
  5: {
    id: 5,
    icon: "☄️",
    name: "극야 빙하 균열",
    gimmick: "falling_ice",
    hint: "빙하 낙하 예고 타격 (감속·빙결 적 2.5배 피해)",
    skyTop: "#253459",
    skyMid: "#384f7d",
    skyLow: "#55719e",
    skyGlow: "#718db8",
    horizon: "#8aa5c9",
    ridgeFar: "#6078a0",
    snowTop: "#e6f0fa",
    snowBot: "#b0c7e0",
    seaTop: "#3b6c9c",
    seaMid: "#264d78",
    seaBot: "#163356",
  },
  6: {
    id: 6,
    icon: "⚡",
    name: "붉은 극지 폭풍",
    gimmick: "red_storm",
    hint: "폭풍 과부하: 적 공속 +15% / 아군 치명 +15% · 피버 2배",
    skyTop: "#4d2c4a",
    skyMid: "#7b3c58",
    skyLow: "#b55d68",
    skyGlow: "#d17a7a",
    horizon: "#e6998c",
    ridgeFar: "#9a6c82",
    snowTop: "#fdf0f2",
    snowBot: "#d9bec9",
    seaTop: "#7c5c7a",
    seaMid: "#523a5c",
    seaBot: "#352442",
  },
};

export function getChapterEnv(chapterId) {
  return CHAPTER_ENV[chapterId] || CHAPTER_ENV[1];
}

export const ENDLESS_TIERS = [
  { minWave: 25, label: "👑 극지 제왕" },
  { minWave: 15, label: "💎 다이아" },
  { minWave: 10, label: "🥇 골드" },
  { minWave: 5, label: "🥈 실버" },
  { minWave: 0, label: "🥉 브론즈" },
];

export function getEndlessTier(wave) {
  const w = Number(wave) || 0;
  return (ENDLESS_TIERS.find((t) => w >= t.minWave) || ENDLESS_TIERS[ENDLESS_TIERS.length - 1]).label;
}

export function getBossRushTier(clearSec) {
  const sec = Number(clearSec) || 9999;
  if (sec <= 95) return "👑 극지 제왕";
  if (sec <= 140) return "💎 다이아";
  if (sec <= 200) return "🥇 골드";
  if (sec <= 280) return "🥈 실버";
  return "🥉 브론즈";
}

export const BOSS_RUSH_GAUNTLET = [
  {
    phaseLabel: "1관문",
    typeId: "charge",
    title: "극한 빙산 물개",
    chapterId: 1,
    sizeScale: 1.48,
    hpMult: 3.1,
    atkMult: 1.18,
    fishMult: 5,
    escorts: ["basic", "spit", "tank"],
  },
  {
    phaseLabel: "2관문",
    typeId: "cat_ninja",
    title: "질풍 닌자 눈고양이",
    chapterId: 2,
    sizeScale: 1.46,
    hpMult: 3.4,
    atkMult: 1.24,
    fishMult: 5,
    escorts: ["cat_basic", "cat_agile"],
  },
  {
    phaseLabel: "3관문",
    typeId: "boss",
    title: "대왕 바다코끼리",
    chapterId: 3,
    sizeScale: 1.05,
    hpMult: 1.05,
    atkMult: 1.12,
    fishMult: 1.2,
    escorts: ["tank", "charge"],
  },
  {
    phaseLabel: "4관문",
    typeId: "cat_boss",
    title: "괴도 눈고양이 대장",
    chapterId: 4,
    sizeScale: 1.06,
    hpMult: 1.18,
    atkMult: 1.16,
    fishMult: 1.25,
    escorts: ["cat_witch", "cat_ice"],
  },
  {
    phaseLabel: "5관문",
    typeId: "bear_boss",
    title: "극지의 제왕 북극곰",
    chapterId: 5,
    sizeScale: 1.08,
    hpMult: 1.12,
    atkMult: 1.18,
    fishMult: 1.35,
    escorts: ["bear_ice", "bear_shield"],
  },
  {
    phaseLabel: "최종 6관문",
    typeId: "bear_boss",
    title: "각성 극지 제왕 북극곰",
    chapterId: 6,
    sizeScale: 1.15,
    hpMult: 1.38,
    atkMult: 1.28,
    fishMult: 1.6,
    escorts: ["cat_witch", "bear_frost"],
  },
];

// ==================== PHASE 4: HARD MODE, ATTENDANCE & DAILY MISSIONS ====================

export function isHardChapterUnlocked(save, chapterId) {
  return Boolean((save?.bestStage || 0) >= (Number(chapterId) || 1) * 6);
}

const HARD_CHAPTER_SCALES = [
  { hpMult: 2.3, atkMult: 1.6, fishMult: 1.35, spawnMult: 0.9, speedMult: 1.04 }, // Ch.1
  { hpMult: 2.38, atkMult: 1.56, fishMult: 1.42, spawnMult: 0.88, speedMult: 1.05 }, // Ch.2
  { hpMult: 2.5, atkMult: 1.54, fishMult: 1.5, spawnMult: 0.87, speedMult: 1.05 }, // Ch.3
  { hpMult: 2.35, atkMult: 1.34, fishMult: 1.58, spawnMult: 0.92, speedMult: 1.04 }, // Ch.4
  { hpMult: 2.45, atkMult: 1.4, fishMult: 1.68, spawnMult: 0.9, speedMult: 1.05 }, // Ch.5
  { hpMult: 2.48, atkMult: 1.38, fishMult: 1.8, spawnMult: 0.9, speedMult: 1.06 }, // Ch.6
];

export function getHardChapterScale(chapterId) {
  const idx = Math.max(0, Math.min(HARD_CHAPTER_SCALES.length - 1, (Number(chapterId) || 1) - 1));
  return HARD_CHAPTER_SCALES[idx];
}

export const ATTENDANCE_REWARDS = [
  { day: 1, gold: 25, icon: "🌟", label: "+25🌟" },
  { day: 2, gold: 40, icon: "🌟", label: "+40🌟" },
  { day: 3, gold: 60, icon: "🖼️", label: "+60🌟 · 황금 배너", visualUnlock: "goldBorder" },
  { day: 4, gold: 80, icon: "🌟", label: "+80🌟" },
  { day: 5, gold: 100, icon: "🌟", label: "+100🌟" },
  { day: 6, gold: 130, icon: "🌟", label: "+130🌟" },
  { day: 7, gold: 220, icon: "👑", label: "+220🌟 · 전설 휘장", visualUnlock: "legendEmblem" },
];

export const DAILY_ALL_CLEAR_BONUS = 30;

export const DAILY_MISSION_POOL = [
  { id: "kills_30", stat: "kills", target: 30, gold: 15, icon: "⚔️", name: "극지 토벌", desc: "적 30마리 처치" },
  { id: "upgrades_5", stat: "inUpgrades", target: 5, gold: 15, icon: "⬆️", name: "현장 강화", desc: "전투 중 강화 5회 구매" },
  { id: "clears_2", stat: "clears", target: 2, gold: 20, icon: "🏁", name: "전선 방어", desc: "스테이지 2회 클리어" },
  { id: "breaks_2", stat: "breaks", target: 2, gold: 20, icon: "⚡", name: "카운터 마스터", desc: "보스 브레이크 2회" },
  { id: "blessings_2", stat: "blessings", target: 2, gold: 15, icon: "❄️", name: "축복의 인도", desc: "극지 축복 2회 선택" },
  { id: "fever_1", stat: "fevers", target: 1, gold: 20, icon: "🌈", name: "피버 타임", desc: "극지 피버 1회 발동" },
];

export function getTodayDateKey(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function getDailyMissionsForDate(dateKey = getTodayDateKey()) {
  let seed = 0;
  for (let i = 0; i < dateKey.length; i++) {
    seed = (seed * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  const easy = DAILY_MISSION_POOL.slice(0, 2);
  const rest = DAILY_MISSION_POOL.slice(2);
  const first = easy[seed % easy.length];
  const r1 = rest[(seed >> 2) % rest.length];
  let r2 = rest[((seed >> 4) + 1) % rest.length];
  if (r2.id === r1.id) {
    r2 = rest[(rest.indexOf(r1) + 1) % rest.length];
  }
  return [first, r1, r2];
}
