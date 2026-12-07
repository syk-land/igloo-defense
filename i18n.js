// Igloo Defense — Bilingual KO / EN Localization Layer & Content Dictionary

const LANG_KEY = "igloo_lang_v1";

function detectInitialLang() {
  try {
    const q = new URLSearchParams(window.location?.search || "").get("lang");
    if (q === "ko" || q === "en") return q;
  } catch (_) {}
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === "ko" || saved === "en") return saved;
  } catch (_) {}
  try {
    const nav = (navigator.language || "").toLowerCase();
    return nav.startsWith("ko") ? "ko" : "en";
  } catch (_) {
    return "ko";
  }
}

let _lang = detectInitialLang();
if (typeof document !== "undefined") {
  document.documentElement.lang = _lang;
}

export const UI_STRINGS = {
  ko: {
    "meta.title": "팽구 팝: 이글루 수비대 | 포근포근 극지 라인 디펜스",
    "nav.back": "← sykhub",
    "nav.daily": "일일·출석",
    "nav.bgm_on": "BGM ON",
    "nav.bgm_off": "BGM OFF",
    "nav.sfx_on": "SFX ON",
    "nav.sfx_off": "SFX OFF",
    "nav.settings": "설정",
    "nav.guide": "가이드",
    "hero.emblem": "👑 전설의 개척자",
    "hero.subtag": "COZY POLAR DEFENSE · 36 STAGES",
    "hero.title": "팽구 팝: 이글루 수비대",
    "hero.desc": "귀여운 펭귄 친구들과 물개·눈고양이·북극곰으로부터 포근한 이글루를 지켜요!",
    "hero.gold": "황금 생선",
    "hero.best": "최고 기록",
    "hero.best_none": "도전 전",
    "hero.start_default": "🐧 출격하기! (Stage 1 ~ 36)",
    "hero.tmp": "임시",
    "hero.gallery_art": "컨셉아트 갤러리",
    "hero.gallery_vfx": "24종 도감 · VFX 갤러리",
    "tab.stages": "🗺️ 스테이지",
    "tab.core": "⚡ 영구강화",
    "tab.prob": "🎲 확률UP",
    "tab.relics": "🏺 유물·업적",
    "mode.normal": "🔥 보통",
    "mode.hard": "💀 어려움",
    "mode.endless": "♾️ 무한 서바이벌",
    "mode.boss_rush": "👑 보스 러시 (6연전)",
    "battle.orient_hint": "📱 가로 화면으로 돌리면 더 넓게 플레이할 수 있어요",
    "skill.blizzard": "눈보라",
    "skill.rush": "대돌격",
    "skill.ready": "준비됨",
    "skill.rush_lock": "St.3 해금",
    "inupg.cooldown": "쿨타임",
    "inupg.atk": "공격력+",
    "inupg.def": "방어력+",
    "inupg.iglooHp": "이글루+",
    "inupg.unlock": "유닛+",
    "result.title_def": "결과",
    "result.gold_label": "획득한 황금 생선",
    "result.next": "▶ 다음 스테이지",
    "result.lobby": "🏠 로비 강화",
    "result.retry": "🔄 다시 도전",
    "result.ad_double": "📺 2배 +{{n}}🌟",
    "result.ad_revive": "📺 부활 55%",
    "result.ad_claimed": "✓ +{{n}}🌟 지급됨",
    "result.copy": "📋 전적 복사",
    "result.copied": "✅ 복사 완료!",
    "result.doubled_badge": "(📺 2배 적용!)",
    "result.doubled_done": "✓ 2배 수령 완료",
    "ad.failed": "⚠️ 광고 시청이 완료되지 않았습니다.",
    "ad.no_fill": "📺 현재 시청 가능한 광고가 없습니다.",
    "ad.revived_toast": "📺 부활 완료! 이글루 체력 55% 회복 + 무료 눈보라 발동!",
    "audio.sfx_on": "효과음 켜기",
    "audio.sfx_off": "효과음 음소거",
    "audio.bgm_on": "BGM 켜기",
    "audio.bgm_off": "BGM 끄기",
    "aria.nav": "상단 메뉴",
    "aria.dev_footer": "아트 및 도감 바로가기",
    "aria.meta_panel": "영구 강화",
    "aria.fx_panel": "실시간 연출 및 샌드박스 패널",
    "aria.action_dock": "스킬 및 인게임 강화",
    "tip.daily": "일일 미션 및 7일 출석",
    "tip.bgm": "배경음악 토글",
    "tip.sfx": "효과음 토글",
    "tip.settings": "설정 및 세이브 백업",
    "tip.guide": "게임 가이드",
    "tip.speed": "배속 전환",
    "tip.pause": "일시정지",
    "tip.resume": "재개",
    "tip.more": "추가 메뉴",
    "tip.fx": "연출·샌드박스",
    "tip.lobby": "로비로 돌아가기",
    "tip.hp": "이글루 체력 및 극지 피버",
    "tip.fever": "극지 피버 게이지 (100% 자동 발동)",
    "tip.env": "챕터 환경 기믹",
    "tip.close": "닫기",
    "tip.orient_close": "안내 닫기",
    "fx.title": "🎛️ 실시간 연출 · 샌드박스",
    "fx.close_aria": "패널 닫기",
    "fx.dream_on": "✨ Dream Loop 그래픽 ON",
    "fx.classic_on": "구버전(Before) 화면 비교",
    "fx.aurora": "오로라 광량",
    "fx.snow": "눈송이 밀도",
    "fx.juice": "타격 연출",
    "fx.tempo": "전투 템포",
    "fx.stage_test": "스테이지 테스트",
    "fx.stage_select_aria": "테스트 스테이지 선택",
    "fx.showcase_btn": "🧪 3종족 총출동 테스트 (저장 제외)",
    "daily.title": "📅 일일 미션 · 7일 출석",
    "daily.tab_att": "🎁 7일 출석",
    "daily.tab_missions": "📋 일일 미션",
    "daily.claim": "수령",
    "daily.claim_2x": "📺 2배 수령",
    "daily.claim_all": "모두 받기 +{{n}}🌟",
    "daily.done": "✅ 완료",
    "daily.today": "👆 오늘",
    "daily.wait": "대기",
    "daily.claimed": "수령 완료",
    "daily.claim_short": "받기",
    "tut.done": "완료",
    "tut.next": "다음",
    "settings.title": "⚙️ 설정 · 세이브 관리",
    "settings.lang_label": "🌐 언어 / Language",
    "settings.lang_val": "한국어",
    "settings.save_label": "세이브 백업 코드 (JSON / Base64)",
    "settings.save_ph": "내보내기를 누르거나 백업 코드를 붙여넣으세요",
    "settings.export": "📤 내보내기·복사",
    "settings.import": "📥 불러오기",
    "settings.reset": "🗑️ 초기화",
    "settings.analytics_on": "📊 익명 플레이 통계: ON",
    "settings.analytics_off": "📊 익명 플레이 통계: OFF",
    "settings.privacy_note": "세이브는 브라우저 로컬에만 저장되며, 개인 식별 정보는 수집하지 않습니다.",
    "settings.reset_confirm": "영구 업그레이드·유물·별·황금 생선 기록을 초기화할까요?",
    "settings.reset_done": "초기화 완료!",
    "blessing.pill": "❄️ 극지의 축복",
    "blessing.title": "전투 축복을 1개 선택하세요",
    "blessing.ftue_tip": "💡 이번 판만 적용되는 강력 버프 1개를 고르세요!",
    "guide.title": "가이드",
    "guide.close": "닫기",
    "guide.prev": "이전",
    "guide.next": "다음",
    "intro.badge": "❄️ 포근포근 극지 라인 디펜스",
    "intro.main": "팽구 팝",
    "intro.sub": "이글루 수비대",
    "intro.play": "🐧 놀러가기!",
    "intro.continue": "🐧 이어하기! (Stage {{n}})",
    "intro.tap_hint": "화면을 탭하거나 버튼을 눌러 시작하세요 ✨",
    "intro.aria": "인트로 타이틀 화면",
    "intro.lang_tip": "언어 전환",
  },
  en: {
    "meta.title": "Pengu Pop: Igloo Squad | Cozy Polar Line Defense",
    "nav.back": "← Hub",
    "nav.daily": "Daily",
    "nav.bgm_on": "BGM ON",
    "nav.bgm_off": "BGM OFF",
    "nav.sfx_on": "SFX ON",
    "nav.sfx_off": "SFX OFF",
    "nav.settings": "Setup",
    "nav.guide": "Guide",
    "hero.emblem": "👑 Legend Pioneer",
    "hero.subtag": "COZY POLAR DEFENSE · 36 STAGES",
    "hero.title": "Pengu Pop: Igloo Squad",
    "hero.desc": "Team up with chubby penguins to guard your cozy igloo from Seals, Snow Cats & Polar Bears!",
    "hero.gold": "Gold Fish",
    "hero.best": "Best",
    "hero.best_none": "None",
    "hero.start_default": "🐧 Deploy! (Stage 1 ~ 36)",
    "hero.tmp": "TMP",
    "hero.gallery_art": "Concept Art",
    "hero.gallery_vfx": "Codex & VFX",
    "tab.stages": "🗺️ Stage",
    "tab.core": "⚡ Upgrade",
    "tab.prob": "🎲 Odds",
    "tab.relics": "🏺 Relics",
    "mode.normal": "🔥 Normal",
    "mode.hard": "💀 Hard",
    "mode.endless": "♾️ Endless Mode",
    "mode.boss_rush": "👑 Boss Rush (6x)",
    "battle.orient_hint": "📱 Rotate to landscape for a wider battlefield",
    "skill.blizzard": "Blizzard",
    "skill.rush": "Rush",
    "skill.ready": "Ready",
    "skill.rush_lock": "St.3",
    "inupg.cooldown": "Cooldown",
    "inupg.atk": "ATK+",
    "inupg.def": "DEF+",
    "inupg.iglooHp": "Igloo+",
    "inupg.unlock": "Unit+",
    "result.title_def": "Result",
    "result.gold_label": "Gold Fish Earned",
    "result.next": "▶ Next Stage",
    "result.lobby": "🏠 Lobby",
    "result.retry": "🔄 Retry",
    "result.ad_double": "📺 2x +{{n}}🌟",
    "result.ad_revive": "📺 Revive 55%",
    "result.ad_claimed": "✓ +{{n}}🌟 Claimed",
    "result.copy": "📋 Copy",
    "result.copied": "✅ Copied!",
    "result.doubled_badge": "(📺 2x Claimed!)",
    "result.doubled_done": "✓ 2x Claimed",
    "ad.failed": "⚠️ Ad reward was not completed.",
    "ad.no_fill": "📺 No ads available right now.",
    "ad.revived_toast": "📺 Revived! Igloo restored to 55% HP + Free Blizzard!",
    "audio.sfx_on": "Enable SFX",
    "audio.sfx_off": "Mute SFX",
    "audio.bgm_on": "Enable BGM",
    "audio.bgm_off": "Mute BGM",
    "aria.nav": "Top Navigation",
    "aria.dev_footer": "Art & Codex Links",
    "aria.meta_panel": "Permanent Upgrades",
    "aria.fx_panel": "Visual FX & Sandbox Panel",
    "aria.action_dock": "Skills & Battle Upgrades",
    "tip.daily": "Daily Missions & 7-Day Check-In",
    "tip.bgm": "Toggle BGM",
    "tip.sfx": "Toggle SFX",
    "tip.settings": "Settings & Save Backup",
    "tip.guide": "Game Guide",
    "tip.speed": "Toggle Battle Speed",
    "tip.pause": "Pause",
    "tip.resume": "Resume",
    "tip.more": "More Controls",
    "tip.fx": "FX & Sandbox",
    "tip.lobby": "Return to Lobby",
    "tip.hp": "Igloo HP & Arctic Fever",
    "tip.fever": "Arctic Fever Gauge (Auto at 100%)",
    "tip.env": "Chapter Environment Effect",
    "tip.close": "Close",
    "tip.orient_close": "Dismiss orientation hint",
    "fx.title": "🎛️ Visual FX · Sandbox",
    "fx.close_aria": "Close panel",
    "fx.dream_on": "✨ Dream Loop FX ON",
    "fx.classic_on": "Classic (Before) View",
    "fx.aurora": "Aurora Glow",
    "fx.snow": "Snow Density",
    "fx.juice": "Hit Juice",
    "fx.tempo": "Battle Tempo",
    "fx.stage_test": "Stage Jump",
    "fx.stage_select_aria": "Select test stage",
    "fx.showcase_btn": "🧪 Spawn All 3 Tribes (No Save)",
    "daily.title": "📅 Daily & 7-Day Check-In",
    "daily.tab_att": "🎁 7-Day",
    "daily.tab_missions": "📋 Daily",
    "daily.claim": "Claim",
    "daily.claim_2x": "📺 Claim 2x",
    "daily.claim_all": "Claim +{{n}}🌟",
    "daily.done": "✅ Done",
    "daily.today": "👆 Today",
    "daily.wait": "Wait",
    "daily.claimed": "Claimed",
    "daily.claim_short": "Claim",
    "tut.done": "Done",
    "tut.next": "Next",
    "settings.title": "⚙️ Settings & Save",
    "settings.lang_label": "🌐 Language",
    "settings.lang_val": "English",
    "settings.save_label": "Save Backup Code (JSON / Base64)",
    "settings.save_ph": "Export backup or paste save code here",
    "settings.export": "📤 Export",
    "settings.import": "📥 Import",
    "settings.reset": "🗑️ Reset",
    "settings.analytics_on": "📊 Anonymous Analytics: ON",
    "settings.analytics_off": "📊 Anonymous Analytics: OFF",
    "settings.privacy_note": "Saves stay locally on your device. No personal identity data is collected.",
    "settings.reset_confirm": "Reset all upgrades, relics, stars, and Gold Fish?",
    "settings.reset_done": "Save reset complete!",
    "blessing.pill": "❄️ Arctic Blessing",
    "blessing.title": "Choose 1 Battle Blessing",
    "blessing.ftue_tip": "💡 Pick 1 powerful buff active for this stage!",
    "guide.title": "Guide",
    "guide.close": "Close",
    "guide.prev": "Prev",
    "guide.next": "Next",
    "intro.badge": "❄️ Cozy Polar Line Defense",
    "intro.main": "Pengu Pop",
    "intro.sub": "Igloo Squad",
    "intro.play": "🐧 Play Now!",
    "intro.continue": "🐧 Continue! (Stage {{n}})",
    "intro.tap_hint": "Tap Play or press Enter to start ✨",
    "intro.aria": "Intro Title Screen",
    "intro.lang_tip": "Switch Language",
  },
};

const CONTENT_EN = {
  penguinName: {
    basic: "Penguin",
    spear: "Spearman",
    shield: "Shield",
    snowball: "Snowball",
    armor: "Knight",
    emperor: "Emperor",
  },
  penguinFull: {
    basic: "Basic Penguin",
    spear: "Ice Spearman",
    shield: "Shield Tank",
    snowball: "Snowball Thrower",
    armor: "Arctic Knight",
    emperor: "Emperor Penguin",
  },
  penguinRole: {
    basic: "Melee",
    spear: "Mid-Range Pierce",
    shield: "Tank",
    snowball: "Ranged AoE",
    armor: "Elite Bruiser",
    emperor: "Aura Buffer",
  },
  penguinDesc: {
    basic: "Fast-spawning melee penguin that holds the early line.",
    spear: "Pierces up to 2 enemies from mid-range and applies slow.",
    shield: "Sturdy tank with ice shield knockback & seal resistance.",
    snowball: "Lobs explosive snowballs from range with AoE slow.",
    armor: "Balanced knight with splash cleave, armor, and knockback.",
    emperor: "Commands nearby allies with +25% ASPD and +4 DEF aura.",
  },
  enemyName: {
    basic: "Baby Seal",
    spotted: "Spotted Seal",
    spit: "Spitter Seal",
    tank: "Bulky Seal",
    charge: "Iceberg Charger",
    boss: "King Walrus",
    cat_basic: "Snow Cat",
    cat_agile: "Cheetah Cat",
    cat_fish: "Fishbone Cat",
    cat_ninja: "Frost Ninja Cat",
    cat_witch: "Snowflake Witch",
    cat_boss: "Phantom Cat Boss",
    bear_basic: "Polar Cub",
    bear_ice: "Frostfist Bear",
    bear_throw: "Boulder Bear",
    bear_shield: "Icewall Bear",
    bear_frost: "Blizzard Shaman",
    bear_boss: "Arctic Polar King",
  },
  metaName: {
    startFish: "Starting Silver",
    metaAtk: "Penguin ATK",
    metaHp: "Penguin HP",
    baseIglooHp: "Igloo Max HP",
    fishBonus: "Silver Gain",
    skillHaste: "Skill Haste",
    prob_spear: "Spearman Odds",
    prob_shield: "Shield Odds",
    prob_snowball: "Snowball Odds",
    prob_armor: "Knight Odds",
    prob_emperor: "Emperor Odds",
  },
  metaDesc: {
    startFish: "Start every stage with extra Silver Fish.",
    metaAtk: "Boosts all penguin & Blizzard damage.",
    metaHp: "Increases max HP of all allied penguins.",
    baseIglooHp: "Increases starting Igloo durability.",
    fishBonus: "Increases Silver Fish earned per kill.",
    skillHaste: "Reduces Blizzard & Rush cooldowns.",
  },
  chapterShort: {
    1: "Ch.1 Base",
    2: "Ch.2 Ranged",
    3: "Ch.3 Elite",
    4: "Ch.4 Magic",
    5: "Ch.5 Siege",
    6: "Ch.6 Kings",
  },
  chapterTitle: {
    1: "Frontline · First 3 Tribes",
    2: "Ranged & Tank Reinforcements",
    3: "Elite Squads & King Walrus",
    4: "Magic, Icewalls & Phantom Boss",
    5: "Tri-Tribe War & Polar King",
    6: "Final Siege · Awakened 3 Kings",
  },
  envName: {
    1: "Calm Glacier",
    2: "Sunset Gale",
    3: "Frozen Cove",
    4: "Aurora Resonance",
    5: "Glacier Rift",
    6: "Crimson Storm",
  },
  envHint: {
    1: "Standard polar terrain",
    2: "Periodic winds: Ranged -15% / Melee +20%",
    3: "Center ice zone: Move +20% / Knockback +35%",
    4: "Aurora resonance: Skill CD +25% faster",
    5: "Falling glaciers: 2.5x dmg vs slowed enemies",
    6: "Storm surge: Crit +15% & 2x Fever charge",
  },
  stageSub: {
    1: "Seal Scouts",
    2: "Dashing Snow Cats",
    3: "Heavy Polar Cubs",
    4: "Spotted Seal Ambush",
    5: "Cheetah Blitz",
    6: "[Ch.1 Boss] Tri-Tribe Alliance",
    7: "Fishbone Snipers",
    8: "Spitter Bombardment",
    9: "Frostfist March",
    10: "Seal & Cat Crossfire",
    11: "Bulky Seal Wall",
    12: "[Ch.2 Boss] Mid-Tier Legion",
    13: "Ninja Infiltration",
    14: "Boulder Siege",
    15: "Iceberg Stampede",
    16: "High-Speed Assassins",
    17: "Royal Seal Guard",
    18: "[Ch.3 Boss] King Walrus",
    19: "Snowflake Witchcraft",
    20: "Icewall Phalanx",
    21: "Blizzard Shamanism",
    22: "Snow Cat Onslaught",
    23: "Heavy Armor Breach",
    24: "[Ch.4 Boss] Phantom Cat",
    25: "Steel & Firepower",
    26: "Frost Slow Storm",
    27: "First 3-Boss Gauntlet",
    28: "Raining Icebergs (3x)",
    29: "Royal Polar Guard (3x)",
    30: "[Ch.5 Boss] Arctic Polar King",
    31: "Tri-Tribe Total War (3x)",
    32: "Storm Corridor (3x)",
    33: "Twin Kings: Cat & Walrus",
    34: "Twin Kings: Walrus & Bear",
    35: "3 Legion Commanders",
    36: "[Finale] Awakened 3 Kings",
  },
  relic: {
    ice_wall_seal: ["Icewall Seal", "Blizzard raises a temporary Ice Wall (15% Igloo HP)."],
    swift_horn: ["Swift Horn", "Spawns 2 free vanguard penguins at stage start."],
    shatter_hammer: ["Shatter Hammer", "Grants +60 Silver Fish on every Boss Break."],
    steel_shield: ["Snow Shield", "Shield Tanks +40% KB resist & slow attackers."],
    frost_spear: ["Frost Spear", "Spear penguins pierce +1 extra enemy."],
    avalanche_pouch: ["Avalanche Pouch", "Every 3rd Snowball gains +40% splash & +35% dmg."],
    charge_banner: ["Charge Banner", "Rush grants KB immunity & needs 2 fewer Break hits."],
    golden_net: ["Golden Net", "15% chance to refund 50% Silver cost on upgrades."],
    emperor_decree: ["Emperor Decree", "Deploying Emperor grants +30% ally ASPD for 3s."],
    polar_mirror: ["Polar Mirror", "Boss Groggy extended to 5s with 1.65x vuln."],
    emergency_stove: ["Emergency Stove", "At <=50% Igloo HP, heals 20% & casts free Blizzard."],
    aurora_heart: ["Aurora Heart", "Blizzard summons 1 highest-tier unlocked penguin."],
  },
  blessing: {
    bliz_spears: ["Spear Shower", "Synergy", "Blizzard immediately summons 2 Spearman penguins."],
    break_haste: ["Break Surge", "Synergy", "Boss Break reduces Blizzard & Rush CD by 40%."],
    emp_double_snow: ["Royal Barrage", "Synergy", "Units under Emperor Aura gain +20% Crit & Rush haste."],
    pierce_lance: ["Piercing Lance", "Synergy", "Spearman +35 range & +20% bonus vs Snow Cats."],
    frost_bomb: ["Frost Bomb", "Synergy", "Snowball hits explode in AoE (40% ATK + slow)."],
    knight_crit: ["Knight Crit", "Synergy", "Knights have 25% chance to deal 1.8x critical dmg."],
    emp_majesty: ["Emperor Majesty", "Synergy", "Emperor Aura +45% range & +15% ATK boost."],
    weak_spot: ["Weak Spot", "Break", "+35% extra dmg to Groggy bosses."],
    break_shock: ["Chain Shock", "Break", "Boss Break stuns non-boss enemies for 2s."],
    deep_freeze: ["Deep Freeze", "Skill", "Blizzard +2s duration & +60% tick damage."],
    fierce_rush: ["Fierce Rush", "Skill", "Rush move & attack speed +25%."],
    shield_wall: ["Iron Wall", "Line", "Shield & Knight +35% HP & +30% KB resist."],
    bountiful_fish: ["Bountiful Catch", "Tactic", "+80 Silver immediately & +20% kill Silver."],
    emergency_squad: ["Reinforcements", "Tactic", "Immediately deploy 4 allied penguins."],
    last_stand: ["Last Stand", "Tactic", "At <=50% Igloo HP, +35% ATK & faster spawns."],
    frost_momentum: ["Polar March", "Line", "+18% move speed & +12% ASPD for all allies."],
    igloo_fortify: ["Ice Fortify", "Defense", "+250 Igloo max HP & instant +250 heal."],
    fever_spark: ["Aurora Spark", "Fever", "Fever charges +35% faster & lasts +2s."],
  },
  achName: {
    st_1: "First Defense",
    ch_1: "Seal Crusher",
    ch_2: "Cat Runner",
    ch_3: "Walrus Slayer",
    ch_4: "Phantom Tamer",
    ch_5: "Polar Vanquisher",
    ch_6: "Arctic Guardian",
    brk_1: "Perfect Counter",
    brk_5: "Tactician",
    brk_15: "Break Master",
    star_9: "Star Collector",
    star_27: "Glacier Conqueror",
    star_54: "Star Ruler",
    star_90: "Perfectionist",
    rel_1: "Relic Finder",
    rel_4: "Relic Keeper",
    rel_8: "Relic Master",
    bls_3: "Arctic Favored",
    kill_250: "Veteran Legion",
    flawless: "Flawless Shield",
    endless_5: "Endless Vanguard",
    endless_10: "Glacier Saint",
    boss_rush_1: "6 Kings Conqueror",
    hard_1: "Frozen Trial",
    hard_ch1: "Hard Ch.1 Clear",
  },
  achDesc: {
    st_1: "Clear Stage 1",
    ch_1: "Conquer Ch.1 (Stage 6)",
    ch_2: "Conquer Ch.2 (Stage 12)",
    ch_3: "Conquer Ch.3 (Stage 18)",
    ch_4: "Conquer Ch.4 (Stage 24)",
    ch_5: "Conquer Ch.5 (Stage 30)",
    ch_6: "Clear Final Stage 36",
    brk_1: "Trigger 1 Boss Break",
    brk_5: "Trigger 5 Boss Breaks",
    brk_15: "Trigger 15 Boss Breaks",
    star_9: "Collect 9★ Stars",
    star_27: "Collect 27★ Stars",
    star_54: "Collect 54★ Stars",
    star_90: "Collect 90★ Stars",
    rel_1: "Unlock 1 Arctic Relic",
    rel_4: "Unlock 4 Arctic Relics",
    rel_8: "Unlock 8 Arctic Relics",
    bls_3: "Pick 3 Battle Blessings",
    kill_250: "Defeat 250 enemies total",
    flawless: "Clear any stage with 100% Igloo HP",
    endless_5: "Reach Endless Wave 5",
    endless_10: "Reach Endless Wave 10",
    boss_rush_1: "Clear 6-Boss Rush Gauntlet",
    hard_1: "Clear 1 Hard Mode stage",
    hard_ch1: "Clear Hard Ch.1 (Stage 6)",
  },
  dailyMission: {
    kills_30: ["Polar Hunt", "Defeat 30 enemies"],
    upgrades_5: ["Field Tech", "Buy 5 in-battle upgrades"],
    clears_2: ["Hold the Line", "Clear 2 stages"],
    breaks_2: ["Counter Ace", "Trigger 2 Boss Breaks"],
    blessings_2: ["Blessed Path", "Pick 2 Arctic Blessings"],
    fever_1: ["Fever Time", "Trigger Arctic Fever 1x"],
  },
};

export function getLang() {
  return _lang;
}

export function isEn() {
  return _lang === "en";
}

export function t(key, vars = null) {
  const table = UI_STRINGS[_lang] || UI_STRINGS.ko;
  let str = table[key] ?? UI_STRINGS.ko[key] ?? key;
  if (vars && typeof vars === "object") {
    for (const [k, v] of Object.entries(vars)) {
      str = str.replaceAll(`{{${k}}}`, String(v));
    }
  }
  return str;
}

export function L(val) {
  if (val && typeof val === "object" && !Array.isArray(val)) {
    return val[_lang] || val.ko || val.en || "";
  }
  return val == null ? "" : String(val);
}

export function trPenguinName(id, koFallback = "") {
  return isEn() ? CONTENT_EN.penguinFull[id] || koFallback : koFallback;
}
export function trPenguinShort(id, koFallback = "") {
  return isEn() ? CONTENT_EN.penguinName[id] || koFallback : koFallback;
}
export function trPenguinRole(id, koFallback = "") {
  return isEn() ? CONTENT_EN.penguinRole[id] || koFallback : koFallback;
}
export function trPenguinDesc(id, koFallback = "") {
  return isEn() ? CONTENT_EN.penguinDesc[id] || koFallback : koFallback;
}
export function trEnemyName(id, koFallback = "") {
  return isEn() ? CONTENT_EN.enemyName[id] || koFallback : koFallback;
}
export function trMeta(u) {
  if (!isEn() || !u) return { name: u?.name || "", desc: u?.desc || "" };
  return {
    name: CONTENT_EN.metaName[u.id] || u.name,
    desc: CONTENT_EN.metaDesc[u.id] || u.desc,
  };
}
export function trMetaEffect(u, lv) {
  const raw = typeof u?.effectText === "function" ? u.effectText(lv) : "";
  if (!isEn()) return raw;
  return raw
    .replace("시작 생선 ", "Start Silver ")
    .replace("공격력 ", "ATK ")
    .replace("체력 ", "HP ")
    .replace("기본 HP ", "Base HP ")
    .replace("획득량 ", "Gain ")
    .replace("쿨타임 ", "Cooldown ");
}
export function trInUpgLabel(id, def) {
  return t(`inupg.${id}`) || def?.name || id;
}
export function trChapter(ch) {
  if (!isEn() || !ch) return { short: ch?.short || "", title: ch?.title || "" };
  return {
    short: CONTENT_EN.chapterShort[ch.id] || ch.short,
    title: CONTENT_EN.chapterTitle[ch.id] || ch.title,
  };
}
export function trEnv(chId, env) {
  if (!isEn() || !env) return { name: env?.name || "", hint: env?.hint || "" };
  return {
    name: CONTENT_EN.envName[chId] || env.name,
    hint: CONTENT_EN.envHint[chId] || env.hint,
  };
}
export function trStageSub(st) {
  if (!isEn() || !st) return st?.subtitle || "";
  return CONTENT_EN.stageSub[st.stage] || st.subtitle;
}
export function trRelic(rel) {
  if (!isEn() || !rel) return { name: rel?.name || "", desc: rel?.desc || "" };
  const row = CONTENT_EN.relic[rel.id];
  return row ? { name: row[0], desc: row[1] } : { name: rel.name, desc: rel.desc };
}
export function trBlessing(b) {
  if (!isEn() || !b) return { name: b?.name || "", tag: b?.tag || "", desc: b?.desc || "" };
  const row = CONTENT_EN.blessing[b.id];
  return row ? { name: row[0], tag: row[1], desc: row[2] } : { name: b.name, tag: b.tag, desc: b.desc };
}
export function trAch(a) {
  if (!isEn() || !a) return { name: a?.name || "", desc: a?.desc || "" };
  return {
    name: CONTENT_EN.achName[a.id] || a.name,
    desc: CONTENT_EN.achDesc[a.id] || a.desc,
  };
}
export function trDailyMission(m) {
  if (!isEn() || !m) return { name: m?.name || "", desc: m?.desc || "" };
  const row = CONTENT_EN.dailyMission[m.id];
  return row ? { name: row[0], desc: row[1] } : { name: m.name, desc: m.desc };
}
export function trAttendanceLabel(rew) {
  if (!isEn() || !rew) return rew?.label || "";
  if (rew.visualUnlock === "goldBorder") return `+${rew.gold}🌟 · Gold`;
  if (rew.visualUnlock === "legendEmblem") return `+${rew.gold}🌟 · Crest`;
  return rew.label;
}

export function getGuidePages(lang = _lang) {
  if (lang === "en") {
    return [
      {
        tab: "Basic",
        title: "📖 1/4 · Basic Rules & Tactical Drop",
        body: "Defeat enemies for 🐟 Silver Fish to upgrade stats, unlock 6 Penguins, or tap unit badges above the dock for instant Tactical Drops! Each stage clears standalone; replays give 30% Gold (plus 3 daily 100% Bonus Replays).",
      },
      {
        tab: "Combat",
        title: "⚡ 2/4 · Boss Break, Stance & Arctic Fever",
        body: "All bosses use full-reach AoE/pierce skills! Counter charging bosses with ❄️ Blizzard or 4–6 🔥 Rush hits to trigger ⚡ BREAK (3.5s Groggy + 1.5x–2.0x dmg). Combos charge 🌈 Arctic Fever.",
      },
      {
        tab: "Growth",
        title: "🏺 3/4 · Upgrades, Relics & Blessings",
        body: "Spend 🌟 Gold Fish in Lobby for permanent stats (Transcend Lv.13–17 unlocks at Normal St.36 or Hard Ch.1!). Unlock & equip Relics in 🏺 Relics, and pick mid-wave Arctic Blessings.",
      },
      {
        tab: "Endgame",
        title: "📅 4/4 · Daily, Hard Mode (216★) & Endgame",
        body: "Collect 📅 7-Day Check-In (D3 Gold Border + D7 Crest!) & Daily Missions. Clear Normal chapter bosses (St.6/12/18/24/30/36) to unlock 💀 Hard Mode (2x first-clear Gold, up to 216★), ♾️ Endless, & 👑 Boss Rush.",
      },
    ];
  }
  return [
    {
      tab: "기본",
      title: "📖 1/4 · 기본 규칙 · 긴급 출격",
      body: "적을 처치해 얻은 🐟 은빛 생선으로 전투 강화를 올리거나, 하단 펭귄 배지를 탭해 즉시 긴급 출격(착지 충격파)을 투입하세요! 재도전 시 기본 30% 보상(매일 3회 100% 보너스)이 지급됩니다.",
    },
    {
      tab: "전투",
      title: "⚡ 2/4 · 상성 · 보스 브레이크 · 극지 피버",
      body: "모든 보스는 전체·관통 공격을 구사합니다! 보스가 붉은 경고를 차징할 때 ❄️ 눈보라 또는 🔥 대돌격(4~6회 타격)으로 저지하면 ⚡ BREAK (3.5초 그로기 + 피해 1.5~2배)! 연속 처치로 🌈 극지 피버가 자동 발동합니다.",
    },
    {
      tab: "성장",
      title: "🏺 3/4 · 영구강화 · 유물 · 극지의 축복",
      body: "로비 ⚡ 영구강화에서 🌟 황금 생선으로 기초 스탯을 키우세요(노말 St.36 또는 하드 Ch.1 클리어 시 초월 Lv.13~17 해금!). 🏺 유물 슬롯 장착과 웨이브 중간 ❄️ 극지의 축복 선택으로 시너지를 완성합니다.",
    },
    {
      tab: "확장",
      title: "📅 4/4 · 일일·출석 · 💀 어려움(216★) · 엔드게임",
      body: "📅 7일 출석(D3 황금 테두리 + D7 전설 휘장!)과 일일 미션을 챙기세요. 일반 6·12·18·24·30·36 클리어 시 챕터별 💀 어려움 모드(첫 클리어 2배 · 최대 216★)와 ♾️ 무한·👑 보스 러시가 열립니다.",
    },
  ];
}

export function applyDomI18n(root = document) {
  if (!root || typeof root.querySelectorAll !== "function") return;
  document.documentElement.lang = _lang;
  if (typeof document !== "undefined") {
    document.title = t("meta.title");
    const mf = document.getElementById("app-manifest");
    if (mf) mf.setAttribute("href", _lang === "en" ? "./manifest.en.json" : "./manifest.json");
  }
  root.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (key) el.textContent = t(key);
  });
  root.querySelectorAll("[data-i18n-ph]").forEach((el) => {
    const key = el.getAttribute("data-i18n-ph");
    if (key) el.setAttribute("placeholder", t(key));
  });
  root.querySelectorAll("[data-i18n-title]").forEach((el) => {
    const key = el.getAttribute("data-i18n-title");
    if (key) el.setAttribute("title", t(key));
  });
  root.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    const key = el.getAttribute("data-i18n-aria");
    if (key) el.setAttribute("aria-label", t(key));
  });
}

export function setLang(nextLang) {
  const normalized = nextLang === "en" ? "en" : "ko";
  _lang = normalized;
  try {
    localStorage.setItem(LANG_KEY, normalized);
  } catch (_) {}
  applyDomI18n();
  try {
    window.dispatchEvent(new CustomEvent("igloo-lang-change", { detail: { lang: normalized } }));
  } catch (_) {}
  return normalized;
}

export function auditI18n() {
  const koKeys = Object.keys(UI_STRINGS.ko);
  const enKeys = new Set(Object.keys(UI_STRINGS.en));
  const missing = koKeys.filter((k) => !enKeys.has(k));

  const limits = {
    "nav.daily": 10,
    "nav.guide": 10,
    "skill.blizzard": 9,
    "skill.rush": 8,
    "inupg.cooldown": 9,
    "inupg.atk": 8,
    "inupg.def": 8,
    "inupg.iglooHp": 8,
    "inupg.unlock": 8,
    "daily.claim": 11,
    "daily.claim_2x": 12,
  };
  const overflows = [];
  for (const [k, maxLen] of Object.entries(limits)) {
    const val = (UI_STRINGS.en[k] || "").replace(/^[\p{Emoji_Presentation}\p{Extended_Pictographic}\s]+/gu, "");
    if (val.length > maxLen) {
      overflows.push({ key: k, val, len: val.length, maxLen });
    }
  }
  const hangulLeaks = [];
  if (_lang === "en" && typeof document !== "undefined") {
    const seen = new Set();
    document.querySelectorAll("body *").forEach((el) => {
      if (el.offsetParent === null) return;
      if (el.id === "btn-settings-lang" || el.getAttribute("data-i18n") === "settings.lang_label") return;
      for (const node of el.childNodes) {
        if (node.nodeType !== 3) continue;
        const txt = (node.nodeValue || "").trim();
        if (txt && /[가-힣]/.test(txt) && !seen.has(txt)) {
          seen.add(txt);
          hangulLeaks.push(txt.slice(0, 60));
        }
      }
    });
  }
  return {
    lang: _lang,
    koCount: koKeys.length,
    enCount: enKeys.size,
    missing,
    overflows,
    hangulLeaks,
    ok: missing.length === 0 && overflows.length === 0 && hangulLeaks.length === 0,
  };
}

if (typeof window !== "undefined") {
  window.__auditI18n = auditI18n;
  window.__setIglooLang = setLang;
}
