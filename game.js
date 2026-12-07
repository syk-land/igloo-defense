// Pengu Pop: Igloo Squad — Core Engine, Renderer & UI Controller
import {
  WORLD,
  PENGUIN_ORDER,
  PENGUIN_TYPES,
  ENEMY_TYPES,
  TRIBE_META,
  TRIBE_AFFINITY,
  IN_UPGRADES,
  META_CORE_UPGRADES,
  META_PROB_UPGRADES,
  BOSS_AOE_SKILLS,
  BREAK_CONFIG,
  CHAPTERS,
  STAGES,
  STAR_MILESTONES,
  RELICS,
  ARCTIC_BLESSINGS,
  ACHIEVEMENTS,
  CHAPTER_ENV,
  BOSS_RUSH_GAUNTLET,
  ATTENDANCE_REWARDS,
  DAILY_ALL_CLEAR_BONUS,
  DAILY_BONUS_REPLAY_MAX,
  TACTICAL_DROP_CONFIG,
  getTodayDateKey,
  getDailyMissionsForDate,
  isHardChapterUnlocked,
  getHardChapterScale,
  getChapterEnv,
  getEndlessTier,
  getBossRushTier,
  getMetaCost,
  isTranscendUnlocked,
  getEffectiveMetaMaxLv,
  getMetaBonus,
  getSpawnProbabilities,
  getStageEnemyScale,
  getStageEntryUpgrades,
  getStageClearGold,
  getAffinityBonus,
  getStageTribes,
  getStageMissions,
  getMaxRelicSlots,
  countModeStars,
  countTotalStars,
  getCodexEnemyReward,
} from "./data.js?v=9p9";
import { sfx } from "./audio.js?v=9p9";
import {
  SKILL_SHAKE_POWER,
  ensureVfxKinds,
  createSkillVfx,
  drawCasterWithAfterimages,
  updateAndDrawSkillVfx,
} from "./vfx.js?v=9p9";
import { IglooAds } from "./ads.js?v=9p9";
import {
  getLang,
  setLang,
  isEn,
  t,
  trPenguinName,
  trPenguinShort,
  trPenguinRole,
  trPenguinDesc,
  trEnemyName,
  trMeta,
  trMetaEffect,
  trInUpgLabel,
  trChapter,
  trEnv,
  trStageSub,
  trRelic,
  trBlessing,
  trAch,
  trDailyMission,
  trAttendanceLabel,
  getGuidePages,
  applyDomI18n,
} from "./i18n.js?v=9p9";

const SAVE_KEY = "igloo_defense_save_v1";
const TUTORIAL_KEY = "igloo_defense_tutorial_v1";
const SPEED_KEY = "igloo_defense_speed_v1";
const ORIENT_HINT_KEY = "igloo_defense_orient_done_v1";
const ATT_DOUBLE_DATE_KEY = "igloo_att_double_date";

const ICON_PAUSE_SVG =
  '<svg width="13" height="13" viewBox="0 0 14 14" aria-hidden="true"><rect x="2.2" y="1.8" width="3.5" height="10.4" rx="1.4" fill="currentColor"/><rect x="8.3" y="1.8" width="3.5" height="10.4" rx="1.4" fill="currentColor"/></svg>';
const ICON_PLAY_SVG =
  '<svg width="13" height="13" viewBox="0 0 14 14" aria-hidden="true"><path d="M3.2 2.2c0-.8.9-1.3 1.6-.9l7.1 4.8c.6.4.6 1.3 0 1.7l-7.1 4.8c-.7.5-1.6 0-1.6-.9V2.2z" fill="currentColor"/></svg>';

function loadSavedSpeed() {
  try {
    return Number(localStorage.getItem(SPEED_KEY)) === 2 ? 2 : 1;
  } catch (_) {
    return 1;
  }
}

function persistSpeed(speed) {
  try {
    localStorage.setItem(SPEED_KEY, String(speed === 2 ? 2 : 1));
  } catch (_) {}
}

function createDefaultSave() {
  return {
    goldFish: 0,
    bestStage: 0,
    clears: 0,
    clearedStages: [],
    difficulty: "normal",
    hardClearedStages: [],
    hardStageStars: {},
    meta: {},
    stageStars: {},
    claimedStarMilestones: [],
    unlockedRelics: [],
    equippedRelics: [],
    encounteredEnemies: [],
    claimedCodex: [],
    claimedAchievements: [],
    endlessBestWave: 0,
    endlessBestKills: 0,
    bossRushBestSec: 0,
    bossRushClears: 0,
    ftue: { atkDone: false, unlockDone: false, breakDone: false, blessingTipDone: false, lobbyMetaDone: false, tipsSeen: [] },
    attendance: { day: 0, lastDate: "", claimedToday: false, goldBorder: false, legendEmblem: false },
    daily: { date: "", progress: {}, claimed: [], allClaimed: false },
    dailyBonusReplays: { date: "", remaining: DAILY_BONUS_REPLAY_MAX },
    stats: { totalKills: 0, totalBreaks: 0, totalBlessings: 0, flawlessClear: false },
  };
}

function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const bestStage = Number(parsed.bestStage) || 0;
      let clearedStages = Array.isArray(parsed.clearedStages)
        ? parsed.clearedStages.map(Number).filter((n) => Number.isFinite(n) && n >= 1)
        : [];
      if (clearedStages.length === 0 && bestStage > 0) {
        clearedStages = Array.from({ length: bestStage }, (_, i) => i + 1);
      }
      const def = createDefaultSave();
      const rawStats = parsed.stats && typeof parsed.stats === "object" ? parsed.stats : {};
      const rawFtue = parsed.ftue && typeof parsed.ftue === "object" ? parsed.ftue : {};
      const rawAtt = parsed.attendance && typeof parsed.attendance === "object" ? parsed.attendance : {};
      const rawDaily = parsed.daily && typeof parsed.daily === "object" ? parsed.daily : {};
      return {
        ...def,
        goldFish: Number(parsed.goldFish) || 0,
        bestStage,
        clears: Number(parsed.clears) || 0,
        clearedStages: Array.from(new Set(clearedStages)),
        difficulty: parsed.difficulty === "hard" ? "hard" : "normal",
        hardClearedStages: Array.isArray(parsed.hardClearedStages)
          ? Array.from(new Set(parsed.hardClearedStages.map(Number).filter((n) => Number.isFinite(n) && n >= 1)))
          : [],
        hardStageStars: parsed.hardStageStars && typeof parsed.hardStageStars === "object" ? parsed.hardStageStars : {},
        meta: parsed.meta && typeof parsed.meta === "object" ? parsed.meta : {},
        stageStars: parsed.stageStars && typeof parsed.stageStars === "object" ? parsed.stageStars : {},
        claimedStarMilestones: Array.isArray(parsed.claimedStarMilestones) ? parsed.claimedStarMilestones : [],
        unlockedRelics: Array.isArray(parsed.unlockedRelics) ? parsed.unlockedRelics : [],
        equippedRelics: Array.isArray(parsed.equippedRelics) ? parsed.equippedRelics : [],
        encounteredEnemies: Array.isArray(parsed.encounteredEnemies) ? parsed.encounteredEnemies : [],
        claimedCodex: Array.isArray(parsed.claimedCodex) ? parsed.claimedCodex : [],
        claimedAchievements: Array.isArray(parsed.claimedAchievements) ? parsed.claimedAchievements : [],
        endlessBestWave: Number(parsed.endlessBestWave) || 0,
        endlessBestKills: Number(parsed.endlessBestKills) || 0,
        bossRushBestSec: Number(parsed.bossRushBestSec) || 0,
        bossRushClears: Number(parsed.bossRushClears) || 0,
        ftue: {
          atkDone: Boolean(rawFtue.atkDone),
          unlockDone: Boolean(rawFtue.unlockDone),
          breakDone: Boolean(rawFtue.breakDone),
          blessingTipDone: Boolean(rawFtue.blessingTipDone),
          lobbyMetaDone: Boolean(rawFtue.lobbyMetaDone),
          tipsSeen: Array.isArray(rawFtue.tipsSeen) ? rawFtue.tipsSeen : [],
        },
        attendance: {
          day: Number(rawAtt.day) || 0,
          lastDate: String(rawAtt.lastDate || ""),
          claimedToday: Boolean(rawAtt.claimedToday),
          goldBorder: Boolean(rawAtt.goldBorder),
          legendEmblem: Boolean(rawAtt.legendEmblem),
        },
        daily: {
          date: String(rawDaily.date || ""),
          progress: rawDaily.progress && typeof rawDaily.progress === "object" ? rawDaily.progress : {},
          claimed: Array.isArray(rawDaily.claimed) ? rawDaily.claimed : [],
          allClaimed: Boolean(rawDaily.allClaimed),
        },
        dailyBonusReplays:
          parsed.dailyBonusReplays && typeof parsed.dailyBonusReplays === "object"
            ? {
                date: String(parsed.dailyBonusReplays.date || ""),
                remaining: Math.max(
                  0,
                  Math.min(DAILY_BONUS_REPLAY_MAX, Number(parsed.dailyBonusReplays.remaining ?? DAILY_BONUS_REPLAY_MAX))
                ),
              }
            : { date: "", remaining: DAILY_BONUS_REPLAY_MAX },
        stats: {
          totalKills: Number(rawStats.totalKills) || 0,
          totalBreaks: Number(rawStats.totalBreaks) || 0,
          totalBlessings: Number(rawStats.totalBlessings) || 0,
          flawlessClear: Boolean(rawStats.flawlessClear),
        },
      };
    }
  } catch (_) {}
  return createDefaultSave();
}

function persistSave(save) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch (_) {}
}

class IglooDefenseApp {
  constructor() {
    this.save = loadSave();
    this.sprites = {};
    this.animSheets = {};
    this._animSheetLru = [];
    this._activeUnitKeys = new Set();
    this._prefetchedStages = new Set();
    this._dragPan = null;
    this.spritesLoaded = false;
    this.mode = "lobby"; // 'lobby' | 'battle'
    this.lobbyTab = "stages"; // 'stages' | 'core' | 'prob' | 'relics'
    this.relicSubTab = "relics"; // 'relics' | 'ach'
    this.selectedDifficulty = this.save.difficulty === "hard" ? "hard" : "normal";
    this.dailyTab = "att"; // 'att' | 'missions'
    this.autoDailyOpenedThisSession = false;
    this.selectedStageIdx = Math.min(STAGES.length - 1, this.save.bestStage || 0);
    this.selectedChapter = Math.floor(this.selectedStageIdx / 6);
    this.lastRunStageIdx = this.selectedStageIdx;
    this._ensureDailyFresh();

    // Ambient snowfall particles
    this.snowflakes = Array.from({ length: 60 }, () => ({
      x: Math.random() * WORLD.WIDTH,
      y: Math.random() * WORLD.HEIGHT,
      r: 1.4 + Math.random() * 2.8,
      vy: 18 + Math.random() * 28,
      vx: -10 + Math.random() * 20,
      phase: Math.random() * Math.PI * 2,
    }));

    this.smokePuffs = [];
    this.smokeTimer = 0;

    // Pre-allocated offscreen canvases (zero per-frame allocation)
    this.staticBgCanvas = document.createElement("canvas");
    this.staticBgChapter = 0;
    this.unitFxCanvas = document.createElement("canvas");
    this.unitFxCanvas.width = 200;
    this.unitFxCanvas.height = 200;
    this.unitFxCtx = this.unitFxCanvas.getContext("2d");

    this.fxConfig = {
      classicMode: false,
      aurora: 1.0,
      snow: 1.0,
      juice: 1.0,
      tempo: 1.0,
    };

    this.view = {
      cssW: WORLD.WIDTH,
      cssH: WORLD.HEIGHT,
      dpr: 1,
      scale: 1,
      offsetX: 0,
      offsetY: 0,
    };

    this.prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    this.run = null;
    this.lastTs = 0;
    this.elapsed = 0;
    this.toastTimer = 0;
    this.shake = 0;
    this.tutorialOpen = false;
    this.tutorialStep = 0;
    this.tutorialFromBattle = false;
    this.tutorialPrevPaused = false;
    this._pendingAdAction = null;
    this.lastResultDoubleClaimed = false;

    this._bindDOM();
    applyDomI18n();
    this._syncAudioUI();
    this._setupIntro();
    this._loadSprites();
    this._renderLobby();
    window.addEventListener("igloo-lang-change", () => this._onLanguageChanged());
    requestAnimationFrame((ts) => this._loop(ts));
  }

  _bindDOM() {
    this.el = {
      introScreen: document.getElementById("intro-screen"),
      introSnowCanvas: document.getElementById("intro-snow-canvas"),
      btnIntroPlay: document.getElementById("btn-intro-play"),
      btnIntroLang: document.getElementById("btn-intro-lang"),
      btnIntroSfx: document.getElementById("btn-intro-sfx"),
      lobbyScreen: document.getElementById("lobby-screen"),
      battleScreen: document.getElementById("battle-screen"),
      lobbyGold: document.getElementById("lobby-gold"),
      lobbyBest: document.getElementById("lobby-best"),
      tabStageBtn: document.getElementById("tab-stage-btn"),
      tabCoreBtn: document.getElementById("tab-core-btn"),
      tabProbBtn: document.getElementById("tab-prob-btn"),
      tabRelicBtn: document.getElementById("tab-relic-btn"),
      tabRelicDot: document.getElementById("tab-relic-dot"),
      metaList: document.getElementById("meta-upgrade-list"),
      startBtn: document.getElementById("btn-start-game"),
      resetSaveBtn: document.getElementById("btn-reset-save"),

      stageViewport: document.getElementById("stage-viewport"),
      canvas: document.getElementById("game-canvas"),
      actionDockWrap: document.getElementById("action-dock-wrap"),
      hudStage: document.getElementById("hud-stage"),
      hudStageSub: document.getElementById("hud-stage-sub"),
      hudEnvPill: document.getElementById("hud-env-pill"),
      hudRemain: document.getElementById("hud-remain"),
      hudWaveFill: document.getElementById("hud-wave-fill"),
      hudSilver: document.getElementById("hud-silver"),
      hudGold: document.getElementById("hud-gold"),
      hudIglooHp: document.getElementById("hud-igloo-hp"),
      hudIglooFill: document.getElementById("hud-igloo-fill"),
      hudHpPill: document.querySelector(".hud-hp-pill"),
      hudFeverFill: document.getElementById("hud-fever-fill"),
      bossBarWrap: document.getElementById("boss-bar-wrap"),

      btnSpeed: document.getElementById("btn-speed"),
      btnPause: document.getElementById("btn-pause"),
      btnMute: document.getElementById("btn-mute"),
      btnBgmBattle: document.getElementById("btn-bgm-battle"),
      btnBgmLobby: document.getElementById("btn-bgm-lobby"),
      btnSfxLobby: document.getElementById("btn-sfx-lobby"),
      btnSettingsLobby: document.getElementById("btn-settings-lobby"),
      btnDailyLobby: document.getElementById("btn-daily-lobby"),
      dailyNavDot: document.getElementById("daily-nav-dot"),
      heroBanner: document.getElementById("hero-banner"),
      heroEmblemBadge: document.getElementById("hero-emblem-badge"),
      ftueDim: document.getElementById("ftue-dim"),
      ftueBanner: document.getElementById("ftue-banner"),
      blessingFtueTip: document.getElementById("blessing-ftue-tip"),
      modalDailyBar: document.getElementById("modal-daily-bar"),
      modalRecoveryBox: document.getElementById("modal-recovery-box"),
      dailyModal: document.getElementById("daily-modal"),
      btnDailyClose: document.getElementById("btn-daily-close"),
      dailyTabAtt: document.getElementById("daily-tab-att"),
      dailyTabMissions: document.getElementById("daily-tab-missions"),
      dailyModalBody: document.getElementById("daily-modal-body"),
      dailyTomorrowHint: document.getElementById("daily-tomorrow-hint"),
      tutTabs: document.getElementById("tut-tabs"),
      settingsModal: document.getElementById("settings-modal"),
      btnSettingsClose: document.getElementById("btn-settings-close"),
      btnSettingsBgm: document.getElementById("btn-settings-bgm"),
      btnSettingsSfx: document.getElementById("btn-settings-sfx"),
      btnSettingsLang: document.getElementById("btn-settings-lang"),
      btnSettingsAnalytics: document.getElementById("btn-settings-analytics"),
      settingsSaveIo: document.getElementById("settings-save-io"),
      btnSaveExport: document.getElementById("btn-save-export"),
      btnSaveImport: document.getElementById("btn-save-import"),
      settingsStatus: document.getElementById("settings-status"),
      btnTutorialLobby: document.getElementById("btn-tutorial-lobby"),
      btnTutorialBattle: document.getElementById("btn-tutorial-battle"),
      btnFxPanel: document.getElementById("btn-fx-panel"),
      btnLobby: document.getElementById("btn-to-lobby"),
      btnMenuMore: document.getElementById("btn-menu-more"),
      hudOverflow: document.getElementById("hud-overflow-menu"),

      fxPanel: document.getElementById("fx-debug-panel"),
      btnFxClose: document.getElementById("btn-fx-close"),
      btnFxClassic: document.getElementById("btn-fx-classic"),
      fxAurora: document.getElementById("fx-aurora"),
      fxAuroraVal: document.getElementById("fx-aurora-val"),
      fxSnow: document.getElementById("fx-snow"),
      fxSnowVal: document.getElementById("fx-snow-val"),
      fxJuice: document.getElementById("fx-juice"),
      fxJuiceVal: document.getElementById("fx-juice-val"),
      fxTempo: document.getElementById("fx-tempo"),
      fxTempoVal: document.getElementById("fx-tempo-val"),
      fxStageSelect: document.getElementById("fx-stage-select"),
      btnFxWave: document.getElementById("btn-fx-wave"),

      btnBlizzard: document.getElementById("skill-blizzard"),
      btnRush: document.getElementById("skill-rush"),
      inUpgradeBar: document.getElementById("in-upgrade-bar"),
      spawnProbStrip: document.getElementById("spawn-prob-strip"),
      orientHint: document.getElementById("orient-hint"),
      orientHintClose: document.getElementById("orient-hint-close"),

      toast: document.getElementById("battle-toast"),
      modal: document.getElementById("result-modal"),
      modalTitle: document.getElementById("modal-title"),
      modalDesc: document.getElementById("modal-desc"),
      modalStars: document.getElementById("modal-stars"),
      modalShareBox: document.getElementById("modal-share-box"),
      modalTierBadge: document.getElementById("modal-tier-badge"),
      modalRecordSummary: document.getElementById("modal-record-summary"),
      modalCopyBtn: document.getElementById("modal-copy-btn"),
      modalGold: document.getElementById("modal-gold"),
      modalAdBtn: document.getElementById("modal-ad-btn"),
      modalNextBtn: document.getElementById("modal-next-btn"),
      modalRetryBtn: document.getElementById("modal-retry-btn"),
      modalLobbyBtn: document.getElementById("modal-lobby-btn"),
      blessingModal: document.getElementById("blessing-modal"),
      blessingGrid: document.getElementById("blessing-grid"),

      tutOverlay: document.getElementById("tutorial-overlay"),
      tutSpotlight: document.getElementById("tut-spotlight"),
      tutStepBadge: document.getElementById("tut-step-badge"),
      tutDots: document.getElementById("tut-dots"),
      tutTitle: document.getElementById("tut-title"),
      tutBody: document.getElementById("tut-body"),
      tutPrev: document.getElementById("tut-prev"),
      tutNext: document.getElementById("tut-next"),
      tutSkip: document.getElementById("tut-skip"),
    };

    this.ctx = this.el.canvas.getContext("2d");
    this._setupCanvas();
    window.addEventListener("resize", () => this._setupCanvas());
    window.addEventListener("orientationchange", () => setTimeout(() => this._setupCanvas(), 80));

    // Portrait horizontal touch drag panning (auto-returns after 3s)
    this.el.canvas.addEventListener(
      "touchstart",
      (e) => {
        if (!this.view?.isPortrait || !this.run || e.touches.length !== 1) return;
        this._dragPan = { x: e.touches[0].clientX, camX: this.run.camX || 0 };
      },
      { passive: true }
    );
    this.el.canvas.addEventListener(
      "touchmove",
      (e) => {
        if (!this._dragPan || !this.view?.isPortrait || !this.run || e.touches.length !== 1) return;
        const dx = (this._dragPan.x - e.touches[0].clientX) / Math.max(0.35, this.view.scale || 0.55);
        const maxCam = Math.max(0, WORLD.WIDTH - (this.view.visibleW || 660));
        this.run.camX = Math.max(0, Math.min(maxCam, this._dragPan.camX + dx));
        this.run.camManualTimer = 3.0;
      },
      { passive: true }
    );
    this.el.canvas.addEventListener("touchend", () => {
      this._dragPan = null;
    });

    if (this.el.fxStageSelect && !this._isReleaseMode()) {
      this.el.fxStageSelect.innerHTML = STAGES.map(
        (s) => `<option value="${s.stage}">Stage ${s.stage} · ${trStageSub(s)}</option>`
      ).join("");
      this.el.fxStageSelect.addEventListener("change", (e) => {
        const idx = Math.max(0, Math.min(STAGES.length - 1, Number(e.target.value) - 1));
        this._jumpSandboxStage(idx);
      });
    }

    if (this.el.orientHintClose && this.el.orientHint) {
      this.el.orientHintClose.addEventListener("click", () => {
        this.el.orientHint.classList.add("dismissed");
        try {
          localStorage.setItem(ORIENT_HINT_KEY, "1");
        } catch (_) {}
      });
    }

    if (this.el.btnMenuMore && this.el.hudOverflow) {
      this.el.btnMenuMore.addEventListener("click", (e) => {
        e.stopPropagation();
        const open = this.el.hudOverflow.classList.toggle("open");
        this.el.btnMenuMore.setAttribute("aria-expanded", String(open));
      });
      document.addEventListener("click", (e) => {
        if (!this.el.hudOverflow.contains(e.target) && e.target !== this.el.btnMenuMore) {
          this.el.hudOverflow.classList.remove("open");
          this.el.btnMenuMore.setAttribute("aria-expanded", "false");
        }
      });
    }

    this.el.tabStageBtn.addEventListener("click", () => {
      this.lobbyTab = "stages";
      this._renderLobby();
    });
    this.el.tabCoreBtn.addEventListener("click", () => {
      this.lobbyTab = "core";
      this._renderLobby();
    });
    this.el.tabProbBtn.addEventListener("click", () => {
      this.lobbyTab = "prob";
      this._renderLobby();
    });
    if (this.el.tabRelicBtn) {
      this.el.tabRelicBtn.addEventListener("click", () => {
        this.lobbyTab = "relics";
        this._renderLobby();
      });
    }

    this.el.startBtn.addEventListener("click", () => {
      sfx.unlock();
      sfx.rush();
      this.startRun(this.selectedStageIdx, false, { isHard: this.selectedDifficulty === "hard" });
    });

    this.el.resetSaveBtn.addEventListener("click", () => {
      if (confirm(t("settings.reset_confirm"))) {
        this.save = createDefaultSave();
        this.selectedDifficulty = "normal";
        this.selectedStageIdx = 0;
        this.selectedChapter = 0;
        this.lastRunStageIdx = 0;
        this.lastRunIsHard = false;
        this._ensureDailyFresh();
        persistSave(this.save);
        if (this.el.settingsSaveIo) this.el.settingsSaveIo.value = "";
        if (this.el.settingsStatus) this.el.settingsStatus.textContent = t("settings.reset_done");
        this._renderLobby();
      }
    });

    if (this.el.btnDailyLobby) {
      this.el.btnDailyLobby.addEventListener("click", () => this._openDailyModal());
    }
    if (this.el.btnDailyClose && this.el.dailyModal) {
      this.el.btnDailyClose.addEventListener("click", () => {
        this.el.dailyModal.classList.remove("open");
      });
    }
    if (this.el.dailyTabAtt) {
      this.el.dailyTabAtt.addEventListener("click", () => {
        this.dailyTab = "att";
        this._renderDailyModal();
      });
    }
    if (this.el.dailyTabMissions) {
      this.el.dailyTabMissions.addEventListener("click", () => {
        this.dailyTab = "missions";
        this._renderDailyModal();
      });
    }

    const toggleSfxAction = () => {
      sfx.unlock();
      sfx.toggleSfx();
      this._syncAudioUI();
    };
    const toggleBgmAction = () => {
      sfx.unlock();
      sfx.toggleBgm();
      this._syncAudioUI();
    };
    if (this.el.btnSfxLobby) this.el.btnSfxLobby.addEventListener("click", toggleSfxAction);
    if (this.el.btnBgmLobby) this.el.btnBgmLobby.addEventListener("click", toggleBgmAction);
    if (this.el.btnBgmBattle) this.el.btnBgmBattle.addEventListener("click", toggleBgmAction);
    if (this.el.btnSettingsSfx) this.el.btnSettingsSfx.addEventListener("click", toggleSfxAction);
    if (this.el.btnSettingsBgm) this.el.btnSettingsBgm.addEventListener("click", toggleBgmAction);
    if (this.el.btnSettingsLang) {
      this.el.btnSettingsLang.addEventListener("click", () => {
        setLang(getLang() === "ko" ? "en" : "ko");
      });
    }
    if (this.el.btnSettingsAnalytics) {
      this.el.btnSettingsAnalytics.addEventListener("click", () => {
        const nextOptOut = !(window.IglooPulse?.isOptOut?.() || false);
        window.IglooPulse?.setOptOut?.(nextOptOut);
        this._syncAudioUI();
      });
    }

    if (this.el.btnSettingsLobby && this.el.settingsModal) {
      this.el.btnSettingsLobby.addEventListener("click", () => {
        if (this.el.settingsStatus) this.el.settingsStatus.textContent = "";
        this._syncAudioUI();
        this.el.settingsModal.classList.add("open");
      });
    }
    if (this.el.btnSettingsClose && this.el.settingsModal) {
      this.el.btnSettingsClose.addEventListener("click", () => {
        this.el.settingsModal.classList.remove("open");
      });
    }
    if (this.el.btnSaveExport && this.el.settingsSaveIo) {
      this.el.btnSaveExport.addEventListener("click", () => {
        const jsonStr = JSON.stringify(this.save);
        this.el.settingsSaveIo.value = jsonStr;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(jsonStr).catch(() => {});
        }
        if (this.el.settingsStatus) {
          this.el.settingsStatus.textContent = isEn()
            ? "📤 Save exported! (Copied to clipboard)"
            : "📤 세이브 데이터를 내보냈습니다! (클립보드 복사 시도 완료)";
        }
      });
    }
    if (this.el.btnSaveImport && this.el.settingsSaveIo) {
      this.el.btnSaveImport.addEventListener("click", () => {
        const raw = (this.el.settingsSaveIo.value || "").trim();
        if (!raw) {
          if (this.el.settingsStatus) {
            this.el.settingsStatus.textContent = isEn()
              ? "⚠️ Paste a save JSON string first."
              : "⚠️ 불러올 세이브 JSON을 입력하세요.";
          }
          return;
        }
        try {
          let decoded = raw;
          if (!raw.startsWith("{")) {
            decoded = decodeURIComponent(escape(atob(raw)));
          }
          const parsed = JSON.parse(decoded);
          if (!parsed || typeof parsed !== "object" || !("goldFish" in parsed || "bestStage" in parsed || "meta" in parsed)) {
            throw new Error("invalid schema");
          }
          localStorage.setItem(SAVE_KEY, JSON.stringify(parsed));
          this.save = loadSave();
          this.selectedStageIdx = Math.min(STAGES.length - 1, this.save.bestStage || 0);
          this.selectedChapter = Math.floor(this.selectedStageIdx / 6);
          this._renderLobby();
          if (this.el.settingsStatus) {
            this.el.settingsStatus.textContent = isEn()
              ? `📥 Loaded! (St.${this.save.bestStage}, 🌟 ${this.save.goldFish})`
              : `📥 불러오기 성공! (St.${this.save.bestStage}, 🌟 ${this.save.goldFish})`;
          }
        } catch (_) {
          if (this.el.settingsStatus) {
            this.el.settingsStatus.textContent = isEn()
              ? "❌ Invalid save format."
              : "❌ 올바르지 않은 세이브 형식입니다.";
          }
        }
      });
    }

    this.el.btnSpeed.addEventListener("click", () => {
      if (!this.run) return;
      this.run.speed = this.run.speed === 1 ? 2 : 1;
      persistSpeed(this.run.speed);
      this.el.btnSpeed.textContent = `${this.run.speed}x`;
      this.el.btnSpeed.classList.toggle("active", this.run.speed === 2);
    });

    this.el.btnPause.addEventListener("click", () => {
      if (!this.run || this.run.ended) return;
      this.run.paused = !this.run.paused;
      this.el.btnPause.innerHTML = this.run.paused ? ICON_PLAY_SVG : ICON_PAUSE_SVG;
      const lbl = this.run.paused ? t("tip.resume") : t("tip.pause");
      this.el.btnPause.setAttribute("aria-label", lbl);
      this.el.btnPause.setAttribute("title", lbl);
      this.el.btnPause.classList.toggle("active", this.run.paused);
    });

    this.el.btnMute.addEventListener("click", toggleSfxAction);
    this._syncAudioUI();

    if (this.el.btnFxPanel && this.el.fxPanel && !this._isReleaseMode()) {
      this.el.btnFxPanel.addEventListener("click", () => {
        const isHidden = this.el.fxPanel.classList.toggle("hidden");
        this.el.btnFxPanel.classList.toggle("active", !isHidden);
        if (this.el.hudOverflow) this.el.hudOverflow.classList.remove("open");
      });
      this.el.btnFxClose.addEventListener("click", () => {
        this.el.fxPanel.classList.add("hidden");
        this.el.btnFxPanel.classList.remove("active");
      });
      this.el.btnFxClassic.addEventListener("click", () => {
        this.fxConfig.classicMode = !this.fxConfig.classicMode;
        const classic = this.fxConfig.classicMode;
        this.el.btnFxClassic.classList.toggle("classic", classic);
        this.el.btnFxClassic.textContent = classic ? t("fx.classic_on") : t("fx.dream_on");
      });
      this.el.fxAurora.addEventListener("input", (e) => {
        this.fxConfig.aurora = parseFloat(e.target.value);
        this.el.fxAuroraVal.textContent = `${Math.round(this.fxConfig.aurora * 100)}%`;
      });
      this.el.fxSnow.addEventListener("input", (e) => {
        this.fxConfig.snow = parseFloat(e.target.value);
        this.el.fxSnowVal.textContent = `${Math.round(this.fxConfig.snow * 100)}%`;
      });
      this.el.fxJuice.addEventListener("input", (e) => {
        this.fxConfig.juice = parseFloat(e.target.value);
        this.el.fxJuiceVal.textContent = `${Math.round(this.fxConfig.juice * 100)}%`;
      });
      this.el.fxTempo.addEventListener("input", (e) => {
        this.fxConfig.tempo = parseFloat(e.target.value);
        this.el.fxTempoVal.textContent = `${this.fxConfig.tempo.toFixed(1)}x`;
      });
      this.el.btnFxWave.addEventListener("click", () => this._spawnShowcaseWave());
    }
    if (this.el.spawnProbStrip) {
      this.el.spawnProbStrip.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-drop-id]");
        if (!btn) return;
        this._tacticalDrop(btn.dataset.dropId);
      });
    }

    this.el.btnLobby.addEventListener("click", () => {
      if (!this.run) return;
      if (this.el.hudOverflow) this.el.hudOverflow.classList.remove("open");
      if (!this.run.ended) {
        this._finishRun(false, true);
      } else {
        this.goLobby();
      }
    });

    this.el.btnBlizzard.addEventListener("click", () => this.useBlizzard());
    this.el.btnRush.addEventListener("click", () => this.useRush());

    if (this.el.modalNextBtn) {
      this.el.modalNextBtn.addEventListener("click", () => {
        this.el.modal.classList.remove("open");
        const nextIdx = Math.min(STAGES.length - 1, this.lastRunStageIdx + 1);
        this.startRun(nextIdx, false, { isHard: Boolean(this.lastRunIsHard) });
      });
    }
    this.el.modalRetryBtn.addEventListener("click", () => {
      this.el.modal.classList.remove("open");
      const mode = this.lastRunMode || "campaign";
      if (mode === "endless") this.startEndlessRun();
      else if (mode === "boss_rush") this.startBossRushRun();
      else this.startRun(this.lastRunStageIdx, false, { isHard: Boolean(this.lastRunIsHard) });
    });
    this.el.modalLobbyBtn.addEventListener("click", () => {
      this.el.modal.classList.remove("open");
      this.goLobby();
    });
    if (this.el.modalAdBtn) {
      this.el.modalAdBtn.addEventListener("click", () => this._handleModalAdAction());
    }
    if (this.el.modalCopyBtn) {
      this.el.modalCopyBtn.addEventListener("click", () => {
        const text = this.lastShareText || "";
        if (!text) return;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).catch(() => {});
        }
        this.el.modalCopyBtn.textContent = t("result.copied");
        setTimeout(() => {
          if (this.el.modalCopyBtn) this.el.modalCopyBtn.textContent = t("result.copy");
        }, 1600);
      });
    }

    if (this.el.btnTutorialLobby) {
      this.el.btnTutorialLobby.addEventListener("click", () => this.openTutorial(false));
    }
    if (this.el.btnTutorialBattle) {
      this.el.btnTutorialBattle.addEventListener("click", () => this.openTutorial(true));
    }
    if (this.el.tutPrev) {
      this.el.tutPrev.addEventListener("click", () => {
        if (this.tutorialStep > 0) {
          this.tutorialStep--;
          this._renderTutorialStep();
        }
      });
    }
    if (this.el.tutNext) {
      this.el.tutNext.addEventListener("click", () => {
        if (this.tutorialStep < 3) {
          this.tutorialStep++;
          this._renderTutorialStep();
        } else {
          this.closeTutorial();
        }
      });
    }
    if (this.el.tutSkip) {
      this.el.tutSkip.addEventListener("click", () => this.closeTutorial());
    }
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && this.tutorialOpen) this.closeTutorial();
    });
  }

  _onLanguageChanged() {
    applyDomI18n();
    this._syncAudioUI();
    this._syncIntroUI();
    if (this.mode === "lobby") {
      this._renderLobby();
    } else if (this.run) {
      this._syncHUD();
      this._syncBattleFtue();
      if (this.el.modal && this.el.modal.classList.contains("open") && this.el.modalAdBtn && this._pendingAdAction) {
        if (this._pendingAdAction.slot === "double_gold") {
          this.el.modalAdBtn.textContent = t("result.ad_double", { n: this._pendingAdAction.amount });
        } else if (this._pendingAdAction.slot === "revive") {
          this.el.modalAdBtn.textContent = t("result.ad_revive");
        }
      }
    }
    if (this.el.dailyModal && this.el.dailyModal.classList.contains("open")) {
      this._renderDailyModal();
    }
    if (this.tutorialOpen) {
      this._renderTutorialStep();
    }
  }

  async _runAdWithAudioLock(slot) {
    if (IglooAds.isShowing()) return { granted: false, provider: "busy", reason: "busy" };
    const prevRun = this.run;
    const prevPaused = prevRun ? Boolean(prevRun.paused) : false;
    if (prevRun && !prevRun.ended) prevRun.paused = true;
    const prevSfxMuted = Boolean(sfx.muted);
    const prevBgmMuted = Boolean(sfx.bgmMuted);
    sfx.muted = true;
    sfx.stopBgm();
    try {
      return await IglooAds.showRewarded(slot, { lang: getLang() });
    } finally {
      sfx.muted = prevSfxMuted;
      sfx.bgmMuted = prevBgmMuted;
      if (!prevBgmMuted && this.mode === "battle" && prevRun && !prevRun.ended) {
        sfx.startBgm();
      }
      if (prevRun && !prevRun.ended) {
        prevRun.paused = prevPaused;
      }
    }
  }

  async _handleModalAdAction() {
    const action = this._pendingAdAction;
    const btn = this.el.modalAdBtn;
    if (!action || !btn || btn.disabled || IglooAds.isShowing()) return;
    btn.disabled = true;
    const res = await this._runAdWithAudioLock(action.slot);
    if (!res?.granted) {
      btn.disabled = false;
      this._showToast(res?.reason === "no_fill" ? t("ad.no_fill") : t("ad.failed"));
      return;
    }
    if (action.slot === "double_gold") {
      if (this.lastResultDoubleClaimed) return;
      this.lastResultDoubleClaimed = true;
      this.save.goldFish += action.amount;
      persistSave(this.save);
      sfx.unlock();
      sfx.stageClear();
      if (this.el.modalGold) {
        this.el.modalGold.textContent = `+${action.amount * 2} 🌟 ${t("result.doubled_badge")}`;
      }
      btn.textContent = t("result.doubled_done");
      btn.disabled = true;
      this._pendingAdAction = null;
    } else if (action.slot === "revive") {
      this._pendingAdAction = null;
      this._reviveCurrentRun();
    }
  }

  _reviveCurrentRun() {
    const r = this.run;
    if (!r || r.revivedUsed) return false;
    r.revivedUsed = true;
    r.ended = false;
    r.paused = false;
    r.reviveInvulnTimer = 1.5;
    r.iglooHp = Math.max(1, Math.round(r.iglooMaxHp * 0.55));
    const pushX = WORLD.IGLOO_X + 260;
    for (const e of r.enemies) {
      if (e.hp > 0 && e.x < pushX) {
        e.x = Math.min(WORLD.SPAWN_ENEMY_X - 40, e.x + 170);
      }
    }
    this._castFreeBlizzard();
    if (this.el.modal) this.el.modal.classList.remove("open");
    this.shake = Math.max(this.shake, 7);
    this._addFloatText(WORLD.IGLOO_X + 20, WORLD.GROUND_Y - 140, isEn() ? "💖 REVIVED! 55% HP" : "💖 부활! 55% HP", "#4dabf7", true);
    this._showToast(t("ad.revived_toast"), 2.8);
    this._syncHUD();
    return true;
  }

  _syncAudioUI() {
    const sfxMuted = Boolean(sfx.muted);
    const bgmMuted = Boolean(sfx.bgmMuted);
    if (this.el.btnMute) {
      this.el.btnMute.textContent = sfxMuted ? "🔇" : "🔊";
      this.el.btnMute.setAttribute("aria-label", sfxMuted ? t("audio.sfx_on") : t("audio.sfx_off"));
    }
    if (this.el.btnBgmBattle) {
      this.el.btnBgmBattle.textContent = bgmMuted ? "🎵✕" : "🎵";
      this.el.btnBgmBattle.setAttribute("aria-label", bgmMuted ? t("audio.bgm_on") : t("audio.bgm_off"));
    }
    if (this.el.btnSfxLobby) {
      this.el.btnSfxLobby.innerHTML = `${sfxMuted ? "🔇" : "🔊"} <span class="nav-lbl">${sfxMuted ? "SFX OFF" : "SFX ON"}</span>`;
      this.el.btnSfxLobby.classList.toggle("muted", sfxMuted);
    }
    if (this.el.btnBgmLobby) {
      this.el.btnBgmLobby.innerHTML = `🎵 <span class="nav-lbl">${bgmMuted ? "BGM OFF" : "BGM ON"}</span>`;
      this.el.btnBgmLobby.classList.toggle("muted", bgmMuted);
    }
    if (this.el.btnSettingsSfx) {
      this.el.btnSettingsSfx.textContent = sfxMuted
        ? (isEn() ? "🔇 SFX OFF" : "🔇 효과음(SFX) OFF")
        : (isEn() ? "🔊 SFX ON" : "🔊 효과음(SFX) ON");
      this.el.btnSettingsSfx.classList.toggle("off", sfxMuted);
    }
    if (this.el.btnSettingsBgm) {
      this.el.btnSettingsBgm.textContent = bgmMuted
        ? (isEn() ? "🎵 BGM OFF" : "🎵 배경음(BGM) OFF")
        : (isEn() ? "🎵 BGM ON" : "🎵 배경음(BGM) ON");
      this.el.btnSettingsBgm.classList.toggle("off", bgmMuted);
    }
    if (this.el.btnSettingsLang) {
      this.el.btnSettingsLang.textContent = getLang() === "ko" ? "🇰🇷 한국어 / EN" : "🇺🇸 English / KO";
    }
    if (this.el.btnSettingsAnalytics) {
      const optOut = Boolean(window.IglooPulse?.isOptOut?.());
      this.el.btnSettingsAnalytics.textContent = optOut ? t("settings.analytics_off") : t("settings.analytics_on");
    }
    if (this.el.btnFxClassic) {
      this.el.btnFxClassic.textContent = this.fxConfig?.classicMode ? t("fx.classic_on") : t("fx.dream_on");
    }
    if (this.el.fxStageSelect && !this._isReleaseMode()) {
      const curVal = this.el.fxStageSelect.value;
      this.el.fxStageSelect.innerHTML = STAGES.map(
        (s) => `<option value="${s.stage}">Stage ${s.stage} · ${trStageSub(s)}</option>`
      ).join("");
      if (curVal) this.el.fxStageSelect.value = curVal;
    }
    this._syncIntroUI();
  }

  _syncIntroUI() {
    if (this.el.btnIntroLang) {
      this.el.btnIntroLang.textContent = isEn() ? "🌐 KO" : "🌐 EN";
    }
    if (this.el.btnIntroSfx) {
      this.el.btnIntroSfx.textContent = sfx.muted ? "🔇" : "🔊";
    }
    if (this.el.btnIntroPlay) {
      const best = this.save?.bestStage || 0;
      const nextStage = Math.min(STAGES.length, best + 1);
      this.el.btnIntroPlay.textContent = best > 0 ? t("intro.continue", { n: nextStage }) : t("intro.play");
    }
  }

  _setupIntro() {
    const intro = this.el.introScreen;
    if (!intro) return;
    let skipIntro = false;
    try {
      skipIntro = new URLSearchParams(window.location?.search || "").get("skipIntro") === "1";
    } catch (_) {}
    if (skipIntro) {
      intro.classList.add("hidden");
      return;
    }

    this._introOpen = true;
    this._syncIntroUI();
    this._startIntroSnow();

    if (this.el.btnIntroLang) {
      this.el.btnIntroLang.addEventListener("click", (e) => {
        e.stopPropagation();
        setLang(getLang() === "ko" ? "en" : "ko");
      });
    }
    if (this.el.btnIntroSfx) {
      this.el.btnIntroSfx.addEventListener("click", (e) => {
        e.stopPropagation();
        sfx.unlock();
        sfx.toggleSfx();
        this._syncAudioUI();
      });
    }
    if (this.el.btnIntroPlay) {
      this.el.btnIntroPlay.addEventListener("click", (e) => {
        e.stopPropagation();
        this._dismissIntro();
      });
    }
    intro.addEventListener("click", (e) => {
      if (e.target.closest("button")) return;
      this._dismissIntro();
    });
    window.addEventListener("keydown", (e) => {
      if (this._introOpen && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        this._dismissIntro();
      }
    });
  }

  _startIntroSnow() {
    const cv = this.el.introSnowCanvas;
    if (!cv || this.prefersReducedMotion) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.max(300, Math.round(window.innerWidth * dpr));
      cv.height = Math.max(240, Math.round(window.innerHeight * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    this._onIntroResize = resize;
    window.addEventListener("resize", resize);
    const flakes = Array.from({ length: 38 }, () => ({
      x: Math.random() * (window.innerWidth || 1000),
      y: Math.random() * (window.innerHeight || 700),
      r: 1.5 + Math.random() * 2.8,
      vy: 18 + Math.random() * 26,
      vx: -6 + Math.random() * 12,
      ph: Math.random() * Math.PI * 2,
      alpha: 0.45 + Math.random() * 0.45,
    }));
    let prev = 0;
    const tick = (ts) => {
      if (!this._introOpen) return;
      const dt = prev ? Math.min(0.05, (ts - prev) / 1000) : 0.016;
      prev = ts;
      const w = window.innerWidth || 1000;
      const h = window.innerHeight || 700;
      ctx.clearRect(0, 0, w, h);
      const tNow = ts * 0.001;
      for (const f of flakes) {
        f.y += f.vy * dt;
        f.x += (f.vx + Math.sin(tNow + f.ph) * 10) * dt;
        if (f.y > h + 8) {
          f.y = -8;
          f.x = Math.random() * w;
        }
        if (f.x < -8) f.x = w + 8;
        if (f.x > w + 8) f.x = -8;
        ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      this._introRaf = requestAnimationFrame(tick);
    };
    this._introRaf = requestAnimationFrame(tick);
  }

  _stopIntroSnow() {
    if (this._introRaf) {
      cancelAnimationFrame(this._introRaf);
      this._introRaf = null;
    }
    if (this._onIntroResize) {
      window.removeEventListener("resize", this._onIntroResize);
      this._onIntroResize = null;
    }
  }

  _dismissIntro() {
    if (!this._introOpen) return;
    this._introOpen = false;
    this._stopIntroSnow();
    sfx.unlock();
    sfx.stageClear();
    const intro = this.el.introScreen;
    if (!intro) return;
    intro.classList.add("leaving");
    setTimeout(() => {
      intro.classList.add("hidden");
      intro.classList.remove("leaving");
    }, 420);
  }

  _isReleaseMode() {
    return typeof document !== "undefined" && document.documentElement?.classList?.contains("release-mode");
  }

  _ensureDailyBonusReplays() {
    const today = getTodayDateKey();
    if (!this.save.dailyBonusReplays || typeof this.save.dailyBonusReplays !== "object") {
      this.save.dailyBonusReplays = { date: today, remaining: DAILY_BONUS_REPLAY_MAX };
    } else if (this.save.dailyBonusReplays.date !== today) {
      this.save.dailyBonusReplays = { date: today, remaining: DAILY_BONUS_REPLAY_MAX };
    }
    return this.save.dailyBonusReplays;
  }

  isStageCleared(stageNum) {
    return (
      (Array.isArray(this.save.clearedStages) && this.save.clearedStages.includes(stageNum)) ||
      stageNum <= (this.save.bestStage || 0)
    );
  }

  isHardStageCleared(stageNum) {
    return Array.isArray(this.save.hardClearedStages) && this.save.hardClearedStages.includes(stageNum);
  }

  _ensureDailyFresh() {
    const today = getTodayDateKey();
    if (!this.save.daily || typeof this.save.daily !== "object") {
      this.save.daily = { date: today, progress: {}, claimed: [], allClaimed: false };
    } else if (this.save.daily.date !== today) {
      this.save.daily = { date: today, progress: {}, claimed: [], allClaimed: false };
    }
    if (!this.save.attendance || typeof this.save.attendance !== "object") {
      this.save.attendance = { day: 0, lastDate: "", claimedToday: false, goldBorder: false, legendEmblem: false };
    } else {
      this.save.attendance.claimedToday = this.save.attendance.lastDate === today;
    }
  }

  _incDailyStat(stat, delta = 1) {
    this._ensureDailyFresh();
    if (!stat || delta <= 0) return;
    this.save.daily.progress[stat] = (this.save.daily.progress[stat] || 0) + delta;
  }

  _getClaimableDailySummary() {
    this._ensureDailyFresh();
    const today = getTodayDateKey();
    const missions = getDailyMissionsForDate(today);
    const prog = this.save.daily.progress || {};
    const claimed = this.save.daily.claimed || [];
    const claimableMissions = missions.filter((m) => (prog[m.stat] || 0) >= m.target && !claimed.includes(m.id));
    const allCompleted = missions.every((m) => (prog[m.stat] || 0) >= m.target);
    const allBonusReady = allCompleted && !this.save.daily.allClaimed;
    let missionGold = claimableMissions.reduce((acc, m) => acc + m.gold, 0);
    if (allBonusReady) missionGold += DAILY_ALL_CLEAR_BONUS;
    const attReady = !this.save.attendance.claimedToday;
    return {
      today,
      missions,
      claimableMissions,
      allBonusReady,
      missionCount: claimableMissions.length + (allBonusReady ? 1 : 0),
      missionGold,
      attReady,
      hasAnyDot: attReady || claimableMissions.length > 0 || allBonusReady,
    };
  }

  _claimDailyAllMissions() {
    const d = this._getClaimableDailySummary();
    if (d.missionCount <= 0) return 0;
    for (const m of d.claimableMissions) {
      if (!this.save.daily.claimed.includes(m.id)) {
        this.save.daily.claimed.push(m.id);
      }
    }
    if (d.allBonusReady) {
      this.save.daily.allClaimed = true;
    }
    this.save.goldFish += d.missionGold;
    persistSave(this.save);
    sfx.unlock();
    sfx.stageClear();
    return d.missionGold;
  }

  _claimAttendance() {
    this._ensureDailyFresh();
    if (this.save.attendance.claimedToday) return null;
    const idx = (this.save.attendance.day || 0) % ATTENDANCE_REWARDS.length;
    const rew = ATTENDANCE_REWARDS[idx];
    const today = getTodayDateKey();
    this.save.attendance.lastDate = today;
    this.save.attendance.lastClaimDate = today;
    this.save.attendance.lastRewardGold = rew.gold;
    this.save.attendance.claimedToday = true;
    this.save.attendance.day = (idx + 1) % ATTENDANCE_REWARDS.length;
    if (rew.visualUnlock === "goldBorder") this.save.attendance.goldBorder = true;
    if (rew.visualUnlock === "legendEmblem") {
      this.save.attendance.goldBorder = true;
      this.save.attendance.legendEmblem = true;
    }
    this.save.goldFish += rew.gold;
    persistSave(this.save);
    sfx.unlock();
    sfx.stageClear();
    return rew;
  }

  _openDailyModal(preferTab = null) {
    if (!this.el.dailyModal) return;
    if (preferTab) this.dailyTab = preferTab;
    else {
      const d = this._getClaimableDailySummary();
      this.dailyTab = d.attReady ? "att" : d.missionCount > 0 ? "missions" : this.dailyTab || "att";
    }
    this._renderDailyModal();
    this.el.dailyModal.classList.add("open");
  }

  _renderDailyModal() {
    if (!this.el.dailyModalBody) return;
    const d = this._getClaimableDailySummary();
    if (this.el.dailyTabAtt) this.el.dailyTabAtt.classList.toggle("active", this.dailyTab === "att");
    if (this.el.dailyTabMissions) this.el.dailyTabMissions.classList.toggle("active", this.dailyTab === "missions");

    const attIdx = (this.save.attendance.day || 0) % ATTENDANCE_REWARDS.length;
    const body = this.el.dailyModalBody;
    body.innerHTML = "";

    if (this.dailyTab === "att") {
      const grid = document.createElement("div");
      grid.className = "att-grid";
      ATTENDANCE_REWARDS.forEach((rew, idx) => {
        const claimed = d.attReady ? idx < attIdx : idx < (attIdx === 0 ? 7 : attIdx);
        const isCurrent = d.attReady && idx === attIdx;
        const card = document.createElement("div");
        card.className = `att-card${claimed ? " claimed" : ""}${isCurrent ? " current" : ""}`;
        card.innerHTML = `
          <span class="att-day">D${rew.day}</span>
          <span class="att-ico">${rew.icon}</span>
          <strong class="att-lbl">${trAttendanceLabel(rew)}</strong>
          <span class="att-state">${claimed ? t("daily.done") : isCurrent ? t("daily.today") : t("daily.wait")}</span>
        `;
        if (isCurrent) {
          card.addEventListener("click", () => {
            this._claimAttendance();
            this._renderDailyModal();
            this._renderLobby();
          });
        }
        grid.appendChild(card);
      });
      body.appendChild(grid);

      const today = getTodayDateKey();
      let attDoubleUsed = false;
      try {
        attDoubleUsed = localStorage.getItem(ATT_DOUBLE_DATE_KEY) === today;
      } catch (_) {}

      if (d.attReady) {
        const curRew = ATTENDANCE_REWARDS[attIdx];
        const row = document.createElement("div");
        row.className = "att-claim-row";

        const baseBtn = document.createElement("button");
        baseBtn.type = "button";
        baseBtn.className = "att-claim-main att-claim-base";
        baseBtn.textContent = `${t("daily.claim")} +${curRew.gold}🌟`;
        baseBtn.addEventListener("click", () => {
          this._claimAttendance();
          this._renderDailyModal();
          this._renderLobby();
        });

        const adBtn = document.createElement("button");
        adBtn.type = "button";
        adBtn.className = "att-claim-main att-claim-ad";
        adBtn.textContent = `${t("daily.claim_2x")} +${curRew.gold * 2}🌟`;
        if (attDoubleUsed) adBtn.disabled = true;
        adBtn.addEventListener("click", async () => {
          if (adBtn.disabled) return;
          adBtn.disabled = true;
          const res = await this._runAdWithAudioLock("double_att");
          if (!res?.granted) {
            adBtn.disabled = false;
            this._showToast(res?.reason === "no_fill" ? t("ad.no_fill") : t("ad.failed"));
            return;
          }
          const rew = this._claimAttendance();
          const extra = rew ? rew.gold : curRew.gold;
          this.save.goldFish += extra;
          try {
            localStorage.setItem(ATT_DOUBLE_DATE_KEY, today);
          } catch (_) {}
          persistSave(this.save);
          this._renderDailyModal();
          this._renderLobby();
        });

        row.appendChild(baseBtn);
        row.appendChild(adBtn);
        body.appendChild(row);
      } else if (
        this.save.attendance?.lastClaimDate === today &&
        !attDoubleUsed &&
        (this.save.attendance?.lastRewardGold || 0) > 0
      ) {
        const extra = this.save.attendance.lastRewardGold;
        const catchupBtn = document.createElement("button");
        catchupBtn.type = "button";
        catchupBtn.className = "att-claim-main att-claim-ad";
        catchupBtn.textContent = isEn() ? `📺 Claim +${extra}🌟 2x Bonus` : `📺 광고 보고 +${extra}🌟 2배 추가 수령`;
        catchupBtn.addEventListener("click", async () => {
          if (catchupBtn.disabled) return;
          catchupBtn.disabled = true;
          const res = await this._runAdWithAudioLock("double_att");
          if (!res?.granted) {
            catchupBtn.disabled = false;
            this._showToast(res?.reason === "no_fill" ? t("ad.no_fill") : t("ad.failed"));
            return;
          }
          this.save.goldFish += extra;
          try {
            localStorage.setItem(ATT_DOUBLE_DATE_KEY, today);
          } catch (_) {}
          persistSave(this.save);
          sfx.unlock();
          sfx.stageClear();
          this._renderDailyModal();
          this._renderLobby();
        });
        body.appendChild(catchupBtn);
      }

      const nextRew = ATTENDANCE_REWARDS[d.attReady ? (attIdx + 1) % 7 : attIdx];
      if (this.el.dailyTomorrowHint) {
        const nextLbl = trAttendanceLabel(nextRew);
        this.el.dailyTomorrowHint.textContent = d.attReady
          ? (isEn() ? `💡 Tomorrow's reward: D${nextRew.day} (${nextLbl})` : `💡 오늘 수령 후 내일 보상: D${nextRew.day} (${nextLbl})`)
          : (isEn() ? `✅ Claimed today · Tomorrow: D${nextRew.day} (${nextLbl})` : `✅ 오늘 출석 완료 · 내일 출석 보상: D${nextRew.day} (${nextLbl})`);
      }
    } else {
      const list = document.createElement("div");
      list.className = "daily-mission-list";
      const prog = this.save.daily.progress || {};
      const claimed = this.save.daily.claimed || [];
      d.missions.forEach((m) => {
        const cur = Math.min(m.target, prog[m.stat] || 0);
        const done = cur >= m.target;
        const isClaimed = claimed.includes(m.id);
        const tm = trDailyMission(m);
        const row = document.createElement("div");
        row.className = `daily-mission-row${done ? " done" : ""}${isClaimed ? " claimed" : ""}`;
        row.innerHTML = `
          <div>
            <strong>${m.icon} ${tm.name}</strong>
            <span>${tm.desc} (${cur}/${m.target})</span>
          </div>
          ${
            isClaimed
              ? `<em>${t("daily.claimed")}</em>`
              : done
                ? `<button class="ach-claim-btn" type="button">${t("daily.claim_short")} +${m.gold}🌟</button>`
                : `<em>🌟 ${m.gold}</em>`
          }
        `;
        const b = row.querySelector(".ach-claim-btn");
        if (b) {
          b.addEventListener("click", () => {
            this.save.daily.claimed.push(m.id);
            this.save.goldFish += m.gold;
            persistSave(this.save);
            sfx.unlock();
            sfx.stageClear();
            this._renderDailyModal();
            this._renderLobby();
          });
        }
        list.appendChild(row);
      });

      const allDone = d.missions.every((m) => (prog[m.stat] || 0) >= m.target);
      const bonusRow = document.createElement("div");
      bonusRow.className = `daily-mission-row bonus${allDone ? " done" : ""}${this.save.daily.allClaimed ? " claimed" : ""}`;
      bonusRow.innerHTML = `
        <div><strong>🎁 ${isEn() ? "All-Clear Bonus" : "일일 올클리어 보너스"}</strong><span>${isEn() ? "Complete all 3 missions" : "일일 미션 3종 모두 완료"}</span></div>
        ${
          this.save.daily.allClaimed
            ? `<em>${t("daily.claimed")}</em>`
            : allDone
              ? `<button class="ach-claim-btn" type="button">${t("daily.claim_short")} +${DAILY_ALL_CLEAR_BONUS}🌟</button>`
              : `<em>🌟 ${DAILY_ALL_CLEAR_BONUS}</em>`
        }
      `;
      const bb = bonusRow.querySelector(".ach-claim-btn");
      if (bb) {
        bb.addEventListener("click", () => {
          this.save.daily.allClaimed = true;
          this.save.goldFish += DAILY_ALL_CLEAR_BONUS;
          persistSave(this.save);
          sfx.unlock();
          sfx.stageClear();
          this._renderDailyModal();
          this._renderLobby();
        });
      }
      list.appendChild(bonusRow);
      body.appendChild(list);

      if (d.missionCount > 1) {
        const allBtn = document.createElement("button");
        allBtn.type = "button";
        allBtn.className = "att-claim-main";
        allBtn.textContent = isEn() ? `🎁 Claim All (+${d.missionGold}🌟)` : `🎁 일일 보상 모두 받기 (+${d.missionGold}🌟)`;
        allBtn.addEventListener("click", () => {
          this._claimDailyAllMissions();
          this._renderDailyModal();
          this._renderLobby();
        });
        body.appendChild(allBtn);
      }

      if (this.el.dailyTomorrowHint) {
        this.el.dailyTomorrowHint.textContent = isEn()
          ? "📅 Resets at 00:00 local time with 3 new daily missions."
          : "📅 매일 00:00(로컬 시간) 새로운 일일 미션 3종으로 초기화됩니다.";
      }
    }
  }

  _showOnceTip(tipKey, msg) {
    if (!this.save.ftue) this.save.ftue = { tipsSeen: [] };
    if (!Array.isArray(this.save.ftue.tipsSeen)) this.save.ftue.tipsSeen = [];
    if (this.save.ftue.tipsSeen.includes(tipKey)) return;
    this.save.ftue.tipsSeen.push(tipKey);
    persistSave(this.save);
    this._showToast(msg, 3.3);
  }

  openTutorial(fromBattle = false) {
    if (!this.el.tutOverlay) return;
    this.tutorialOpen = true;
    this.tutorialFromBattle = Boolean(fromBattle && this.mode === "battle" && this.run);
    this.tutorialStep = 0;
    if (this.tutorialFromBattle && this.run) {
      this.tutorialPrevPaused = Boolean(this.run.paused);
      this.run.paused = true;
    }
    this.el.tutOverlay.classList.remove("hidden");
    this._renderTutorialStep();
  }

  closeTutorial() {
    if (!this.tutorialOpen) return;
    this.tutorialOpen = false;
    if (this.el.tutOverlay) this.el.tutOverlay.classList.add("hidden");
    try {
      localStorage.setItem(TUTORIAL_KEY, "done");
    } catch (_) {}
    if (this.tutorialFromBattle && this.run && !this.run.ended) {
      this.run.paused = this.tutorialPrevPaused;
      this.tutorialFromBattle = false;
    }
  }

  _renderTutorialStep() {
    const rawPages = getGuidePages(getLang());
    const selectors = [
      this.mode === "battle" ? "#action-dock-wrap" : "#tab-stage-btn",
      this.mode === "battle" ? ".hud-hp-pill" : null,
      this.mode === "lobby" ? "#tab-relic-btn" : null,
      this.mode === "lobby" ? "#btn-daily-lobby" : null,
    ];
    const pages = rawPages.map((p, idx) => ({ ...p, selector: selectors[idx] || null }));

    const step = pages[this.tutorialStep] || pages[0];
    if (this.el.tutTabs) {
      this.el.tutTabs.innerHTML = pages
        .map((p, idx) => `<button class="tut-tab-btn${idx === this.tutorialStep ? " active" : ""}" data-page="${idx}" type="button">${p.tab}</button>`)
        .join("");
      this.el.tutTabs.querySelectorAll(".tut-tab-btn").forEach((b) => {
        b.addEventListener("click", () => {
          this.tutorialStep = Number(b.dataset.page) || 0;
          this._renderTutorialStep();
        });
      });
    }
    this.el.tutStepBadge.textContent = `${this.tutorialStep + 1} / ${pages.length}`;
    this.el.tutTitle.textContent = step.title;
    this.el.tutBody.innerHTML = step.body;
    this.el.tutDots.innerHTML = pages
      .map((_, i) => `<span class="tut-dot${i === this.tutorialStep ? " active" : ""}"></span>`)
      .join("");
    this.el.tutPrev.classList.toggle("hidden", this.tutorialStep === 0);
    this.el.tutNext.textContent = this.tutorialStep === pages.length - 1 ? t("tut.done") : t("tut.next");
    this._positionTutorialSpotlight(step.selector);
  }

  _positionTutorialSpotlight(selector) {
    const spot = this.el.tutSpotlight;
    const overlay = this.el.tutOverlay;
    if (!spot) return;
    const el = selector ? document.querySelector(selector) : null;
    if (!el) {
      spot.classList.add("hidden");
      if (overlay) {
        overlay.classList.remove("align-top", "align-bottom");
      }
      return;
    }
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      spot.classList.add("hidden");
      if (overlay) {
        overlay.classList.remove("align-top", "align-bottom");
      }
      return;
    }
    const pad = 4;
    const vw = window.innerWidth || WORLD.WIDTH;
    const vh = window.innerHeight || WORLD.HEIGHT;
    const top = Math.max(2, rect.top - pad);
    const left = Math.max(2, rect.left - pad);
    const width = Math.min(vw - left - 2, rect.width + pad * 2);
    const height = Math.min(vh - top - 2, rect.height + pad * 2);
    spot.style.top = `${top}px`;
    spot.style.left = `${left}px`;
    spot.style.width = `${Math.max(16, width)}px`;
    spot.style.height = `${Math.max(16, height)}px`;
    spot.classList.remove("hidden");
    if (overlay) {
      const targetCenterY = rect.top + rect.height * 0.5;
      const fullViewport = rect.height > vh * 0.72;
      if (fullViewport) {
        overlay.classList.remove("align-top", "align-bottom");
      } else if (targetCenterY < vh * 0.45) {
        overlay.classList.remove("align-top");
        overlay.classList.add("align-bottom");
      } else {
        overlay.classList.remove("align-bottom");
        overlay.classList.add("align-top");
      }
    }
  }

  _setupCanvas() {
    const vp = this.el.stageViewport;
    const rect = vp ? vp.getBoundingClientRect() : null;
    const cssW = Math.max(300, Math.round(rect && rect.width > 0 ? rect.width : window.innerWidth || WORLD.WIDTH));
    const cssH = Math.max(220, Math.round(rect && rect.height > 0 ? rect.height : window.innerHeight || WORLD.HEIGHT));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.el.canvas.width = Math.round(cssW * dpr);
    this.el.canvas.height = Math.round(cssH * dpr);

    // Compute world-to-screen mapping:
    // Show full 0..1000 battlefield across both landscape and portrait so Igloo + Boss charging remain visible simultaneously.
    const dockRect = this.el.actionDockWrap ? this.el.actionDockWrap.getBoundingClientRect() : null;
    const isPortrait = cssH > cssW * 1.15;
    const bottomOverlayH =
      dockRect && dockRect.height > 0
        ? Math.min(cssH * 0.36, dockRect.height)
        : isPortrait
          ? 236
          : 88;

    const visibleW = WORLD.WIDTH;
    const horizPad = isPortrait ? 8 : 0;
    const scale = isPortrait
      ? Math.max(0.32, (cssW - horizPad) / WORLD.WIDTH)
      : Math.min(cssW / WORLD.WIDTH, Math.max(0.32, (cssH - bottomOverlayH) / 355));
    const offsetX = (cssW - WORLD.WIDTH * scale) * 0.5;
    const topHudReserve = isPortrait ? 88 : 0;
    const playBandH = Math.max(180, cssH - bottomOverlayH - topHudReserve);
    const targetGroundScreenY = isPortrait
      ? topHudReserve + playBandH * 0.72
      : cssH - bottomOverlayH - Math.max(10, 14 * scale);
    const offsetY = targetGroundScreenY - (WORLD.GROUND_Y + 26) * scale;

    this.view = { cssW, cssH, dpr, scale, offsetX, offsetY, isPortrait, visibleW };

    // Build static scenery once per chapter at 2x resolution for crisp rendering
    const bgDpr = Math.min(2, Math.max(1.5, dpr));
    const chId = this.run?.chapterId || Math.floor((this.selectedStageIdx || 0) / 6) + 1;
    if (this.staticBgCanvas.width !== WORLD.WIDTH * bgDpr || this.staticBgChapter !== chId) {
      this.staticBgCanvas.width = WORLD.WIDTH * bgDpr;
      this.staticBgCanvas.height = WORLD.HEIGHT * bgDpr;
      this.staticBgChapter = chId;
      this._buildStaticScenery(bgDpr, chId);
    }
  }

  _ensureChapterBg(chapterId = 1) {
    const ch = chapterId || 1;
    if (this.staticBgChapter === ch && this.staticBgCanvas.width > 0) return;
    const dpr = Math.min(2, Math.max(1.5, this.view?.dpr || 1.5));
    this.staticBgCanvas.width = WORLD.WIDTH * dpr;
    this.staticBgCanvas.height = WORLD.HEIGHT * dpr;
    this.staticBgChapter = ch;
    this._buildStaticScenery(dpr, ch);
  }

  _buildStaticScenery(dpr = 1, chapterId = 1) {
    const env = getChapterEnv(chapterId);
    const sctx = this.staticBgCanvas.getContext("2d");
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 1. Chapter-themed arctic sky with horizon glow
    const sky = sctx.createLinearGradient(0, 0, 0, WORLD.GROUND_Y - 12);
    sky.addColorStop(0, env.skyTop);
    sky.addColorStop(0.35, env.skyMid);
    sky.addColorStop(0.65, env.skyLow);
    sky.addColorStop(0.86, env.skyGlow);
    sky.addColorStop(1, env.horizon);
    sctx.fillStyle = sky;
    sctx.fillRect(0, 0, WORLD.WIDTH, WORLD.HEIGHT);

    // Crisp twinkling stars in upper sky (brighter in darker chapters)
    const starBoost = chapterId >= 4 ? 0.25 : 0;
    for (let i = 0; i < 32; i++) {
      const sx = ((i * 173 + 47) % (WORLD.WIDTH - 24)) + 12;
      const sy = ((i * 59 + 19) % 138) + 10;
      const sr = i % 5 === 0 ? 1.8 : i % 2 === 0 ? 1.2 : 0.85;
      sctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.95, 0.35 + starBoost + (i % 4) * 0.14)})`;
      sctx.beginPath();
      sctx.arc(sx, sy, sr, 0, Math.PI * 2);
      sctx.fill();
    }

    // 2. Far misty chapter-tinted ridge silhouette
    sctx.fillStyle = env.ridgeFar;
    sctx.beginPath();
    sctx.moveTo(0, 340);
    sctx.lineTo(48, 256);
    sctx.lineTo(106, 286);
    sctx.lineTo(188, 212);
    sctx.lineTo(265, 268);
    sctx.lineTo(352, 232);
    sctx.lineTo(438, 276);
    sctx.lineTo(525, 240);
    sctx.lineTo(618, 284);
    sctx.lineTo(718, 248);
    sctx.lineTo(800, 290);
    sctx.lineTo(800, WORLD.GROUND_Y);
    sctx.lineTo(0, WORLD.GROUND_Y);
    sctx.closePath();
    sctx.fill();

    // 3. Mid-ground faceted cel-shaded snow mountain range
    const drawFacetedRidge = (pts, shadePolys) => {
      sctx.fillStyle = env.snowTop;
      sctx.beginPath();
      sctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) sctx.lineTo(pts[i][0], pts[i][1]);
      sctx.closePath();
      sctx.fill();

      for (const poly of shadePolys) {
        sctx.fillStyle = poly.col || "#bedaf4";
        sctx.beginPath();
        sctx.moveTo(poly.pts[0][0], poly.pts[0][1]);
        for (let i = 1; i < poly.pts.length; i++) sctx.lineTo(poly.pts[i][0], poly.pts[i][1]);
        sctx.closePath();
        sctx.fill();
      }

      sctx.strokeStyle = "rgba(92, 130, 170, 0.65)";
      sctx.lineWidth = 1.9;
      sctx.lineJoin = "round";
      sctx.beginPath();
      sctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length - 2; i++) sctx.lineTo(pts[i][0], pts[i][1]);
      sctx.stroke();
    };

    drawFacetedRidge(
      [
        [-8, 345],
        [32, 206],
        [56, 224],
        [116, 122],
        [192, 214],
        [244, 198],
        [314, 244],
        [374, 194],
        [456, 266],
        [538, 222],
        [635, 294],
        [705, 268],
        [755, 345],
        [-8, 345],
      ],
      [
        {
          col: "#c2ddf5",
          pts: [
            [116, 122],
            [192, 214],
            [244, 198],
            [260, 345],
            [102, 345],
            [126, 208],
          ],
        },
        {
          col: "#a8cceb",
          pts: [
            [32, 206],
            [56, 224],
            [72, 345],
            [14, 345],
          ],
        },
        {
          col: "#c6e0f7",
          pts: [
            [374, 194],
            [456, 266],
            [474, 345],
            [358, 345],
            [382, 256],
          ],
        },
        {
          col: "#c9e1f6",
          pts: [
            [538, 222],
            [635, 294],
            [642, 345],
            [522, 345],
          ],
        },
      ]
    );

    sctx.strokeStyle = "rgba(116, 152, 190, 0.45)";
    sctx.lineWidth = 1.4;
    sctx.beginPath();
    sctx.moveTo(116, 122);
    sctx.lineTo(126, 208);
    sctx.lineTo(102, 265);
    sctx.moveTo(374, 194);
    sctx.lineTo(382, 256);
    sctx.lineTo(358, 315);
    sctx.stroke();

    // 4. Right-side stepped tabular glacier cliffs
    sctx.fillStyle = "#d9ecfd";
    sctx.beginPath();
    sctx.moveTo(618, 340);
    sctx.lineTo(648, 272);
    sctx.lineTo(754, 264);
    sctx.lineTo(766, 340);
    sctx.closePath();
    sctx.fill();
    sctx.fillStyle = "#b1d8f6";
    sctx.beginPath();
    sctx.moveTo(648, 272);
    sctx.lineTo(662, 340);
    sctx.lineTo(766, 340);
    sctx.lineTo(754, 264);
    sctx.closePath();
    sctx.fill();

    sctx.fillStyle = "#f4faff";
    sctx.beginPath();
    sctx.moveTo(726, 340);
    sctx.lineTo(754, 206);
    sctx.lineTo(874, 192);
    sctx.lineTo(938, 214);
    sctx.lineTo(1000, 198);
    sctx.lineTo(1000, 345);
    sctx.closePath();
    sctx.fill();

    sctx.fillStyle = "#bce0fa";
    sctx.beginPath();
    sctx.moveTo(754, 206);
    sctx.lineTo(780, 216);
    sctx.lineTo(790, 342);
    sctx.lineTo(726, 342);
    sctx.closePath();
    sctx.fill();

    sctx.fillStyle = "#a3d1f5";
    sctx.beginPath();
    sctx.moveTo(780, 216);
    sctx.lineTo(874, 210);
    sctx.lineTo(918, 232);
    sctx.lineTo(1000, 224);
    sctx.lineTo(1000, 345);
    sctx.lineTo(790, 345);
    sctx.closePath();
    sctx.fill();

    sctx.fillStyle = "#8cc2ee";
    sctx.beginPath();
    sctx.moveTo(862, 212);
    sctx.lineTo(892, 224);
    sctx.lineTo(892, 345);
    sctx.lineTo(855, 345);
    sctx.closePath();
    sctx.fill();

    sctx.strokeStyle = "rgba(88, 128, 170, 0.72)";
    sctx.lineWidth = 2;
    sctx.lineJoin = "round";
    sctx.beginPath();
    sctx.moveTo(618, 340);
    sctx.lineTo(648, 272);
    sctx.lineTo(746, 264);
    sctx.moveTo(726, 340);
    sctx.lineTo(754, 206);
    sctx.lineTo(874, 192);
    sctx.lineTo(938, 214);
    sctx.lineTo(1000, 198);
    sctx.stroke();

    sctx.strokeStyle = "rgba(88, 128, 170, 0.45)";
    sctx.lineWidth = 1.4;
    sctx.beginPath();
    sctx.moveTo(754, 206);
    sctx.lineTo(780, 216);
    sctx.lineTo(874, 210);
    sctx.lineTo(918, 232);
    sctx.lineTo(1000, 224);
    sctx.moveTo(822, 214);
    sctx.lineTo(818, 336);
    sctx.moveTo(886, 222);
    sctx.lineTo(889, 338);
    sctx.moveTo(954, 228);
    sctx.lineTo(950, 336);
    sctx.stroke();

    // 5. Curved arctic cove on the right
    const sea = sctx.createLinearGradient(735, 338, WORLD.WIDTH, WORLD.HEIGHT);
    sea.addColorStop(0, env.seaTop);
    sea.addColorStop(0.42, env.seaMid);
    sea.addColorStop(1, env.seaBot);
    sctx.fillStyle = sea;
    sctx.beginPath();
    sctx.moveTo(720, 338);
    sctx.lineTo(WORLD.WIDTH, 336);
    sctx.lineTo(WORLD.WIDTH, WORLD.HEIGHT);
    sctx.lineTo(705, WORLD.HEIGHT);
    sctx.closePath();
    sctx.fill();

    sctx.strokeStyle = "rgba(218, 244, 255, 0.45)";
    sctx.lineWidth = 1.6;
    sctx.beginPath();
    sctx.moveTo(778, 356);
    sctx.quadraticCurveTo(885, 349, 995, 358);
    sctx.stroke();

    // 6. Scalloped S-curve snow cliff shoreline
    sctx.fillStyle = env.seaTop;
    sctx.beginPath();
    sctx.moveTo(728, 338);
    sctx.bezierCurveTo(796, 346, 796, 366, 756, 384);
    sctx.bezierCurveTo(726, 398, 764, 424, 838, 434);
    sctx.quadraticCurveTo(918, 444, 1000, 434);
    sctx.lineTo(1000, 452);
    sctx.quadraticCurveTo(912, 462, 830, 450);
    sctx.bezierCurveTo(748, 438, 710, 408, 744, 392);
    sctx.bezierCurveTo(784, 374, 780, 358, 720, 350);
    sctx.closePath();
    sctx.fill();

    const snow = sctx.createLinearGradient(0, WORLD.GROUND_Y - 56, 0, WORLD.HEIGHT);
    snow.addColorStop(0, env.snowTop);
    snow.addColorStop(0.45, env.snowTop);
    snow.addColorStop(1, env.snowBot);
    sctx.fillStyle = snow;
    sctx.beginPath();
    sctx.moveTo(0, 340);
    sctx.quadraticCurveTo(380, 326, 728, 338);
    sctx.bezierCurveTo(796, 346, 796, 366, 756, 384);
    sctx.bezierCurveTo(726, 398, 764, 424, 838, 434);
    sctx.quadraticCurveTo(918, 444, 1000, 434);
    sctx.lineTo(WORLD.WIDTH, WORLD.HEIGHT);
    sctx.lineTo(0, WORLD.HEIGHT);
    sctx.closePath();
    sctx.fill();

    sctx.fillStyle = "rgba(186, 218, 245, 0.34)";
    sctx.beginPath();
    sctx.moveTo(155, 412);
    sctx.quadraticCurveTo(445, 398, 745, 414);
    sctx.quadraticCurveTo(510, 436, 155, 428);
    sctx.closePath();
    sctx.fill();

    sctx.strokeStyle = "rgba(130, 174, 214, 0.38)";
    sctx.lineWidth = 1.6;
    sctx.beginPath();
    sctx.moveTo(180, 384);
    sctx.quadraticCurveTo(410, 375, 675, 388);
    sctx.moveTo(220, 444);
    sctx.quadraticCurveTo(520, 435, 810, 456);
    sctx.stroke();

    for (let fx = 232; fx <= 685; fx += 32) {
      const fy = WORLD.GROUND_Y + 18 + Math.sin(fx * 0.08) * 8;
      sctx.fillStyle = "rgba(148, 190, 226, 0.35)";
      sctx.beginPath();
      sctx.ellipse(fx, fy, 4.5, 2.1, 0.1, 0, Math.PI * 2);
      sctx.fill();
    }

    sctx.strokeStyle = "rgba(90, 130, 172, 0.65)";
    sctx.lineWidth = 2.1;
    sctx.beginPath();
    sctx.moveTo(0, 340);
    sctx.quadraticCurveTo(380, 326, 728, 338);
    sctx.bezierCurveTo(796, 346, 796, 366, 756, 384);
    sctx.bezierCurveTo(726, 398, 764, 424, 838, 434);
    sctx.quadraticCurveTo(918, 444, 1000, 434);
    sctx.stroke();
  }

  _loadSprites() {
    // Lobby startup loads ONLY core hero images (<0.3MB); unit sheets & VFX lazy-load per stage.
    const lobbyManifest = {
      igloo: "./assets/igloo.webp",
      p_emperor: "./assets/penguin_emperor.webp",
    };
    const ver = "9p9";
    let loaded = 0;
    const keys = Object.keys(lobbyManifest);
    keys.forEach((key) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = img.onerror = () => {
        loaded++;
        if (loaded >= keys.length) this.spritesLoaded = true;
      };
      img.src = `${lobbyManifest[key]}?v=${ver}`;
      this.sprites[key] = img;
    });
  }

  _touchAnimSheetLru(sheetKey) {
    const idx = this._animSheetLru.indexOf(sheetKey);
    if (idx >= 0) this._animSheetLru.splice(idx, 1);
    this._animSheetLru.push(sheetKey);
    const maxEnemySheets = 48;
    let enemyCount = this._animSheetLru.filter((k) => k.startsWith("s_")).length;
    for (let i = 0; i < this._animSheetLru.length && enemyCount > maxEnemySheets; ) {
      const k = this._animSheetLru[i];
      if (!k.startsWith("s_")) {
        i++;
        continue;
      }
      const unitKey = k.replace(/_(walk|atk|aoe)$/, "");
      if (this._activeUnitKeys && this._activeUnitKeys.has(unitKey)) {
        i++;
        continue;
      }
      const oldImg = this.animSheets[k];
      if (oldImg) {
        oldImg.src = "";
        delete this.animSheets[k];
      }
      this._animSheetLru.splice(i, 1);
      enemyCount--;
    }
  }

  _ensureUnitAssets(unitKeys = [], { lowPriority = false } = {}) {
    const ver = "9p9";
    const tasks = [];

    for (const uk of unitKeys) {
      if (!uk) continue;
      const isEnemy = uk.startsWith("s_");
      const rawId = uk.slice(2);
      const def = isEnemy ? ENEMY_TYPES[rawId] : PENGUIN_TYPES[rawId];
      if (def && !this.sprites[uk]) {
        const sp = new Image();
        sp.decoding = "async";
        if (lowPriority && "fetchPriority" in sp) sp.fetchPriority = "low";
        tasks.push(
          new Promise((resolve) => {
            const done = () => {
              if (typeof sp.decode === "function") sp.decode().catch(() => {}).finally(resolve);
              else resolve();
            };
            sp.onload = done;
            sp.onerror = resolve;
          })
        );
        sp.src = `${def.sprite}?v=${ver}`;
        this.sprites[uk] = sp;
      }
      const actions = isEnemy ? ["walk", "atk", "aoe"] : ["walk", "atk"];
      for (const act of actions) {
        const sk = `${uk}_${act}`;
        if (this.animSheets[sk]) {
          this._touchAnimSheetLru(sk);
          continue;
        }
        const img = new Image();
        img.decoding = "async";
        if (lowPriority && "fetchPriority" in img) img.fetchPriority = "low";
        tasks.push(
          new Promise((resolve) => {
            const done = () => {
              if (typeof img.decode === "function") img.decode().catch(() => {}).finally(resolve);
              else resolve();
            };
            img.onload = done;
            img.onerror = resolve;
          })
        );
        img.src = `./assets/anim/sheets/${sk}.webp?v=${ver}`;
        this.animSheets[sk] = img;
        this._touchAnimSheetLru(sk);
      }
    }
    return Promise.all(tasks);
  }

  _collectStageAssets(stageIdx, unlockLv = 0) {
    const st = STAGES[stageIdx];
    const unitKeys = [];
    const fxKinds = [];
    if (!st) return { unitKeys, fxKinds };
    const allyCount = Math.min(PENGUIN_ORDER.length, Math.max(2, (unlockLv || 0) + 2));
    for (let i = 0; i < allyCount; i++) {
      unitKeys.push(`p_${PENGUIN_ORDER[i]}`);
    }
    const enemyIds = new Set(Object.keys(st.waves || {}));
    const bosses = st.stageBosses || (st.stageBoss ? [st.stageBoss] : []);
    for (const b of bosses) {
      if (!b?.typeId) continue;
      enemyIds.add(b.typeId);
      const sk = BOSS_AOE_SKILLS[b.typeId];
      if (sk?.fxKind) fxKinds.push(sk.fxKind);
      if (sk?.summon) enemyIds.add(sk.summon);
    }
    for (const eid of enemyIds) {
      unitKeys.push(`s_${eid}`);
    }
    return { unitKeys, fxKinds };
  }

  _ensureStageAssets(stageIdx, { lowPriority = false } = {}) {
    const unlockLv = this.run?.inUpgrades?.unlock || 0;
    const { unitKeys, fxKinds } = this._collectStageAssets(stageIdx, unlockLv);
    if (!lowPriority) {
      this._activeUnitKeys = new Set(unitKeys);
    }
    return Promise.all([this._ensureUnitAssets(unitKeys, { lowPriority }), ensureVfxKinds(fxKinds, "9p9")]);
  }

  _scheduleNextStagePrefetch(stageIdx) {
    const nextIdx = stageIdx + 1;
    if (nextIdx >= STAGES.length || this._prefetchedStages.has(nextIdx)) return;
    this._prefetchedStages.add(nextIdx);
    const runPrefetch = () => {
      this._ensureStageAssets(nextIdx, { lowPriority: true }).catch(() => {});
    };
    if (typeof requestIdleCallback === "function") {
      requestIdleCallback(runPrefetch, { timeout: 3500 });
    } else {
      setTimeout(runPrefetch, 2500);
    }
  }

  // ==================== LOBBY (META UPGRADES) ====================

  goLobby() {
    this.mode = "lobby";
    this.run = null;
    sfx.stopBgm();
    if (this.el.ftueDim) this.el.ftueDim.classList.add("hidden");
    if (this.el.ftueBanner) this.el.ftueBanner.classList.add("hidden");
    if (this.el.btnBlizzard) this.el.btnBlizzard.classList.remove("ftue-pulse");
    this.selectedStageIdx = Math.min(STAGES.length - 1, this.save.bestStage || 0);
    this.selectedChapter = Math.floor(this.selectedStageIdx / 6);
    this.el.battleScreen.classList.add("hidden");
    this.el.lobbyScreen.classList.remove("hidden");
    this._renderLobby();
    // Popup traffic control: only auto-open 7-Day Attendance on Stage 2+ / 2nd+ session
    this._ensureDailyFresh();
    if (this.save.clears >= 2 && !this.save.attendance.claimedToday && !this.autoDailyOpenedThisSession) {
      this.autoDailyOpenedThisSession = true;
      this._openDailyModal("att");
    }
  }

  _hasRelic(id) {
    if (this.run && Array.isArray(this.run.relics)) {
      return this.run.relics.includes(id);
    }
    return Array.isArray(this.save.equippedRelics) && this.save.equippedRelics.includes(id);
  }

  _hasBlessing(id) {
    return Boolean(this.run && Array.isArray(this.run.blessings) && this.run.blessings.includes(id));
  }

  _getClaimableSummary() {
    const s = this.save;
    const totalStars = countTotalStars(s);
    const milestones = STAR_MILESTONES.filter(
      (m) => totalStars >= m.stars && !(s.claimedStarMilestones || []).includes(m.stars)
    );
    const achievements = ACHIEVEMENTS.filter(
      (a) => a.check(s) && !(s.claimedAchievements || []).includes(a.id)
    );
    const codex = (s.encounteredEnemies || []).filter(
      (id) => ENEMY_TYPES[id] && !(s.claimedCodex || []).includes(id)
    );
    let gold = 0;
    for (const m of milestones) gold += m.gold;
    for (const a of achievements) gold += a.gold;
    for (const c of codex) gold += getCodexEnemyReward(c);
    return {
      totalStars,
      milestones,
      achievements,
      codex,
      count: milestones.length + achievements.length + codex.length,
      gold,
    };
  }

  _claimAllRewards() {
    const c = this._getClaimableSummary();
    if (c.count <= 0) return;
    sfx.unlock();
    sfx.stageClear();
    for (const m of c.milestones) {
      if (!this.save.claimedStarMilestones.includes(m.stars)) {
        this.save.claimedStarMilestones.push(m.stars);
      }
    }
    for (const a of c.achievements) {
      if (!this.save.claimedAchievements.includes(a.id)) {
        this.save.claimedAchievements.push(a.id);
      }
    }
    for (const id of c.codex) {
      if (!this.save.claimedCodex.includes(id)) {
        this.save.claimedCodex.push(id);
      }
    }
    this.save.goldFish += c.gold;
    persistSave(this.save);
    this._renderLobby();
  }

  _renderLobby() {
    this._ensureDailyFresh();
    this.el.lobbyGold.textContent = this.save.goldFish.toLocaleString();
    const stBest =
      this.save.bestStage > 0 ? `St.${this.save.bestStage}/${STAGES.length}` : isEn() ? "New" : "도전 전";
    const hardCnt = (this.save.hardClearedStages || []).length;
    const hardBest = hardCnt > 0 ? ` · 💀${hardCnt}/36` : "";
    const endBest = this.save.endlessBestWave > 0 ? ` · ♾️W.${this.save.endlessBestWave}` : "";
    this.el.lobbyBest.textContent = `${stBest}${hardBest}${endBest}`;
    this._syncAudioUI();

    const dailySum = this._getClaimableDailySummary();
    if (this.el.dailyNavDot) {
      this.el.dailyNavDot.classList.toggle("hidden", !dailySum.hasAnyDot);
    }
    if (this.el.heroBanner) {
      this.el.heroBanner.classList.toggle("attendance-gold-border", Boolean(this.save.attendance?.goldBorder));
    }
    if (this.el.heroEmblemBadge) {
      this.el.heroEmblemBadge.classList.toggle("hidden", !this.save.attendance?.legendEmblem);
    }

    const isHardMode = this.selectedDifficulty === "hard";
    const maxUnlockedStage = Math.min(STAGES.length, (this.save.bestStage || 0) + 1);
    const frontierIdx = maxUnlockedStage - 1;
    if (!isHardMode && this.selectedStageIdx > frontierIdx) this.selectedStageIdx = frontierIdx;
    if (this.selectedStageIdx < 0) this.selectedStageIdx = 0;

    const selChId = (this.selectedChapter || 0) + 1;
    const selChStart = (selChId - 1) * 6 + 1;
    if (isHardMode && isHardChapterUnlocked(this.save, selChId)) {
      const curSt = STAGES[this.selectedStageIdx] || STAGES[0];
      const inCurCh = curSt.stage >= selChStart && curSt.stage <= selChStart + 5;
      const curUnlocked = inCurCh && (curSt.stage === selChStart || this.isHardStageCleared(curSt.stage - 1));
      if (!curUnlocked) {
        const frontierHard = Array.from({ length: 6 }, (_, k) => selChStart + k).find(
          (n) => (n === selChStart || this.isHardStageCleared(n - 1)) && !this.isHardStageCleared(n)
        );
        this.selectedStageIdx = (frontierHard || selChStart) - 1;
      }
    }

    const selStage = STAGES[this.selectedStageIdx] || STAGES[0];
    const effChId = Math.floor(this.selectedStageIdx / 6) + 1;
    const effChStart = (effChId - 1) * 6 + 1;
    const selHardUnlocked =
      isHardChapterUnlocked(this.save, effChId) &&
      (selStage.stage === effChStart || this.isHardStageCleared(selStage.stage - 1));
    const selSub = trStageSub(selStage);
    if (isHardMode) {
      this.el.startBtn.disabled = !selHardUnlocked;
      this.el.startBtn.textContent = selHardUnlocked
        ? isEn()
          ? `💀 Hard St.${selStage.stage} Go! · ${selSub}`
          : `💀 Hard St.${selStage.stage} 출격! · ${selSub}`
        : isEn()
          ? `🔒 Clear Ch.${effChId} (St.${effChId * 6}) first`
          : `🔒 보통 Ch.${effChId} (St.${effChId * 6}) 클리어 후 해금`;
    } else {
      this.el.startBtn.disabled = false;
      const isFrontier = this.save.bestStage > 0 && selStage.stage === maxUnlockedStage;
      this.el.startBtn.textContent = isFrontier
        ? isEn()
          ? `🐧 Stage ${selStage.stage} Resume! · ${selSub}`
          : `🐧 Stage ${selStage.stage} 이어하기! · ${selSub}`
        : isEn()
          ? `🐧 Stage ${selStage.stage} Battle! · ${selSub}`
          : `🐧 Stage ${selStage.stage} 출격! · ${selSub}`;
    }

    const claim = this._getClaimableSummary();
    if (this.el.tabRelicDot) {
      this.el.tabRelicDot.classList.toggle("hidden", claim.count === 0);
    }

    // Post-Stage-1 single non-blocking coachmark on Core Meta tab
    const showMetaCoach =
      this.save.bestStage >= 1 && !this.save.ftue?.lobbyMetaDone && this.save.goldFish >= 10;
    if (this.el.tabCoreBtn) {
      this.el.tabCoreBtn.classList.toggle("ftue-pulse", Boolean(showMetaCoach && this.lobbyTab !== "core"));
    }

    this.el.tabStageBtn.classList.toggle("active", this.lobbyTab === "stages");
    this.el.tabCoreBtn.classList.toggle("active", this.lobbyTab === "core");
    this.el.tabProbBtn.classList.toggle("active", this.lobbyTab === "prob");
    if (this.el.tabRelicBtn) {
      this.el.tabRelicBtn.classList.toggle("active", this.lobbyTab === "relics");
    }

    const box = this.el.metaList;
    box.innerHTML = "";

    if (this.lobbyTab === "stages") {
      box.className = "stage-selector-wrap";

      if (showMetaCoach) {
        const coach = document.createElement("div");
        coach.className = "lobby-ftue-pill";
        coach.innerHTML = isEn()
          ? `<span>🌟 Use ${this.save.goldFish} Gold Fish in <strong>[⚡ Upgrade]</strong>!</span>`
          : `<span>🌟 황금 생선 ${this.save.goldFish}개로 <strong>[⚡ 영구강화]</strong>를 올려보세요!</span>`;
        coach.addEventListener("click", () => {
          this.lobbyTab = "core";
          this._renderLobby();
        });
        box.appendChild(coach);
      }

      // Compact top hub: Difficulty toggle + combined 216★ Star milestone summary bar
      const normStars = countModeStars(this.save, false);
      const hardStars = countModeStars(this.save, true);
      const topHub = document.createElement("div");
      topHub.className = "stage-top-hub";

      const diffRow = document.createElement("div");
      diffRow.className = "diff-toggle-row";
      diffRow.innerHTML = `
        <button id="btn-diff-normal" class="diff-btn${!isHardMode ? " active" : ""}" type="button">${t("mode.normal")} (${normStars}/108★)</button>
        <button id="btn-diff-hard" class="diff-btn hard${isHardMode ? " active" : ""}" type="button">${t("mode.hard")} (${hardStars}/108★)</button>
      `;
      diffRow.querySelector("#btn-diff-normal").addEventListener("click", () => {
        this.selectedDifficulty = "normal";
        this.save.difficulty = "normal";
        this.selectedStageIdx = frontierIdx;
        this.selectedChapter = Math.floor(this.selectedStageIdx / 6);
        persistSave(this.save);
        this._renderLobby();
      });
      diffRow.querySelector("#btn-diff-hard").addEventListener("click", () => {
        this.selectedDifficulty = "hard";
        this.save.difficulty = "hard";
        const chId = this.selectedChapter + 1;
        if (isHardChapterUnlocked(this.save, chId)) {
          const ch = CHAPTERS[this.selectedChapter] || CHAPTERS[0];
          const firstOpen = Array.from({ length: 6 }, (_, k) => ch.start + k).find(
            (n) => (n === ch.start || this.isHardStageCleared(n - 1)) && !this.isHardStageCleared(n)
          );
          this.selectedStageIdx = (firstOpen || ch.start) - 1;
        }
        persistSave(this.save);
        this._renderLobby();
      });
      topHub.appendChild(diffRow);

      const starRow = document.createElement("div");
      starRow.className = "star-bar-row";
      const starPct = Math.min(100, (claim.totalStars / 216) * 100);
      const nextMs = STAR_MILESTONES.find((m) => claim.totalStars < m.stars);
      const bonusRep = this._ensureDailyBonusReplays();
      const bonusBadge = `<span class="stage-bonus-pill" title="${isEn() ? "100% Gold on cleared stage replays (resets daily)" : "클리어 스테이지 재도전 100% 보상 (매일 초기화)"}">🔥 ${bonusRep.remaining}/${DAILY_BONUS_REPLAY_MAX}</span>`;
      starRow.innerHTML = `
        <span class="star-cnt">⭐ ${claim.totalStars}/216</span>
        <div class="star-bar-track"><div class="star-bar-fill" style="width:${starPct}%"></div></div>
        ${bonusBadge}
        ${
          claim.count > 0
            ? `<button class="star-claim-mini" type="button">${isEn() ? `🎁 Claim +${claim.gold}🌟` : `🎁 보상 +${claim.gold}🌟`}</button>`
            : `<span class="star-next">${nextMs ? (isEn() ? `Next ${nextMs.stars}★` : `다음 ${nextMs.stars}★`) : "👑 216★"}</span>`
        }
      `;
      const miniClaim = starRow.querySelector(".star-claim-mini");
      if (miniClaim) miniClaim.addEventListener("click", () => this._claimAllRewards());
      topHub.appendChild(starRow);
      box.appendChild(topHub);

      const chBar = document.createElement("div");
      chBar.className = "chapter-bar";

      CHAPTERS.forEach((ch, chIdx) => {
        const chUnlocked = isHardMode ? isHardChapterUnlocked(this.save, ch.id) : ch.start <= maxUnlockedStage;
        const clearedInCh = isHardMode
          ? Array.from({ length: 6 }, (_, k) => this.isHardStageCleared(ch.start + k)).filter(Boolean).length
          : Math.max(0, Math.min(6, (this.save.bestStage || 0) - ch.start + 1));
        const tc = trChapter(ch);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `chapter-pill${this.selectedChapter === chIdx ? " active" : ""}${chUnlocked ? "" : " locked"}`;
        btn.innerHTML = `<span>${tc.short}</span><small>${chUnlocked ? `${clearedInCh}/6` : "🔒"}</small>`;
        btn.addEventListener("click", () => {
          this.selectedChapter = chIdx;
          if (isHardMode && chUnlocked) {
            const firstOpen = Array.from({ length: 6 }, (_, k) => ch.start + k).find(
              (n) => (n === ch.start || this.isHardStageCleared(n - 1)) && !this.isHardStageCleared(n)
            );
            this.selectedStageIdx = (firstOpen || ch.start) - 1;
          }
          this._renderLobby();
        });
        chBar.appendChild(btn);
      });
      box.appendChild(chBar);

      const envCur = getChapterEnv((this.selectedChapter || 0) + 1);
      const tEnvCur = trEnv((this.selectedChapter || 0) + 1, envCur);
      const curCh = CHAPTERS[this.selectedChapter] || CHAPTERS[0];
      const tCurCh = trChapter(curCh);
      const curHardUnlocked = isHardChapterUnlocked(this.save, curCh.id);
      const hardScale = isHardMode ? getHardChapterScale(curCh.id) : null;
      const metaRow = document.createElement("div");
      metaRow.className = "chapter-meta-row";
      const titleSpan = document.createElement("span");
      titleSpan.className = "chapter-title";
      titleSpan.textContent = isHardMode
        ? isEn()
          ? `${tCurCh.short} 💀 Hard (${curHardUnlocked ? `HP ${hardScale.hpMult}x` : `Clear St.${curCh.end} to unlock`})`
          : `${tCurCh.short} 💀 어려움 (${curHardUnlocked ? `HP ${hardScale.hpMult}x` : `보통 St.${curCh.end} 클리어 시 해금`})`
        : `${tCurCh.short} · ${tCurCh.title} · ${envCur.icon} ${tEnvCur.name}`;
      metaRow.appendChild(titleSpan);

      if (!isHardMode && this.save.bestStage > 0 && this.selectedStageIdx !== frontierIdx) {
        const resumeBtn = document.createElement("button");
        resumeBtn.type = "button";
        resumeBtn.className = "resume-btn";
        resumeBtn.textContent = isEn() ? `⚡ Resume (St.${maxUnlockedStage})` : `⚡ 이어하기 (St.${maxUnlockedStage})`;
        resumeBtn.addEventListener("click", () => {
          this.selectedStageIdx = frontierIdx;
          this.selectedChapter = Math.floor(frontierIdx / 6);
          this._renderLobby();
        });
        metaRow.appendChild(resumeBtn);
      }
      box.appendChild(metaRow);

      const grid = document.createElement("div");
      grid.className = "stage-grid";
      for (let stNum = curCh.start; stNum <= curCh.end; stNum++) {
        const st = STAGES[stNum - 1];
        if (!st) continue;
        const unlocked = isHardMode
          ? curHardUnlocked && (st.stage === curCh.start || this.isHardStageCleared(st.stage - 1))
          : st.stage <= maxUnlockedStage;
        const cleared = isHardMode ? this.isHardStageCleared(st.stage) : this.isStageCleared(st.stage);
        const selected = this.selectedStageIdx === st.stage - 1;
        const bosses = st.stageBosses || [];
        const leadBoss = bosses[bosses.length - 1];
        const bossDef = leadBoss ? ENEMY_TYPES[leadBoss.typeId] : null;
        const leadName = leadBoss ? trEnemyName(leadBoss.typeId, leadBoss.title) : "";
        const bossDesc = leadBoss
          ? `${bosses.length > 1 ? `[${bosses.length}x] ` : ""}${isEn() ? leadName : leadBoss.title}`
          : isEn()
            ? "No Boss"
            : "보스 없음";
        const bonusRem = this._ensureDailyBonusReplays().remaining;
        const rewardGold = getStageClearGold(st, cleared, isHardMode, cleared && bonusRem > 0);
        const rewardLabel = cleared
          ? bonusRem > 0
            ? `🌟 +${rewardGold} (100%🔥)`
            : `🌟 +${rewardGold} (30%)`
          : `🌟 +${rewardGold}${isHardMode ? " (2x)" : ""}`;
        const tribeInfo = getStageTribes(st);
        const starArr = (isHardMode ? this.save.hardStageStars?.[st.stage] : this.save.stageStars?.[st.stage]) || [];
        const starCnt = Array.isArray(starArr) ? starArr.filter(Boolean).length : 0;
        const starText = "★".repeat(starCnt) + "☆".repeat(Math.max(0, 3 - starCnt));
        const enemyTotal = Object.values(st.waves).reduce((a, b) => a + b, 0) + bosses.length;
        const counterText = isEn() ? "" : ` ${tribeInfo.counterHint}`;
        const avatarHtml = bossDef
          ? `<span class="stage-boss-avatar" aria-hidden="true"><img class="stage-boss-thumb" src="${bossDef.sprite}?v=9p9" alt="" loading="lazy" /></span>`
          : `<span class="stage-boss-avatar" aria-hidden="true">👑</span>`;

        const card = document.createElement("button");
        card.type = "button";
        card.className = `stage-card${isHardMode ? " hard-card" : ""}${selected ? " selected" : ""}${cleared ? " cleared" : ""}${unlocked ? "" : " locked"}`;
        card.disabled = !unlocked;
        card.innerHTML = `
          <div class="stage-card-top">
            <span class="stage-num">${isHardMode ? `💀 H.${st.stage}` : `Stage ${st.stage}`}</span>
            <span class="stage-stars">${starText}</span>
            <span class="stage-state">${cleared ? (isEn() ? "✅ Clear" : "✅ 클리어") : unlocked ? (isEn() ? "🔥 Open" : "🔥 도전") : isEn() ? "🔒 Lock" : "🔒 잠김"}</span>
          </div>
          <div class="stage-card-main">
            ${avatarHtml}
            <div class="stage-card-info">
              <div class="stage-sub">${trStageSub(st)}</div>
              <div class="stage-boss-line">👑 ${bossDesc}</div>
              <div class="stage-tribes">
                <span>${tribeInfo.badges}${counterText}</span>
              </div>
            </div>
          </div>
          <div class="stage-reward-line">
            <span>${isEn() ? `${enemyTotal} foes` : `적 ${enemyTotal}마리`}</span>
            <span class="stage-gold-pill">${rewardLabel}</span>
          </div>
        `;
        card.addEventListener("click", () => {
          if (!unlocked) return;
          this.selectedStageIdx = st.stage - 1;
          this._renderLobby();
        });
        grid.appendChild(card);
      }
      box.appendChild(grid);

      const bestWave = this.save.endlessBestWave || 0;
      const bestRush = this.save.bossRushBestSec || 0;
      const endgameBar = document.createElement("div");
      endgameBar.className = "endgame-bar";
      endgameBar.innerHTML = `
        <button id="btn-endless-mode" class="endgame-chip" type="button">
          <span>${t("mode.endless")}</span>
          <small>${bestWave > 0 ? (isEn() ? `Best W.${bestWave} · ${getEndlessTier(bestWave)}` : `최고 W.${bestWave} · ${getEndlessTier(bestWave)}`) : isEn() ? "Blessing every 5 waves" : "5웨이브마다 축복"}</small>
        </button>
        <button id="btn-boss-rush" class="endgame-chip rush" type="button">
          <span>${t("mode.boss_rush")}</span>
          <small>${bestRush > 0 ? (isEn() ? `Best ${bestRush.toFixed(1)}s · ${getBossRushTier(bestRush)}` : `최단 ${bestRush.toFixed(1)}s · ${getBossRushTier(bestRush)}`) : isEn() ? "6 Emperors Gauntlet" : "6대 제왕 연속 격파"}</small>
        </button>
      `;
      endgameBar.querySelector("#btn-endless-mode").addEventListener("click", () => {
        sfx.unlock();
        sfx.rush();
        this.startEndlessRun();
      });
      endgameBar.querySelector("#btn-boss-rush").addEventListener("click", () => {
        sfx.unlock();
        sfx.rush();
        this.startBossRushRun();
      });
      box.appendChild(endgameBar);
      return;
    }

    if (this.lobbyTab === "relics") {
      box.className = "relic-wrap";
      const subRow = document.createElement("div");
      subRow.className = "subtab-row";
      const unlockedCnt = (this.save.unlockedRelics || []).length;
      subRow.innerHTML = `
        <div class="subtab-group">
          <button class="subtab-btn${this.relicSubTab === "relics" ? " active" : ""}" data-sub="relics" type="button">${isEn() ? `🏺 Relics (${unlockedCnt}/${RELICS.length})` : `🏺 유물 (${unlockedCnt}/${RELICS.length})`}</button>
          <button class="subtab-btn${this.relicSubTab === "ach" ? " active" : ""}" data-sub="ach" type="button">${isEn() ? "🏆 Codex · Ach" : "🏆 업적·도감"}${claim.count > 0 ? ` (${claim.count})` : ""}</button>
        </div>
        ${claim.count > 0 ? `<button class="ach-claim-btn" type="button">${isEn() ? `🎁 Claim All (+${claim.gold}🌟)` : `🎁 모두 수령 (+${claim.gold}🌟)`}</button>` : ""}
      `;
      subRow.querySelectorAll(".subtab-btn").forEach((b) => {
        b.addEventListener("click", () => {
          this.relicSubTab = b.dataset.sub;
          this._renderLobby();
        });
      });
      const claimBtn = subRow.querySelector(".ach-claim-btn");
      if (claimBtn) claimBtn.addEventListener("click", () => this._claimAllRewards());
      box.appendChild(subRow);

      if (this.relicSubTab === "relics") {
        const maxSlots = getMaxRelicSlots(claim.totalStars);
        const equipped = (this.save.equippedRelics || []).slice(0, maxSlots);
        const slotBar = document.createElement("div");
        slotBar.className = "relic-slot-bar";
        for (let sIdx = 0; sIdx < 3; sIdx++) {
          const slotBtn = document.createElement("button");
          slotBtn.type = "button";
          if (sIdx >= maxSlots) {
            slotBtn.className = "relic-slot locked";
            slotBtn.disabled = true;
            slotBtn.textContent = sIdx === 1 ? (isEn() ? "🔒 Slot 2 (18★)" : "🔒 슬롯2 (18★)") : isEn() ? "🔒 Slot 3 (54★)" : "🔒 슬롯3 (54★)";
          } else if (equipped[sIdx]) {
            const rDef = RELICS.find((x) => x.id === equipped[sIdx]);
            const trR = trRelic(rDef);
            slotBtn.className = "relic-slot filled";
            slotBtn.textContent = `${rDef?.icon || "🏺"} ${trR.name} ${isEn() ? "(Unequip)" : "(해제)"}`;
            slotBtn.addEventListener("click", () => {
              this.save.equippedRelics = this.save.equippedRelics.filter((id) => id !== equipped[sIdx]);
              persistSave(this.save);
              this._renderLobby();
            });
          } else {
            slotBtn.className = "relic-slot";
            slotBtn.textContent = isEn() ? `Slot ${sIdx + 1} · Empty` : `슬롯 ${sIdx + 1} · 비어있음`;
          }
          slotBar.appendChild(slotBtn);
        }
        box.appendChild(slotBar);

        const rGrid = document.createElement("div");
        rGrid.className = "relic-grid";
        RELICS.forEach((rel) => {
          const trR = trRelic(rel);
          const isUnlocked = (this.save.unlockedRelics || []).includes(rel.id);
          const isEquipped = equipped.includes(rel.id);
          const stageOk = (this.save.bestStage || 0) >= rel.minBest;
          const canBuy = !isUnlocked && stageOk && this.save.goldFish >= rel.cost;
          const card = document.createElement("div");
          card.className = `relic-card${isEquipped ? " equipped" : ""}`;
          let btnLabel = isEn() ? `🔒 Need St.${rel.minBest}` : `🔒 St.${rel.minBest} 필요`;
          let btnCls = "relic-btn";
          let disabled = true;
          if (isUnlocked) {
            disabled = false;
            if (isEquipped) {
              btnLabel = isEn() ? "Equipped (Unequip)" : "장착 중 (해제)";
              btnCls = "relic-btn eq";
            } else if (equipped.length < maxSlots) {
              btnLabel = isEn() ? "Equip" : "장착하기";
              btnCls = "relic-btn ready";
            } else {
              btnLabel = isEn() ? "Slots Full" : "슬롯 가득 참";
              disabled = true;
            }
          } else if (stageOk) {
            btnLabel = isEn() ? `Unlock 🌟 ${rel.cost}` : `해금 🌟 ${rel.cost}`;
            disabled = !canBuy;
            if (canBuy) btnCls = "relic-btn ready";
          }
          card.innerHTML = `
            <div class="relic-card-top">
              <span>${rel.icon}</span>
              <strong>${trR.name}</strong>
              <span class="relic-tier">${rel.tier}</span>
            </div>
            <div class="relic-desc">${trR.desc}</div>
            <button class="${btnCls}" type="button" ${disabled ? "disabled" : ""}>${btnLabel}</button>
          `;
          card.querySelector(".relic-btn").addEventListener("click", () => {
            sfx.unlock();
            if (!isUnlocked) {
              if (!stageOk || this.save.goldFish < rel.cost) return;
              this.save.goldFish -= rel.cost;
              this.save.unlockedRelics.push(rel.id);
              if (this.save.equippedRelics.length < maxSlots) {
                this.save.equippedRelics.push(rel.id);
              }
              sfx.upgrade();
            } else if (isEquipped) {
              this.save.equippedRelics = this.save.equippedRelics.filter((id) => id !== rel.id);
            } else if (this.save.equippedRelics.length < maxSlots) {
              this.save.equippedRelics.push(rel.id);
              sfx.upgrade();
            }
            persistSave(this.save);
            this._renderLobby();
          });
          rGrid.appendChild(card);
        });
        box.appendChild(rGrid);
      } else {
        const list = document.createElement("div");
        list.className = "ach-list";

        STAR_MILESTONES.forEach((m) => {
          const done = claim.totalStars >= m.stars;
          const claimed = (this.save.claimedStarMilestones || []).includes(m.stars);
          const row = document.createElement("div");
          row.className = `ach-row${done ? " done" : ""}${claimed ? " claimed" : ""}`;
          row.innerHTML = `
            <div><strong>${isEn() ? `⭐ ${m.stars}★ Milestone` : `⭐ ${m.stars}별 마일스톤`}</strong> · +${m.gold}🌟</div>
            ${
              claimed
                ? `<span>${t("daily.claimed")}</span>`
                : done
                  ? `<button class="ach-claim-btn" type="button">${t("daily.claim_short")} +${m.gold}🌟</button>`
                  : `<span>${claim.totalStars}/${m.stars}</span>`
            }
          `;
          const b = row.querySelector(".ach-claim-btn");
          if (b) {
            b.addEventListener("click", () => {
              sfx.unlock();
              sfx.stageClear();
              this.save.claimedStarMilestones.push(m.stars);
              this.save.goldFish += m.gold;
              persistSave(this.save);
              this._renderLobby();
            });
          }
          list.appendChild(row);
        });

        ACHIEVEMENTS.forEach((a) => {
          const done = a.check(this.save);
          const claimed = (this.save.claimedAchievements || []).includes(a.id);
          const ta = trAch(a);
          const row = document.createElement("div");
          row.className = `ach-row${done ? " done" : ""}${claimed ? " claimed" : ""}`;
          row.innerHTML = `
            <div><strong>🏆 ${ta.name}</strong>${isEn() ? "" : ` · ${ta.desc}`}</div>
            ${
              claimed
                ? `<span>${t("daily.claimed")}</span>`
                : done
                  ? `<button class="ach-claim-btn" type="button">${t("daily.claim_short")} +${a.gold}🌟</button>`
                  : `<span>🌟 ${a.gold}</span>`
            }
          `;
          const b = row.querySelector(".ach-claim-btn");
          if (b) {
            b.addEventListener("click", () => {
              sfx.unlock();
              sfx.stageClear();
              this.save.claimedAchievements.push(a.id);
              this.save.goldFish += a.gold;
              persistSave(this.save);
              this._renderLobby();
            });
          }
          list.appendChild(row);
        });

        Object.entries(ENEMY_TYPES).forEach(([id, def]) => {
          const seen = (this.save.encounteredEnemies || []).includes(id);
          const claimed = (this.save.claimedCodex || []).includes(id);
          const rew = getCodexEnemyReward(id);
          const badge = TRIBE_META[def.tribe]?.badge || "";
          const row = document.createElement("div");
          row.className = `ach-row${seen ? " done" : ""}${claimed ? " claimed" : ""}`;
          row.innerHTML = `
            <div><strong>${badge} ${trEnemyName(id, def.name)}</strong> ${def.isBoss ? (isEn() ? "(Boss)" : "(제왕)") : isEn() ? "(First Seen)" : "(도감 최초 조우)"}</div>
            ${
              claimed
                ? `<span>${t("daily.claimed")}</span>`
                : seen
                  ? `<button class="ach-claim-btn" type="button">${isEn() ? `Seen +${rew}🌟` : `조우 +${rew}🌟`}</button>`
                  : `<span>${isEn() ? `Unseen (+${rew}🌟)` : `미조우 (+${rew}🌟)`}</span>`
            }
          `;
          const b = row.querySelector(".ach-claim-btn");
          if (b) {
            b.addEventListener("click", () => {
              sfx.unlock();
              sfx.stageClear();
              this.save.claimedCodex.push(id);
              this.save.goldFish += rew;
              persistSave(this.save);
              this._renderLobby();
            });
          }
          list.appendChild(row);
        });

        box.appendChild(list);
      }
      return;
    }

    box.className = "meta-grid";

    if (this.lobbyTab === "core") {
      META_CORE_UPGRADES.forEach((u) => {
        const tm = trMeta(u);
        const lv = this.save.meta[u.id] || 0;
        const effMax = getEffectiveMetaMaxLv(u, this.save);
        const isMax = lv >= effMax;
        const transcendLocked = u.normalMaxLv && effMax < u.maxLv && lv >= effMax;
        const cost = getMetaCost(u, lv);
        const canBuy = !isMax && this.save.goldFish >= cost;

        const card = document.createElement("div");
        card.className = "meta-card";
        card.innerHTML = `
          <div class="meta-icon" aria-hidden="true">${u.icon}</div>
          <div class="meta-info">
            <div class="meta-title">${tm.name} <span class="lv-badge">Lv.${lv}/${effMax}</span></div>
            <div class="meta-desc">${tm.desc}</div>
            <div class="meta-effect">${trMetaEffect(u, lv)}${transcendLocked ? (isEn() ? " · 🔒 Transcend" : " · 🔒 초월(St.36/하드6★)") : ""}</div>
          </div>
          <button class="buy-btn ${canBuy ? "ready" : ""}" type="button" ${canBuy ? "" : "disabled"}>
            ${transcendLocked ? (isEn() ? "🔒 Max" : "🔒 초월") : isMax ? "MAX" : `🌟 ${cost}`}
          </button>
        `;
        card.querySelector(".buy-btn").addEventListener("click", () => {
          this._buyMeta(u, cost);
        });
        box.appendChild(card);
      });
    } else {
      const currentProbs = getSpawnProbabilities(5, this.save.meta).probs;

      META_PROB_UPGRADES.forEach((u) => {
        const tm = trMeta(u);
        const lv = this.save.meta[u.id] || 0;
        const isMax = lv >= u.maxLv;
        const cost = getMetaCost(u, lv);
        const canBuy = !isMax && this.save.goldFish >= cost;
        const pDef = PENGUIN_TYPES[u.unitId];

        const nextMeta = { ...this.save.meta, [u.id]: lv + 1 };
        const nextProbs = getSpawnProbabilities(5, nextMeta).probs;
        const curPct = (currentProbs[u.unitId] * 100).toFixed(1);
        const nxtPct = (nextProbs[u.unitId] * 100).toFixed(1);

        const card = document.createElement("div");
        card.className = "meta-card";
        card.innerHTML = `
          <img class="meta-sprite" loading="lazy" src="${pDef.sprite}" alt="${trPenguinName(u.unitId, pDef.name)}" />
          <div class="meta-info">
            <div class="meta-title">${tm.name} <span class="lv-badge">Lv.${lv}/${u.maxLv}</span></div>
            <div class="meta-desc">${trPenguinDesc(u.unitId, pDef.desc)}</div>
            <div class="meta-effect">
              ${isEn() ? "Full Unlock Odds" : "전 유닛 해금 기준"}: <strong>${curPct}%</strong>${isMax ? "" : ` → <strong class="up">${nxtPct}%</strong>`}
            </div>
          </div>
          <button class="buy-btn ${canBuy ? "ready" : ""}" type="button" ${canBuy ? "" : "disabled"}>
            ${isMax ? "MAX" : `🌟 ${cost}`}
          </button>
        `;
        card.querySelector(".buy-btn").addEventListener("click", () => {
          this._buyMeta(u, cost);
        });
        box.appendChild(card);
      });
    }
  }

  _buyMeta(upg, cost) {
    const lv = this.save.meta[upg.id] || 0;
    const effMax = getEffectiveMetaMaxLv(upg, this.save);
    if (lv >= effMax || this.save.goldFish < cost) return;
    sfx.unlock();
    sfx.upgrade();
    this.save.goldFish -= cost;
    this.save.meta[upg.id] = lv + 1;
    if (this.save.ftue) this.save.ftue.lobbyMetaDone = true;
    persistSave(this.save);
    this._renderLobby();
  }

  // ==================== BATTLE RUN ====================

  startRun(startStageIdx = 0, isSandbox = false, modeOpts = null) {
    const runMode = modeOpts?.runMode || "campaign";
    const isHard = Boolean(modeOpts?.isHard && runMode === "campaign" && !isSandbox);
    if (!isSandbox) {
      this.lastRunMode = runMode;
      this.lastRunIsHard = isHard;
      if (runMode === "campaign") this.lastRunStageIdx = startStageIdx;
    }
    this.mode = "battle";
    this.el.lobbyScreen.classList.add("hidden");
    this.el.battleScreen.classList.remove("hidden");
    this.el.modal.classList.remove("open");
    if (this.el.ftueDim) this.el.ftueDim.classList.add("hidden");
    if (this.el.ftueBanner) this.el.ftueBanner.classList.add("hidden");

    const m = this.save.meta;
    const st = STAGES[startStageIdx] || STAGES[0];
    const maxSlots = getMaxRelicSlots(countTotalStars(this.save));
    const activeRelics = isSandbox ? [] : (this.save.equippedRelics || []).slice(0, maxSlots);
    // Per-stage clean start: silver fish & in-stage upgrades never carry over between stages!
    const inUpgrades = isSandbox
      ? getStageEntryUpgrades(startStageIdx, true)
      : { cooldown: 0, atk: 0, def: 0, iglooHp: 0, unlock: 0 };
    const startSilver =
      runMode === "boss_rush"
        ? 220 + (m.startFish || 0) * 45
        : runMode === "endless"
          ? 90 + (m.startFish || 0) * 45
          : 25 + (m.startFish || 0) * 45;
    const baseHp = 550 + getMetaBonus("baseIglooHp", m.baseIglooHp || 0) + (isSandbox ? inUpgrades.iglooHp * 160 : 0);

    const savedSpeed = loadSavedSpeed();
    const initialChapter =
      runMode === "endless"
        ? 1
        : runMode === "boss_rush"
          ? BOSS_RUSH_GAUNTLET[0]?.chapterId || 1
          : Math.floor(startStageIdx / 6) + 1;

    this.shake = 0;
    if (this.el.orientHint) {
      let alreadyDismissed = false;
      try {
        alreadyDismissed = localStorage.getItem(ORIENT_HINT_KEY) === "1";
      } catch (_) {}
      this.el.orientHint.classList.toggle("dismissed", alreadyDismissed);
      clearTimeout(this._orientAutoTimer);
      if (!alreadyDismissed) {
        this._orientAutoTimer = setTimeout(() => {
          this.el.orientHint?.classList.add("dismissed");
          try {
            localStorage.setItem(ORIENT_HINT_KEY, "1");
          } catch (_) {}
        }, 3500);
      }
    }
    this.run = {
      runMode,
      isHard,
      chapterId: initialChapter,
      camX: 0,
      camManualTimer: 0,
      endlessWave: runMode === "endless" ? 1 : 0,
      endlessKills: 0,
      bossRushIdx: runMode === "boss_rush" ? 0 : -1,
      stageIdx: startStageIdx,
      silverFish: startSilver,
      earnedGold: 0,
      isReplay:
        runMode === "campaign" &&
        !isSandbox &&
        (isHard ? this.isHardStageCleared(st.stage) : this.isStageCleared(st.stage)),
      iglooHp: baseHp,
      iglooMaxHp: baseHp,
      iglooShake: 0,
      elapsedSec: 0,
      bossBreaks: 0,
      relics: activeRelics,
      blessings: [],
      blessingThresholds:
        runMode === "campaign" && !isSandbox ? (st.stage % 6 === 0 ? [0.35, 0.7] : [0.5]) : [],
      iceWall: null,
      stoveUsed: false,
      empDecreeTimer: 0,
      feverGauge: 0,
      feverActive: 0,
      feverFishBurst: 0,
      ftueBreakActive: false,
      ftueHoldReal: 0,
      ftueBonusDropped: false,
      envTimer: 6.5,
      envGaleActive: 0,
      envStormActive: 0,
      envIceFalls: [],

      inUpgrades,
      guaranteedNextPenguin: null,

      allies: [],
      enemies: [],
      projectiles: [],
      particles: [],
      skillVfx: [],
      koUnits: [],
      floatTexts: [],

      allySpawnTimer: 0.35,
      enemyQueue: [],
      enemySpawnTimer: 1.0,
      stageClearedWait: 0,
      stageTotalEnemies: 0,
      stageKilledEnemies: 0,

      blizzardCd: 0,
      blizzardActive: 0,
      blizzardTick: 0,
      rushCd: 0,
      rushActive: 0,
      dropCds: {},
      hitStopTimer: 0,
      breakCutIn: null,
      _laneSeq: 0,

      speed: savedSpeed,
      paused: false,
      ended: false,
      isSandbox,
      revivedUsed: false,
      reviveInvulnTimer: 0,
    };

    window.IglooPulse?.track("stage_start", { stage: st.stage, mode: runMode, isHard, isSandbox });

    sfx.startBgm();
    sfx.setBossTheme(false);
    sfx.setFever(false);
    this._syncAudioUI();

    if (this.el.blessingModal) this.el.blessingModal.classList.remove("open");
    this.el.btnSpeed.textContent = `${savedSpeed}x`;
    this.el.btnSpeed.classList.toggle("active", savedSpeed === 2);
    this.el.btnPause.innerHTML = ICON_PAUSE_SVG;
    this.el.btnPause.setAttribute("aria-label", isEn() ? "Pause" : "일시정지");
    this.el.btnPause.classList.remove("active");
    if (this.el.fxStageSelect) this.el.fxStageSelect.value = String(startStageIdx + 1);

    this._buildInUpgradeButtons();
    this._ensureChapterBg(initialChapter);
    if (runMode === "endless") {
      this._loadEndlessWave(1);
    } else if (runMode === "boss_rush") {
      this._loadBossRushGate(0);
    } else {
      this._loadStage(startStageIdx);
    }
    if (activeRelics.includes("swift_horn")) {
      this._spawnAlly(null, 8);
      this._spawnAlly(null, 24);
    }
    this._syncHUD();
    requestAnimationFrame(() => {
      this._setupCanvas();
    });
  }

  startEndlessRun() {
    this.startRun(0, false, { runMode: "endless" });
  }

  startBossRushRun() {
    this.startRun(29, false, { runMode: "boss_rush" });
  }

  _loadEndlessWave(waveNum) {
    const r = this.run;
    if (!r) return;
    r.endlessWave = waveNum;
    const chId = (Math.floor((waveNum - 1) / 5) % 6) + 1;
    r.chapterId = chId;
    r.envTimer = 5.5;
    r.envGaleActive = 0;
    r.envStormActive = 0;
    r.envIceFalls = [];
    this._ensureChapterBg(chId);

    const pool =
      waveNum <= 3
        ? ["basic", "spit", "cat_basic", "cat_agile"]
        : waveNum <= 7
          ? ["basic", "spit", "tank", "cat_basic", "cat_agile", "cat_ice", "bear_basic"]
          : ["tank", "charge", "cat_ninja", "cat_witch", "bear_ice", "bear_throw", "bear_shield", "bear_frost"];
    const count = 8 + Math.min(28, Math.floor(waveNum * 1.4));
    const queue = [];
    for (let i = 0; i < count; i++) {
      queue.push(pool[(i + waveNum) % pool.length]);
    }
    const enemyIds = new Set(pool);
    const fxKinds = [];
    if (waveNum % 5 === 0) {
      const bossIds = ["charge", "cat_ninja", "boss", "cat_boss", "bear_boss"];
      const bType = bossIds[Math.floor((waveNum / 5 - 1) % bossIds.length)];
      enemyIds.add(bType);
      const sk = BOSS_AOE_SKILLS[bType];
      if (sk?.fxKind) fxKinds.push(sk.fxKind);
      if (sk?.summon) enemyIds.add(sk.summon);
      const isTrueBoss = ENEMY_TYPES[bType]?.isBoss;
      queue.push({
        typeId: bType,
        stageBoss: {
          phaseLabel: isEn() ? `Wave ${waveNum} Boss` : `Wave ${waveNum} 보스`,
          typeId: bType,
          title: isEn()
            ? `Endless ${trEnemyName(bType, ENEMY_TYPES[bType]?.name || "Boss")}`
            : `무한 군단 ${ENEMY_TYPES[bType]?.name || "보스"}`,
          sizeScale: isTrueBoss ? 1.12 : 1.5,
          hpMult: (isTrueBoss ? 1.0 : 3.2) * (1 + waveNum * 0.08),
          atkMult: 1.05 + waveNum * 0.03,
          fishMult: 5,
        },
      });
    }
    const waveUnits = [
      ...PENGUIN_ORDER.slice(0, Math.min(PENGUIN_ORDER.length, (r.inUpgrades?.unlock || 0) + 2)).map((id) => `p_${id}`),
      ...[...enemyIds].map((id) => `s_${id}`),
    ];
    this._activeUnitKeys = new Set(waveUnits);
    this._ensureUnitAssets(waveUnits).catch(() => {});
    ensureVfxKinds(fxKinds, "9p9").catch(() => {});
    r.enemyQueue = queue;
    r.stageTotalEnemies = queue.length;
    r.stageKilledEnemies = 0;
    r.enemySpawnTimer = 0.7;
    r.stageClearedWait = 0;
    const env = getChapterEnv(chId);
    const te = trEnv(chId, env);
    this._showToast(isEn() ? `♾️ Wave ${waveNum} Start! (${env.icon} ${te.name})` : `♾️ Wave ${waveNum} 시작! (${env.icon} ${env.name})`);
  }

  _loadBossRushGate(gateIdx) {
    const r = this.run;
    if (!r) return;
    const gate = BOSS_RUSH_GAUNTLET[gateIdx];
    if (!gate) return;
    r.bossRushIdx = gateIdx;
    r.chapterId = gate.chapterId || 1;
    r.envTimer = 6.0;
    r.envGaleActive = 0;
    r.envStormActive = 0;
    r.envIceFalls = [];
    this._ensureChapterBg(r.chapterId);

    const queue = [...(gate.escorts || []), { typeId: gate.typeId, stageBoss: gate }];
    const rushUnits = [
      ...PENGUIN_ORDER.map((id) => `p_${id}`),
      ...[...(gate.escorts || []), gate.typeId, BOSS_AOE_SKILLS[gate.typeId]?.summon].filter(Boolean).map((id) => `s_${id}`),
    ];
    this._activeUnitKeys = new Set(rushUnits);
    this._ensureUnitAssets(rushUnits).catch(() => {});
    const rushFx = BOSS_AOE_SKILLS[gate.typeId]?.fxKind;
    if (rushFx) ensureVfxKinds([rushFx], "9p9").catch(() => {});
    r.enemyQueue = queue;
    r.stageTotalEnemies = queue.length;
    r.stageKilledEnemies = 0;
    r.enemySpawnTimer = 0.6;
    r.stageClearedWait = 0;
    const gTitle = isEn() ? trEnemyName(gate.typeId, gate.title) : gate.title;
    this._showToast(
      isEn()
        ? `👑 [Gate ${gateIdx + 1}/6] ${gTitle} Incoming!`
        : `👑 [${gate.phaseLabel}] ${gate.title} 출현!`
    );
  }

  _jumpSandboxStage(idx) {
    if (this._isReleaseMode()) return;
    if (!this.run || this.mode !== "battle") {
      this.startRun(idx, true);
      return;
    }
    this.startRun(idx, true);
    this._showToast(
      isEn()
        ? `🧪 Jumped to Stage ${idx + 1} Sandbox (No Save)`
        : `🧪 Stage ${idx + 1} 샌드박스 이동 (기록 저장 제외)`
    );
  }

  _loadStage(idx) {
    const r = this.run;
    const st = STAGES[idx];
    r.stageIdx = idx;
    r.stageClearedWait = 0;
    r.skillVfx = [];

    // Build shuffled regular enemy queue
    const queue = [];
    for (const [typeId, count] of Object.entries(st.waves)) {
      for (let i = 0; i < count; i++) queue.push(typeId);
    }
    for (let i = queue.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [queue[i], queue[j]] = [queue[j], queue[i]];
    }

    // Insert multi-boss entries in ascending triggerAt order
    const baseLen = queue.length;
    const bosses = (st.stageBosses || (st.stageBoss ? [st.stageBoss] : []))
      .slice()
      .sort((a, b) => (a.triggerAt ?? 0.85) - (b.triggerAt ?? 0.85));

    bosses.forEach((b, bIdx) => {
      const rawPos = Math.round(baseLen * (b.triggerAt ?? 0.85)) + bIdx;
      const insertPos = Math.max(0, Math.min(queue.length, rawPos));
      queue.splice(insertPos, 0, { typeId: b.typeId, stageBoss: b });
    });

    r.enemyQueue = queue;
    r.stageTotalEnemies = queue.length;
    r.stageKilledEnemies = 0;
    const baseSpawnScale = getStageEnemyScale(st.stage).spawnMult || 1;
    const hardSpawnScale = r.isHard ? getHardChapterScale(r.chapterId).spawnMult || 1 : 1;
    r.stageSpawnMult = Number((baseSpawnScale * hardSpawnScale).toFixed(3));
    r.enemySpawnTimer = Math.max(0.45, 0.95 * r.stageSpawnMult);
    this._ensureStageAssets(idx).catch(() => {});
    this._scheduleNextStagePrefetch(idx);

    if (this.el.fxStageSelect) this.el.fxStageSelect.value = String(st.stage);

    if (st.stage === 3) {
      this._showOnceTip(
        "rush_unlock",
        isEn()
          ? "🔥 [Penguin Rush] unlocked! Hit charging Bosses during Rush to trigger Counter Break!"
          : "🔥 [펭귄 대돌격] 해금! 지속 중 보스 차징 타격 시 카운터 브레이크!"
      );
    } else if (r.chapterId > 1 && !r.isSandbox) {
      const env = getChapterEnv(r.chapterId);
      const te = trEnv(r.chapterId, env);
      this._showOnceTip(`ch_env_${r.chapterId}`, `${env.icon} ${te.name}: ${te.hint}`);
    } else if (bosses.length > 1) {
      this._showToast(
        isEn()
          ? `⚠️ Stage ${st.stage} [${trStageSub(st)}] — ${bosses.length}-Boss Gauntlet!`
          : `⚠️ Stage ${st.stage} [${st.subtitle}] — ${bosses.length}연속 보스전!`
      );
    } else if (bosses.length === 1) {
      this._showToast(
        isEn()
          ? `⚠️ Stage ${st.stage} Boss: 👑 ${trEnemyName(bosses[0].typeId, bosses[0].title)}`
          : `⚠️ Stage ${st.stage} — 👑 ${bosses[0].title} 출현 예고!`
      );
    } else {
      this._showToast(isEn() ? `❄️ Stage ${st.stage} Start!` : `❄️ Stage ${st.stage} 시작!`);
    }
  }

  _showToast(msg, dur = 2.6) {
    this.el.toast.textContent = msg;
    this.el.toast.classList.add("show");
    this.toastTimer = dur;
  }

  _buildInUpgradeButtons() {
    const bar = this.el.inUpgradeBar;
    bar.innerHTML = "";
    Object.values(IN_UPGRADES).forEach((u) => {
      const btn = document.createElement("button");
      btn.className = "in-upg-btn";
      btn.type = "button";
      btn.dataset.id = u.id;
      btn.addEventListener("click", () => this._buyInUpgrade(u.id));
      bar.appendChild(btn);
    });
  }

  _buyInUpgrade(id) {
    const r = this.run;
    if (!r || r.ended) return;
    const def = IN_UPGRADES[id];
    const lv = r.inUpgrades[id];
    if (lv >= def.maxLv) return;
    const cost = def.cost(lv);
    if (r.silverFish < cost) return;

    sfx.unlock();
    r.silverFish -= cost;
    r.inUpgrades[id] = lv + 1;
    if (!r.isSandbox) {
      this._incDailyStat("inUpgrades", 1);
      if (id === "atk" && this.save.ftue && !this.save.ftue.atkDone) {
        this.save.ftue.atkDone = true;
        window.IglooPulse?.track("ftue_step", { step: "atk" });
      } else if (id === "unlock" && this.save.ftue && !this.save.ftue.unlockDone) {
        this.save.ftue.unlockDone = true;
        window.IglooPulse?.track("ftue_step", { step: "unlock" });
      }
      persistSave(this.save);
    }

    if (this._hasRelic("golden_net") && Math.random() < 0.15) {
      const refund = Math.round(cost * 0.5);
      r.silverFish += refund;
      this._addFloatText(WORLD.IGLOO_X + 60, WORLD.GROUND_Y - 95, `🕸️ +${refund}🐟`, "#fab005");
    }

    if (id === "iglooHp") {
      r.iglooMaxHp += 160;
      r.iglooHp = Math.min(r.iglooMaxHp, r.iglooHp + 160);
      this._addFloatText(WORLD.IGLOO_X, WORLD.GROUND_Y - 120, "+160 HP!", "#2ecc71");
      sfx.upgrade();
    } else if (id === "unlock") {
      const newUnitId = PENGUIN_ORDER[r.inUpgrades.unlock];
      const pDef = PENGUIN_TYPES[newUnitId];
      r.guaranteedNextPenguin = newUnitId;
      this._ensureUnitAssets([`p_${newUnitId}`]).catch(() => {});
      this._showToast(
        isEn()
          ? `🎉 Unlocked: ${trPenguinName(newUnitId, pDef.name)} (${trPenguinRole(newUnitId, pDef.role)})!`
          : `🎉 새로운 펭귄 합류: ${pDef.name} (${pDef.role})!`
      );
      sfx.unlockUnit();
    } else {
      sfx.upgrade();
    }

    this._syncHUD();
  }

  _openBlessingChoice() {
    const r = this.run;
    if (!r || r.ended || !this.el.blessingModal || !this.el.blessingGrid) return;
    const unlockedUnits = new Set(PENGUIN_ORDER.slice(0, (r.inUpgrades?.unlock || 0) + 1));
    const st = STAGES[r.stageIdx] || STAGES[0];
    const hasBoss =
      r.runMode !== "campaign" ||
      (Array.isArray(st.stageBosses) && st.stageBosses.length > 0) ||
      r.enemies.some((e) => e.isBoss);
    const rushReady = r.runMode !== "campaign" || st.stage >= 3;

    const isEligible = (b) => {
      if (b.reqUnit && !unlockedUnits.has(b.reqUnit)) return false;
      if (b.reqUnits && !b.reqUnits.every((u) => unlockedUnits.has(u))) return false;
      if (b.reqAnyUnit && !b.reqAnyUnit.some((u) => unlockedUnits.has(u))) return false;
      if (b.reqBoss && !hasBoss) return false;
      if (b.reqRush && !rushReady) return false;
      return true;
    };

    let pool = ARCTIC_BLESSINGS.filter((b) => !r.blessings.includes(b.id) && isEligible(b));
    if (pool.length < 3 && r.runMode === "endless") {
      const repeatables = ARCTIC_BLESSINGS.filter((b) => b.repeatable && isEligible(b) && !pool.includes(b));
      pool = pool.concat(repeatables);
    }
    if (pool.length === 0) return;
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const choices = pool.slice(0, 3);
    r.paused = true;
    this.el.blessingGrid.innerHTML = "";
    choices.forEach((b) => {
      const tb = trBlessing(b);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "blessing-card";
      btn.innerHTML = `
        <span class="blessing-ico">${b.icon}</span>
        <span class="blessing-tag">${tb.tag}</span>
        <strong>${tb.name}</strong>
        <span>${tb.desc}</span>
      `;
      btn.addEventListener("click", () => this._applyBlessing(b));
      this.el.blessingGrid.appendChild(btn);
    });
    if (this.el.blessingFtueTip) {
      this.el.blessingFtueTip.classList.toggle("hidden", Boolean(this.save.ftue?.blessingTipDone));
    }
    this.el.blessingModal.classList.add("open");
  }

  _applyBlessing(b) {
    const r = this.run;
    if (!r) return;
    sfx.unlock();
    sfx.upgrade();
    if (!r.blessings.includes(b.id)) r.blessings.push(b.id);
    if (!r.isSandbox) {
      this.save.stats.totalBlessings = (this.save.stats.totalBlessings || 0) + 1;
      this._incDailyStat("blessings", 1);
      if (this.save.ftue) this.save.ftue.blessingTipDone = true;
      persistSave(this.save);
    }
    if (b.id === "bountiful_fish") {
      r.silverFish += 80;
      this._addFloatText(WORLD.IGLOO_X + 35, WORLD.GROUND_Y - 105, isEn() ? "+80🐟 Catch!" : "+80🐟 만선!", "#228be6", true);
    } else if (b.id === "emergency_squad") {
      for (let i = 0; i < 4; i++) {
        if (r.allies.length < 58) this._spawnAlly(null, i * 14);
      }
    } else if (b.id === "shield_wall") {
      for (const a of r.allies) {
        if (a.typeId === "shield" || a.typeId === "armor") {
          const addHp = Math.round(a.maxHp * 0.35);
          a.maxHp += addHp;
          a.hp += addHp;
        }
      }
    } else if (b.id === "last_stand") {
      r.iglooHp = Math.max(1, Math.round(r.iglooHp * 0.85));
    } else if (b.id === "igloo_fortify") {
      r.iglooMaxHp += 200;
      const heal = Math.round(r.iglooMaxHp * 0.25);
      r.iglooHp = Math.min(r.iglooMaxHp, r.iglooHp + heal);
      this._addFloatText(WORLD.IGLOO_X + 20, WORLD.GROUND_Y - 125, `+200 MaxHP · +${heal}💚`, "#2ecc71", true);
    } else if (b.id === "fever_spark") {
      this._addFever(35);
    }
    this.el.blessingModal.classList.remove("open");
    r.paused = false;
    const tb = trBlessing(b);
    this._showToast(isEn() ? `${b.icon} Blessing applied: ${tb.name}!` : `${b.icon} 극지의 축복 적용: ${b.name}!`);
    this._syncHUD();
  }

  _addFever(amount) {
    const r = this.run;
    if (!r || r.ended || r.feverActive > 0) return;
    const st1Boost = r.runMode === "campaign" && STAGES[r.stageIdx]?.stage === 1 && !r.isHard ? 1.25 : 1.0;
    const mult = (this._hasBlessing("fever_spark") ? 1.45 : 1) * (r.envStormActive > 0 ? 2.0 : 1) * st1Boost;
    r.feverGauge = Math.min(100, (r.feverGauge || 0) + amount * mult);
    if (r.feverGauge >= 100) {
      r.feverGauge = 100;
      r.feverActive = 8.0;
      r.feverFishBurst = 2.0;
      if (!r.isSandbox) {
        this._incDailyStat("fevers", 1);
      }
      sfx.feverStart();
      sfx.setFever(true);
      this.shake = Math.max(this.shake, 7);
      this._addFloatText(WORLD.WIDTH * 0.5, WORLD.GROUND_Y - 145, "🌈 ARCTIC FEVER! (8s)", "#ffd43b", true);
      this._showToast(
        isEn()
          ? "🌈 Arctic Fever! 8s Frenzy + 2x Silver Fish for 2s!"
          : "🌈 극지 피버 발동! 8초간 전군 광폭화 · 2초간 생선 2배!"
      );
      this._syncHUD();
    }
  }

  _skillCdMult() {
    return 1 - (this.save.meta.skillHaste || 0) * 0.04;
  }

  _castFreeBlizzard() {
    const r = this.run;
    if (!r || r.ended) return;
    sfx.blizzard();
    const extraDur = this._hasBlessing("deep_freeze") ? 2.0 : 0;
    r.blizzardActive = Math.max(r.blizzardActive, 4.0 + extraDur);
    r.blizzardTick = 0.05;
    if (this._hasRelic("ice_wall_seal")) {
      let frontX = WORLD.SPAWN_ALLY_X + 120;
      for (const a of r.allies) {
        if (a.hp > 0 && a.x > frontX) frontX = a.x;
      }
      const wx = Math.max(260, Math.min(820, frontX + 34));
      const wallHp = Math.round(r.iglooMaxHp * 0.15);
      r.iceWall = { x: wx, hp: wallHp, maxHp: wallHp, timer: 4.0 };
    }
    if (this._hasBlessing("bliz_spears")) {
      this._spawnAlly("spear", 10);
      this._spawnAlly("spear", 24);
    }
    let brokeAny = false;
    for (const e of r.enemies) {
      if (e.hp > 0 && e.isBoss && e.aoeWindup > 0 && e.breakImmuneTimer <= 0) {
        this._triggerBossBreak(e, "blizzard");
        brokeAny = true;
      }
    }
    return brokeAny;
  }

  useBlizzard() {
    const r = this.run;
    if (!r || r.ended || r.paused || r.blizzardCd > 0) return;
    sfx.unlock();
    if (r.ftueBreakActive) {
      r.ftueBreakActive = false;
      if (this.el.ftueDim) this.el.ftueDim.classList.add("hidden");
      if (this.el.ftueBanner) this.el.ftueBanner.classList.add("hidden");
      if (this.el.btnBlizzard) this.el.btnBlizzard.classList.remove("ftue-pulse");
      if (!r.isSandbox && this.save.ftue && !this.save.ftue.breakDone) {
        this.save.ftue.breakDone = true;
        window.IglooPulse?.track("ftue_step", { step: "break" });
        persistSave(this.save);
      }
    }
    r.blizzardCd = 25 * this._skillCdMult();
    const brokeAny = this._castFreeBlizzard();
    if (this._hasRelic("aurora_heart")) {
      this._spawnAlly(PENGUIN_ORDER[Math.min(5, r.inUpgrades.unlock)], 12);
    }
    this._addFever(12);
    if (!brokeAny) {
      this._showToast(
        isEn() ? "❄️ Blizzard Cast! (Global Slow + Frost Damage)" : "❄️ 눈보라 발동! (적 전체 둔화 + 빙결 피해)"
      );
    }
    this._syncHUD();
  }

  useRush() {
    const r = this.run;
    if (!r || r.ended || r.paused || r.rushCd > 0) return;
    if (r.runMode === "campaign" && STAGES[r.stageIdx].stage < 3) return;
    sfx.unlock();
    sfx.rush();
    r.rushCd = 35 * this._skillCdMult();
    r.rushActive = 5.0;
    for (let i = 0; i < 3; i++) {
      this._spawnAlly(null, i * 16);
    }
    if (this._hasRelic("aurora_heart")) {
      this._spawnAlly(PENGUIN_ORDER[Math.min(5, r.inUpgrades.unlock)], 28);
    }
    this._addFever(12);
    this._showToast(
      isEn() ? "🔥 Penguin Rush! +3 Units & +30% ATK!" : "🔥 펭귄 대돌격! 3마리 즉시 출격 + 공격력 30% UP!"
    );
    this._syncHUD();
  }

  _tacticalDrop(typeId) {
    const r = this.run;
    if (!r || r.ended || r.paused) return;
    const idx = PENGUIN_ORDER.indexOf(typeId);
    if (idx < 0 || idx > (r.inUpgrades?.unlock || 0)) return;
    const cfg = TACTICAL_DROP_CONFIG?.[typeId];
    if (!cfg) return;
    if ((r.dropCds?.[typeId] || 0) > 0) return;
    if (r.silverFish < cfg.cost) return;
    if (r.allies.length >= 58) return;

    sfx.unlock();
    sfx.tacticalDrop();
    r.silverFish -= cfg.cost;
    r.dropCds[typeId] = Number((cfg.cd * this._skillCdMult()).toFixed(2));
    this._ensureUnitAssets([`p_${typeId}`]).catch(() => {});

    let frontX = WORLD.SPAWN_ALLY_X + 26;
    for (const a of r.allies) {
      if (a.hp > 0 && a.x > frontX) frontX = Math.min(WORLD.SPAWN_ENEMY_X - 180, a.x - 10);
    }
    const offsetX = Math.max(24, frontX - WORLD.SPAWN_ALLY_X);
    this._spawnAlly(typeId, offsetX);

    const dropX = WORLD.SPAWN_ALLY_X + offsetX;
    r.particles.push({
      kind: "ring",
      x: dropX,
      y: WORLD.GROUND_Y + 12,
      r: 10,
      maxR: 92,
      color: "#74c0fc",
      life: 0.34,
      maxLife: 0.34,
    });
    this._addBurstParticles(dropX, WORLD.GROUND_Y - 12, "frost", 8);
    for (const e of r.enemies) {
      if (e.hp > 0 && Math.abs(e.x - dropX) <= 135) {
        this._applyDamage(e, Math.round(PENGUIN_TYPES[typeId].atk * 0.45), cfg.kb, 0.3, 0.8, 0, {
          allyTypeId: typeId,
          isAllyAttack: true,
        });
      }
    }
    this.shake = Math.max(this.shake, 4);
    const shortName = trPenguinShort(typeId, PENGUIN_TYPES[typeId]?.name?.replace(" 펭귄", "") || typeId);
    this._addFloatText(dropX, WORLD.GROUND_Y - 98, isEn() ? `⚡ ${shortName} DROP!` : `⚡ ${shortName} 출격!`, "#339af0", true);
    this._syncHUD();
  }

  _pickRandomPenguin() {
    const r = this.run;
    if (r.guaranteedNextPenguin) {
      const pick = r.guaranteedNextPenguin;
      r.guaranteedNextPenguin = null;
      return pick;
    }
    const { weights, total } = getSpawnProbabilities(r.inUpgrades.unlock, this.save.meta);
    let roll = Math.random() * total;
    for (const [id, w] of Object.entries(weights)) {
      roll -= w;
      if (roll <= 0) return id;
    }
    return "basic";
  }

  _spawnShowcaseWave() {
    if (this._isReleaseMode()) return;
    if (!this.run || this.mode !== "battle") {
      this.startRun(this.run ? this.run.stageIdx : 0, true);
    }
    const r = this.run;
    r.isSandbox = true;
    r.ended = false;
    r.paused = false;
    r.inUpgrades.unlock = 5;
    this.el.modal.classList.remove("open");

    // All 6 ally penguins in order: basic -> spear -> shield -> snowball -> armor -> emperor
    PENGUIN_ORDER.forEach((id, i) => {
      if (r.allies.length < 54) this._spawnAlly(id, i * 16);
    });

    // Mixed 3-tribe vanguard
    const showcaseEnemies = ["basic", "cat_basic", "cat_agile", "cat_witch", "bear_basic", "bear_ice", "bear_shield"];
    showcaseEnemies.forEach((id) => this._spawnEnemy(id));

    const curStage = STAGES[r.stageIdx];
    const bosses = curStage?.stageBosses || [];
    bosses.forEach((b) => {
      this._spawnEnemy({ typeId: b.typeId, stageBoss: b });
    });

    this._showToast(
      isEn()
        ? "🧪 Spawned All 3 Tribes + Stage Boss (No Save)"
        : "🧪 3종족 총출동 + 스테이지 보스 소환! (기록 저장 제외)"
    );
    this._syncHUD();
  }

  _spawnAlly(forceId = null, offsetX = 0) {
    const r = this.run;
    const id = forceId || this._pickRandomPenguin();
    const def = PENGUIN_TYPES[id];
    const metaAtkMult = 1 + getMetaBonus("metaAtk", this.save.meta.metaAtk || 0) / 100;
    const metaHpMult = 1 + getMetaBonus("metaHp", this.save.meta.metaHp || 0) / 100;
    const atkMult = (1 + r.inUpgrades.atk * 0.2) * metaAtkMult * (this._hasBlessing("last_stand") ? 1.35 : 1);
    let hp = Math.round(def.hp * metaHpMult);
    if (this._hasBlessing("shield_wall") && (id === "shield" || id === "armor")) {
      hp = Math.round(hp * 1.35);
    }
    const defAdd = r.inUpgrades.def * 2;
    if (id === "emperor" && this._hasRelic("emperor_decree")) {
      r.empDecreeTimer = 3.0;
    }

    const lanes = [-20, -10, 0, 10, 20];
    const laneY = lanes[(r._laneSeq = ((r._laneSeq || 0) + 1) % lanes.length)] + (Math.random() - 0.5) * 4;
    r.allies.push({
      side: "ally",
      typeId: id,
      def,
      x: WORLD.SPAWN_ALLY_X + offsetX + (Math.random() * 10 - 5),
      yOffset: laneY,
      hp,
      maxHp: hp,
      hpBarTimer: 0,
      atk: Math.round(def.atk * atkMult),
      armor: def.def + defAdd,
      atkTimer: 0.2,
      shotCount: 0,
      animPhase: Math.random() * Math.PI * 2,
      attackAnim: 0,
      hitFlash: 0,
      stunTimer: 0,
      slowTimer: 0,
      slowRatio: 0,
    });
    this._addBurstParticles(WORLD.SPAWN_ALLY_X + offsetX, WORLD.GROUND_Y + 18, "puff", 4);
    sfx.spawn();
  }

  _spawnEnemy(entry) {
    const r = this.run;
    const st = STAGES[r.stageIdx];
    const isObj = typeof entry === "object" && entry !== null;
    const typeId = isObj ? entry.typeId : entry;
    const sb = isObj ? entry.stageBoss : null;
    const def = ENEMY_TYPES[typeId];
    if (!def) return;
    const isBoss = Boolean(sb || def.isBoss);
    const baseScale =
      r.runMode === "endless"
        ? {
            hpMult: 1 + (r.endlessWave - 1) * 0.12,
            atkMult: 1 + (r.endlessWave - 1) * 0.06,
            fishMult: 1 + (r.endlessWave - 1) * 0.14,
          }
        : r.runMode === "boss_rush"
          ? getStageEnemyScale(18 + r.bossRushIdx * 3)
          : getStageEnemyScale(st.stage);
    const hardMult = r.isHard ? getHardChapterScale(r.chapterId) : null;
    const stageScale = hardMult
      ? {
          hpMult: Number((baseScale.hpMult * hardMult.hpMult).toFixed(2)),
          atkMult: Number((baseScale.atkMult * hardMult.atkMult).toFixed(2)),
          bossHpMult: Number((baseScale.bossHpMult || 1).toFixed(2)),
          fishMult: Number((baseScale.fishMult * hardMult.fishMult).toFixed(2)),
          speedMult: Number(((baseScale.speedMult || 1) * (hardMult.speedMult || 1)).toFixed(2)),
        }
      : baseScale;
    const hpMult = (sb ? sb.hpMult : 1.0) * (isBoss ? stageScale.bossHpMult || 1 : 1);
    const atkMult = sb ? sb.atkMult : 1.0;
    const sizeScale = sb ? sb.sizeScale : 1.0;
    const hp = Math.round(def.hp * hpMult * stageScale.hpMult);
    const atk = Math.round(def.atk * atkMult * stageScale.atkMult);
    const aoeSkill = isBoss ? BOSS_AOE_SKILLS[typeId] || BOSS_AOE_SKILLS.basic : null;
    const baseRushReq = Math.max(
      2,
      (st.stage <= 12 ? BREAK_CONFIG.rushHitsEarly : BREAK_CONFIG.rushHitsLate) -
        (this._hasRelic("charge_banner") ? 2 : 0)
    );

    const spawnX = isBoss
      ? WORLD.SPAWN_ENEMY_X - 55 + (Math.random() * 8 - 4)
      : WORLD.SPAWN_ENEMY_X - 18 + (Math.random() * 14 - 7);
    const enemyLanes = [-20, -10, 0, 10, 20];
    const enemyLaneY = enemyLanes[(r._laneSeq = ((r._laneSeq || 0) + 1) % enemyLanes.length)] + (Math.random() - 0.5) * 4;
    r.enemies.push({
      side: "enemy",
      typeId,
      def,
      isBoss,
      phaseLabel: sb?.phaseLabel || (isEn() ? "Boss" : "보스"),
      bossTitle: sb ? sb.title : def.name,
      sizeScale,
      speedMult: stageScale.speedMult || 1.0,
      aliveSec: 0,
      firstHpWindupDone: false,
      fishReward: Math.round(def.fish * (sb ? sb.fishMult : 1) * stageScale.fishMult),
      aoeSkill,
      x: spawnX,
      yOffset: isBoss ? (typeId === "cat_boss" ? -12 : typeId === "bear_boss" ? 12 : 0) : enemyLaneY,
      hp,
      maxHp: hp,
      hpBarTimer: 0,
      atk,
      armor: def.def + (isBoss ? (hpMult > 1.5 ? 3 : 1) : 0),
      atkTimer: 0.3,
      aoeTimer: aoeSkill ? aoeSkill.cd * 0.32 : 999,
      aoeWindup: 0,
      aoeWindupMax: 0,
      groggyTimer: 0,
      breakImmuneTimer: 0,
      rushBreakHits: 0,
      rushBreakReq: isBoss && r.isHard ? Math.ceil(baseRushReq * 1.25) : baseRushReq,
      aoeAnim: 0,
      activeVfx: null,
      firstHitDone: false,
      animPhase: Math.random() * Math.PI * 2,
      attackAnim: 0,
      hitFlash: 0,
      stunTimer: 0,
      slowTimer: 0,
      slowRatio: 0,
    });

    if (isBoss && sb) {
      const bName = isEn() ? trEnemyName(typeId, sb.title) : sb.title;
      const bPhase = isEn() ? "BOSS" : sb.phaseLabel || "보스";
      this._showToast(isEn() ? `⚠️ [${bPhase}] 👑 ${bName} Appears!` : `⚠️ [${bPhase}] 👑 ${bName} 출현!`);
      if (r.runMode === "campaign" && st.stage === 1 && !r.isHard && !r.isSandbox && !this.save.ftue?.breakDone && r.blizzardCd > 0) {
        r.blizzardCd = 0;
        this._addFloatText(WORLD.IGLOO_X + 55, WORLD.GROUND_Y - 130, isEn() ? "❄️ Skill Ready!" : "❄️ 스킬 준비 완료!", "#74c0fc", true);
      }
    }
  }

  _damageIgloo(amount) {
    const r = this.run;
    if (!r || r.ended || r.reviveInvulnTimer > 0) return;
    const dmg = Math.max(1, Math.round(amount));
    r.iglooHp = Math.max(0, r.iglooHp - dmg);
    r.iglooShake = 1.0;
    this._addFloatText(WORLD.IGLOO_X + 20, WORLD.GROUND_Y - 125, `-${dmg}`, "#ff4757");
    sfx.iglooHit();
    if (r.iglooHp > 0 && r.iglooHp <= r.iglooMaxHp * 0.5 && this._hasRelic("emergency_stove") && !r.stoveUsed) {
      r.stoveUsed = true;
      const heal = Math.round(r.iglooMaxHp * 0.2);
      r.iglooHp = Math.min(r.iglooMaxHp, r.iglooHp + heal);
      this._addFloatText(WORLD.IGLOO_X + 10, WORLD.GROUND_Y - 150, `🔥 +${heal} HP!`, "#2ecc71", true);
      this._castFreeBlizzard();
      this._showToast(
        isEn()
          ? "🔥 Emergency Stove! Free Blizzard + 20% Igloo Heal!"
          : "🔥 비상 난로 발동! 무료 눈보라 + 이글루 체력 20% 회복!"
      );
    }
    if (r.iglooHp <= 0) {
      this._finishRun(false, false);
    }
  }

  _calcDamage(atk, armor) {
    return Math.max(Math.ceil(atk * 0.2), atk - armor);
  }

  _getGroggyDmgMult() {
    const base = this._hasRelic("polar_mirror") ? 1.65 : BREAK_CONFIG.groggyDmgMult;
    return Number((base + (this._hasBlessing("weak_spot") ? 0.35 : 0)).toFixed(2));
  }

  _triggerBossBreak(boss, source = "blizzard") {
    if (!boss || !boss.isBoss || boss.hp <= 0) return;
    const r = this.run;
    const skCd = boss.aoeSkill ? boss.aoeSkill.cd : 7.5;
    const baseGroggy = this._hasRelic("polar_mirror") ? 5.0 : BREAK_CONFIG.groggyDur;
    const groggyDur = r.isHard ? Number((baseGroggy * 0.72).toFixed(1)) : baseGroggy;
    const groggyMult = this._getGroggyDmgMult();

    boss.aoeWindup = 0;
    boss.aoeWindupMax = 0;
    boss.aoeTimer = skCd * 0.75;
    boss.groggyTimer = groggyDur;
    boss.breakImmuneTimer = BREAK_CONFIG.immuneCd;
    boss.rushBreakHits = 0;
    boss.hitFlash = 0.28;

    r.bossBreaks = (r.bossBreaks || 0) + 1;
    if (!r.isSandbox) {
      this.save.stats.totalBreaks = (this.save.stats.totalBreaks || 0) + 1;
      this._incDailyStat("breaks", 1);
    }

    if (this._hasRelic("shatter_hammer")) {
      r.silverFish += 60;
      this._addFloatText(boss.x, WORLD.GROUND_Y + boss.yOffset - 85, "🔨 +60🐟", "#74c0fc", true);
    }
    if (this._hasBlessing("break_haste")) {
      r.blizzardCd = Math.max(0, r.blizzardCd * 0.6);
      r.rushCd = Math.max(0, r.rushCd * 0.6);
    }
    if (this._hasBlessing("break_shock")) {
      for (const en of r.enemies) {
        if (!en.isBoss && en.hp > 0) en.stunTimer = Math.max(en.stunTimer, 2.0);
      }
    }
    this._addFever(35);

    this.shake = Math.max(this.shake, 14);
    r.hitStopTimer = 0.08;
    r.breakCutIn = { timer: 0.9, maxTimer: 0.9, mult: groggyMult };
    sfx.bossBreak();
    this._addBurstParticles(boss.x - 10, WORLD.GROUND_Y + boss.yOffset - 18, "frost", 12, "#ffd43b");
    r.particles.push({
      kind: "ring",
      x: boss.x,
      y: WORLD.GROUND_Y + boss.yOffset,
      r: 14,
      maxR: 96,
      color: "#ffd43b",
      life: 0.42,
      maxLife: 0.42,
    });
    this._addFloatText(
      boss.x,
      WORLD.GROUND_Y + boss.yOffset - boss.def.size * 1.05,
      `⚡ BREAK! ${groggyMult}x`,
      "#ffd43b",
      true
    );
    const via = source === "rush" ? (isEn() ? "Rush Counter" : "대돌격 카운터") : isEn() ? "Blizzard Counter" : "눈보라 카운터";
    const bTitle = isEn() ? trEnemyName(boss.typeId, boss.bossTitle) : boss.bossTitle;
    this._showToast(
      isEn()
        ? `⚡ ${via} BREAK! [${bTitle}] Cancelled · ${groggyDur}s ${groggyMult}x DMG!`
        : `⚡ ${via} BREAK! [${bTitle}] 스킬 취소 · ${groggyDur}초 피해 ${groggyMult}배!`
    );
  }

  _applyDamage(target, rawAtk, knockback = 0, slowRatio = 0, slowDur = 0, bonusArmor = 0, opts = null) {
    let atkVal = rawAtk;
    let finalSlowDur = slowDur;
    let isAffinityHit = false;
    let isCritHit = false;

    if (opts?.isAllyAttack && opts.allyTypeId && target.side === "enemy") {
      let affMult = getAffinityBonus(opts.allyTypeId, target.def?.tribe, Boolean(opts.inEmperorAura));
      if (opts.allyTypeId === "spear" && target.def?.tribe === "cat" && this._hasBlessing("pierce_lance")) {
        affMult = Number((affMult + 0.2).toFixed(2));
      }
      if (affMult > 1.0) {
        atkVal = Math.round(atkVal * affMult);
        isAffinityHit = true;
      }
      if (opts.allyTypeId === "armor" && this._hasBlessing("knight_crit") && Math.random() < 0.25) {
        atkVal = Math.round(atkVal * 1.8);
        isCritHit = true;
      } else if (this.run?.envStormActive > 0 && Math.random() < 0.15) {
        atkVal = Math.round(atkVal * 1.6);
        isCritHit = true;
      }
      if (opts.allyTypeId === "snowball" && target.def?.tribe === "bear" && finalSlowDur > 0) {
        finalSlowDur += 0.5;
      }
    }

    if (target.side === "ally" && target.typeId === "shield" && opts?.attackerTribe === "seal") {
      atkVal = Math.round(atkVal * 0.85);
    }

    const isGroggyHit = Boolean(target.isBoss && target.groggyTimer > 0);
    if (isGroggyHit) {
      atkVal = Math.round(atkVal * this._getGroggyDmgMult());
    }

    const dmg = this._calcDamage(atkVal, target.armor + bonusArmor);
    target.hp -= dmg;
    target.hitFlash = 0.14;
    target.hpBarTimer = 2.5;

    if (knockback > 0) {
      if (target.side === "ally" && this.run?.rushActive > 0 && this._hasRelic("charge_banner")) {
        knockback = 0;
      }
      if (knockback > 0) {
        let resist = target.def.kbResist || (target.isBoss ? 0.65 : 0);
        if (target.side === "ally" && this._hasBlessing("shield_wall") && (target.typeId === "shield" || target.typeId === "armor")) {
          resist = Math.min(0.95, resist + 0.3);
        }
        const iceFloorKb = this.run?.chapterId === 3 && target.x >= 420 && target.x <= 660 ? 1.35 : 1.0;
        const push = knockback * iceFloorKb * (1 - resist);
        if (target.side === "ally") {
          target.x = Math.max(WORLD.IGLOO_HIT_X + 6, target.x - push);
        } else {
          const maxEnemyX = target.isBoss ? WORLD.SPAWN_ENEMY_X - 55 : WORLD.SPAWN_ENEMY_X - 18;
          target.x = Math.min(maxEnemyX, target.x + push);
        }
      }
    }

    if (
      target.side === "ally" &&
      target.typeId === "shield" &&
      this._hasRelic("steel_shield") &&
      opts?.attackerUnit &&
      opts.attackerUnit.hp > 0 &&
      Math.random() < 0.2
    ) {
      opts.attackerUnit.slowTimer = Math.max(opts.attackerUnit.slowTimer || 0, 1.0);
      opts.attackerUnit.slowRatio = Math.max(opts.attackerUnit.slowRatio || 0, 0.65);
    }

    if (finalSlowDur > 0 && slowRatio > 0) {
      const ccDur = target.side === "enemy" && target.isBoss && this.run?.isHard ? finalSlowDur * 0.6 : finalSlowDur;
      target.slowTimer = Math.max(target.slowTimer, ccDur);
      target.slowRatio = Math.max(target.slowRatio, slowRatio);
    }
    const suffix = isCritHit ? "💥" : isAffinityHit ? "▲" : "";
    const txtColor = isGroggyHit
      ? "#ffd43b"
      : isCritHit
        ? "#ff922b"
        : isAffinityHit
          ? "#f76707"
          : target.side === "enemy"
            ? "#ff6b6b"
            : "#3a86ff";
    this._addFloatText(
      target.x,
      WORLD.GROUND_Y + target.yOffset - target.def.size * 0.85,
      `-${dmg}${suffix}`,
      txtColor,
      false,
      isGroggyHit ? 1.42 : 1.0
    );
    this._addBurstParticles(
      target.x,
      WORLD.GROUND_Y + target.yOffset + 12,
      finalSlowDur > 0 ? "frost" : "impact",
      finalSlowDur > 0 ? 5 : 4
    );

    if (
      opts?.isAllyAttack &&
      this.run?.rushActive > 0 &&
      target.isBoss &&
      target.hp > 0 &&
      target.aoeWindup > 0 &&
      target.breakImmuneTimer <= 0
    ) {
      target.rushBreakHits = (target.rushBreakHits || 0) + 1;
      if (target.rushBreakHits >= (target.rushBreakReq || BREAK_CONFIG.rushHitsEarly)) {
        this._triggerBossBreak(target, "rush");
      }
    }
  }

  _addBurstParticles(x, y, kind = "impact", count = 5, customColor = null) {
    const r = this.run;
    if (!r || this.fxConfig.classicMode || this.fxConfig.juice <= 0) return;
    const n = Math.max(1, Math.round(count * Math.min(1.8, this.fxConfig.juice)));
    for (let i = 0; i < n; i++) {
      if (r.particles.length >= 180) break;
      const ang = -Math.PI * (0.1 + Math.random() * 0.8);
      const spd = kind === "puff" ? 28 + Math.random() * 44 : 48 + Math.random() * 96;
      r.particles.push({
        kind: kind === "frost" && i % 2 === 0 ? "shard" : "puff",
        x: x + (Math.random() - 0.5) * 14,
        y: y + (Math.random() - 0.5) * 8,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - (kind === "puff" ? 12 : 24),
        r: kind === "puff" ? 3.5 + Math.random() * 4.5 : 2.5 + Math.random() * 3.5,
        color:
          customColor ||
          (kind === "frost"
            ? i % 2 === 0
              ? "#a5d8ff"
              : "#e7f5ff"
            : i % 2 === 0
              ? "#ffffff"
              : "#d0ebff"),
        life: 0.34 + Math.random() * 0.22,
        maxLife: 0.56,
      });
    }
  }

  _addFloatText(x, y, text, color, important = false, fontScale = 1.0) {
    const list = this.run.floatTexts;
    const dmgMatch = !important && /^-\d+(▲|💥)?$/.exec(text);
    if (dmgMatch) {
      const incoming = Math.abs(parseInt(text, 10));
      const tag = dmgMatch[1] || "";
      for (let i = list.length - 1; i >= 0; i--) {
        const ft = list[i];
        if (!ft.important && ft.color === color && ft.life > 0.52 && /^-\d+(▲|💥)?$/.test(ft.text) && Math.abs(ft.x - x) <= 36) {
          const prev = Math.abs(parseInt(ft.text, 10));
          ft.text = `-${prev + incoming}${tag}`;
          ft.life = Math.max(ft.life, 0.72);
          ft.fontScale = Math.max(ft.fontScale || 1.0, fontScale);
          return;
        }
      }
    }
    if (!important) {
      let dmgCount = 0;
      let oldestNonImp = -1;
      for (let i = 0; i < list.length; i++) {
        if (!list[i].important) {
          dmgCount++;
          if (oldestNonImp < 0) oldestNonImp = i;
        }
      }
      if (dmgCount >= 12 && oldestNonImp >= 0) {
        list.splice(oldestNonImp, 1);
      }
    } else if (list.length >= 24) {
      const dropIdx = list.findIndex((ft) => !ft.important);
      if (dropIdx >= 0) list.splice(dropIdx, 1);
      else list.shift();
    }
    const jx = important ? 0 : (Math.random() - 0.5) * 36;
    const jy = important ? 0 : (Math.random() - 0.5) * 12;
    list.push({
      x: x + jx,
      y: y + jy,
      text,
      color,
      life: important ? 1.05 : 0.75,
      maxLife: important ? 1.05 : 0.75,
      important,
      fontScale,
    });
  }

  _addKO(u) {
    this.run.koUnits.push({
      spriteKey: `${u.side === "ally" ? "p" : "s"}_${u.typeId}`,
      x: u.x,
      y: WORLD.GROUND_Y + u.yOffset,
      vx: u.side === "ally" ? -85 - Math.random() * 40 : 85 + Math.random() * 40,
      vy: -240 - Math.random() * 70,
      rot: 0,
      vrot: u.side === "ally" ? -8 : 8,
      size: u.def.size,
      life: 0.85,
      maxLife: 0.85,
    });
  }

  _updateRun(dt) {
    const r = this.run;
    if (!r || r.paused || r.ended) return;

    if (r.breakCutIn && r.breakCutIn.timer > 0) {
      r.breakCutIn.timer = Math.max(0, r.breakCutIn.timer - dt);
      if (r.breakCutIn.timer <= 0) r.breakCutIn = null;
    }
    if (r.hitStopTimer > 0) {
      r.hitStopTimer = Math.max(0, r.hitStopTimer - dt);
      return;
    }

    const curSt = STAGES[r.stageIdx];
    let ftueSlowScale = 1.0;
    const isSt1Ftue =
      r.runMode === "campaign" &&
      curSt?.stage === 1 &&
      !r.isHard &&
      !r.isSandbox &&
      !this.save.ftue?.breakDone;
    if (isSt1Ftue) {
      const chargingBoss = r.enemies.find(
        (e) => e.hp > 0 && e.isBoss && e.aoeWindup > 0 && e.aoeWindupMax > 0
      );
      if (chargingBoss) {
        if (!r.ftueBreakActive && r.ftueHoldReal < 2.5) {
          r.ftueBreakActive = true;
          if (r.blizzardCd > 0) {
            r.blizzardCd = 0;
            this._addFloatText(WORLD.IGLOO_X + 55, WORLD.GROUND_Y - 130, isEn() ? "❄️ Skill Ready!" : "❄️ 스킬 준비 완료!", "#74c0fc", true);
          }
        }
        if (r.ftueBreakActive) {
          r.ftueHoldReal = (r.ftueHoldReal || 0) + dt;
          if (r.ftueHoldReal >= 2.5) {
            r.ftueBreakActive = false;
            if (this.save.ftue) {
              this.save.ftue.breakDone = true;
              persistSave(this.save);
            }
          } else {
            const remRatio = chargingBoss.aoeWindup / chargingBoss.aoeWindupMax;
            ftueSlowScale = remRatio <= 0.2 ? 0.03 : 0.2;
          }
        }
      } else if (r.ftueBreakActive) {
        r.ftueBreakActive = false;
      }
    }

    const simDt = dt * r.speed * (this.fxConfig?.tempo || 1) * ftueSlowScale;
    r.elapsedSec = (r.elapsedSec || 0) + simDt;
    if (r.reviveInvulnTimer > 0) r.reviveInvulnTimer = Math.max(0, r.reviveInvulnTimer - simDt);

    // Arctic Fever countdown
    if (r.feverActive > 0) {
      r.feverActive = Math.max(0, r.feverActive - simDt);
      if (r.feverFishBurst > 0) r.feverFishBurst = Math.max(0, r.feverFishBurst - simDt);
      if (r.feverActive <= 0) {
        r.feverGauge = 0;
        sfx.setFever(false);
      }
    }

    // Chapter environmental gimmicks (Ch.2~Ch.6)
    const chCdMult = r.chapterId === 4 ? 1.25 : 1.0;
    if (r.blizzardCd > 0) r.blizzardCd = Math.max(0, r.blizzardCd - simDt * chCdMult);
    if (r.rushCd > 0) r.rushCd = Math.max(0, r.rushCd - simDt * chCdMult);
    if (r.dropCds) {
      for (const did of Object.keys(r.dropCds)) {
        if (r.dropCds[did] > 0) r.dropCds[did] = Math.max(0, r.dropCds[did] - simDt * chCdMult);
      }
    }
    if (r.rushActive > 0) r.rushActive = Math.max(0, r.rushActive - simDt);
    if (r.empDecreeTimer > 0) r.empDecreeTimer = Math.max(0, r.empDecreeTimer - simDt);
    if (r.iglooShake > 0) r.iglooShake = Math.max(0, r.iglooShake - simDt * 3);
    if (r.envGaleActive > 0) r.envGaleActive = Math.max(0, r.envGaleActive - simDt);
    if (r.envStormActive > 0) r.envStormActive = Math.max(0, r.envStormActive - simDt);

    if (r.chapterId === 2) {
      r.envTimer -= simDt;
      if (r.envTimer <= 0) {
        r.envTimer = 14;
        r.envGaleActive = 4.0;
        this._showToast(
          isEn()
            ? "🌬️ Sunset Gale! (Ranged -15% · Melee/Shield +20%)"
            : "🌬️ 노을 칼바람! (원거리 -15% · 근접·방패 +20%)"
        );
      }
    } else if (r.chapterId === 5) {
      r.envTimer -= simDt;
      if (r.envTimer <= 0) {
        r.envTimer = 12;
        const aliveE = r.enemies.filter((e) => e.hp > 0);
        const dropX = aliveE.length > 0 ? aliveE[Math.floor(Math.random() * aliveE.length)].x : 580;
        r.envIceFalls.push({ x: dropX, timer: 1.4, maxTimer: 1.4 });
      }
      for (let i = r.envIceFalls.length - 1; i >= 0; i--) {
        const ic = r.envIceFalls[i];
        ic.timer -= simDt;
        if (ic.timer <= 0) {
          const baseIceDmg = Math.round(45 * (1 + (STAGES[r.stageIdx]?.stage || 25) * 0.08));
          for (const e of r.enemies) {
            if (e.hp > 0 && Math.abs(e.x - ic.x) <= 72) {
              const slowed = e.slowTimer > 0;
              const hitDmg = slowed ? Math.round(baseIceDmg * 2.5) : baseIceDmg;
              this._applyDamage(e, hitDmg, 16, 0.35, 1.5, 0, { isAllyAttack: false });
            }
          }
          r.particles.push({ kind: "ring", x: ic.x, y: WORLD.GROUND_Y + 10, r: 10, maxR: 72, color: "#74c0fc", life: 0.36, maxLife: 0.36 });
          this._addBurstParticles(ic.x, WORLD.GROUND_Y - 8, "frost", 10);
          sfx.iceFall();
          r.envIceFalls.splice(i, 1);
        }
      }
    } else if (r.chapterId === 6) {
      r.envTimer -= simDt;
      if (r.envTimer <= 0) {
        r.envTimer = 16;
        r.envStormActive = 5.0;
        this._showToast(
          isEn()
            ? "⚡ Crimson Storm! (Crit +15% · 2x Fever Charge!)"
            : "⚡ 붉은 폭풍 과부하! (치명타 +15% · 피버 충전 2배!)"
        );
      }
    }

    if (r.iceWall) {
      r.iceWall.timer -= simDt;
      if (r.iceWall.timer <= 0 || r.iceWall.hp <= 0) r.iceWall = null;
    }

    // Blizzard active effect
    if (r.blizzardActive > 0) {
      r.blizzardActive = Math.max(0, r.blizzardActive - simDt);
      r.blizzardTick -= simDt;
      if (r.blizzardTick <= 0) {
        r.blizzardTick = 0.5;
        const atkMult =
          (1 + r.inUpgrades.atk * 0.2) *
          (1 + getMetaBonus("metaAtk", this.save.meta.metaAtk || 0) / 100) *
          (this._hasBlessing("deep_freeze") ? 1.6 : 1);
        const tickDmg = Math.round(8.5 * atkMult);
        r.enemies.forEach((e) => {
          e.slowTimer = Math.max(e.slowTimer, 0.8);
          e.slowRatio = Math.max(e.slowRatio, 0.5);
          this._applyDamage(e, tickDmg);
        });
      }
    }

    // Auto-spawn ally penguins
    let spawnCd = Math.max(0.55, 3.0 - r.inUpgrades.cooldown * 0.21);
    if (this._hasBlessing("last_stand")) spawnCd *= 0.85;
    if (r.feverActive > 0) spawnCd *= 0.75;
    r.allySpawnTimer -= simDt;
    if (r.allySpawnTimer <= 0 && r.allies.length < 54) {
      r.allySpawnTimer = spawnCd;
      this._spawnAlly();
    }

    // Spawn stage enemies
    const st = STAGES[r.stageIdx];
    const spawnBaseInterval =
      r.runMode === "endless"
        ? 0.85
        : r.runMode === "boss_rush"
          ? 0.9
          : st.interval * (r.stageSpawnMult || 1);
    if (r.enemyQueue.length > 0) {
      r.enemySpawnTimer -= simDt;
      if (r.enemySpawnTimer <= 0) {
        const nextType = r.enemyQueue.shift();
        this._spawnEnemy(nextType);
        r.enemySpawnTimer = spawnBaseInterval * (0.85 + Math.random() * 0.3);
      }
    }

    // Precompute Emperor Penguin aura positions
    const emperors = r.allies.filter((a) => a.typeId === "emperor" && a.hp > 0);
    const empAuraMult = this._hasBlessing("emp_majesty") ? 1.45 : 1.0;

    // Update allies
    const hasFrostMom = this._hasBlessing("frost_momentum");
    for (const a of r.allies) {
      const feverMoveMult = r.feverActive > 0 ? 1.25 : 1.0;
      const feverAtkMult = r.feverActive > 0 ? 1.35 : 1.0;
      const galeBoost =
        r.envGaleActive > 0 && (a.typeId === "basic" || a.typeId === "shield" || a.typeId === "armor" || a.typeId === "spear")
          ? 1.2
          : 1.0;
      const iceMoveBoost = r.chapterId === 3 && a.x >= 420 && a.x <= 660 ? 1.2 : 1.0;
      const rushActiveSpeed =
        (r.rushActive > 0 && this._hasBlessing("fierce_rush") ? 1.25 : 1.0) *
        (hasFrostMom ? 1.18 : 1.0) *
        feverMoveMult *
        galeBoost *
        iceMoveBoost;
      a.animPhase += simDt * 9 * rushActiveSpeed;
      if (a.attackAnim > 0) a.attackAnim = Math.max(0, a.attackAnim - simDt * 2.4);
      if (a.hitFlash > 0) a.hitFlash = Math.max(0, a.hitFlash - simDt);
      if (a.hpBarTimer > 0) a.hpBarTimer = Math.max(0, a.hpBarTimer - simDt);
      if (a.stunTimer > 0) {
        a.stunTimer -= simDt;
        continue;
      }
      if (a.slowTimer > 0) {
        a.slowTimer -= simDt;
        if (a.slowTimer <= 0) a.slowRatio = 0;
      }

      let auraSpd = 0;
      for (const emp of emperors) {
        if (Math.abs(emp.x - a.x) <= emp.def.auraRange * empAuraMult) {
          auraSpd = emp.def.auraAtkSpd;
          break;
        }
      }

      const allyRange = a.def.range + (a.typeId === "spear" && this._hasBlessing("pierce_lance") ? 35 : 0);
      let target = null;
      let bestDist = Infinity;
      for (const e of r.enemies) {
        if (e.hp <= 0) continue;
        const dist = e.x - a.x;
        if (dist >= -18 && dist <= allyRange && dist < bestDist) {
          bestDist = dist;
          target = e;
        }
      }

      if (target) {
        const totalSpdMult =
          (1 + auraSpd + (r.empDecreeTimer > 0 ? 0.3 : 0)) *
          (r.rushActive > 0 && this._hasBlessing("fierce_rush") ? 1.25 : 1.0) *
          (hasFrostMom ? 1.12 : 1.0) *
          feverAtkMult *
          galeBoost;
        a.atkTimer -= simDt * totalSpdMult * (1 - a.slowRatio);
        if (a.atkTimer <= 0) {
          a.atkTimer = a.def.atkCd;
          a.attackAnim = 1.0;
          const rushMult = r.rushActive > 0 ? 1.3 : 1.0;
          const inEmperorAura = auraSpd > 0;
          const empAtkBonus = inEmperorAura && this._hasBlessing("emp_majesty") ? 1.15 : 1.0;
          const galeRangedMult = r.envGaleActive > 0 && a.def.projectile === "snowball" ? 0.85 : 1.0;
          const atkVal = Math.round(a.atk * rushMult * empAtkBonus * galeRangedMult);
          const dmgOpts = { allyTypeId: a.typeId, inEmperorAura, isAllyAttack: true };

          if (a.def.projectile === "snowball") {
            a.shotCount = (a.shotCount || 0) + 1;
            const isMega = this._hasRelic("avalanche_pouch") && a.shotCount % 3 === 0;
            const splash = (a.def.splashRange || 0) * (isMega ? 1.4 : 1);
            r.projectiles.push({
              side: "ally",
              kind: "snowball",
              allyTypeId: a.typeId,
              inEmperorAura,
              isMegaSnow: isMega,
              x: a.x + 14,
              y: WORLD.GROUND_Y + a.yOffset - 28,
              tx: target.x,
              ty: WORLD.GROUND_Y + target.yOffset - 24,
              t: 0,
              dur: 0.34,
              atk: atkVal,
              splashRange: splash,
              slowRatio: a.def.slowRatio || 0,
              slowDur: a.def.slowDur || 0,
              target,
            });
            if (inEmperorAura && this._hasBlessing("emp_double_snow")) {
              r.projectiles.push({
                side: "ally",
                kind: "snowball",
                allyTypeId: a.typeId,
                inEmperorAura,
                x: a.x + 10,
                y: WORLD.GROUND_Y + a.yOffset - 32,
                tx: target.x + 12,
                ty: WORLD.GROUND_Y + target.yOffset - 22,
                t: 0,
                dur: 0.42,
                atk: Math.round(atkVal * 0.85),
                splashRange: a.def.splashRange || 0,
                slowRatio: a.def.slowRatio || 0,
                slowDur: a.def.slowDur || 0,
                target,
              });
            }
            sfx.snowball();
          } else if (a.def.thrustRange) {
            const tRange = a.def.thrustRange + (this._hasBlessing("pierce_lance") ? 35 : 0);
            const maxPierce = (a.def.pierce || 2) + (this._hasRelic("frost_spear") ? 1 : 0);
            const inRange = r.enemies
              .filter((e) => e.hp > 0 && e.x - a.x >= -15 && e.x - a.x <= tRange)
              .sort((e1, e2) => e1.x - e2.x);
            let hits = 0;
            for (const e of inRange) {
              this._applyDamage(e, atkVal, 0, a.def.slowRatio || 0, a.def.slowDur || 0, 0, dmgOpts);
              hits++;
              if (hits >= maxPierce) break;
            }
            r.particles.push({
              kind: "thrust",
              x: a.x + 18,
              y: WORLD.GROUND_Y + a.yOffset - 24,
              len: tRange - 12,
              color: "#74c0fc",
              life: 0.22,
              maxLife: 0.22,
            });
            sfx.spear();
          } else if (a.def.splashRange) {
            let count = 0;
            for (const e of r.enemies) {
              if (e.hp > 0 && e.x - a.x >= -15 && e.x - a.x <= a.def.splashRange) {
                this._applyDamage(e, atkVal, a.def.knockback || 0, 0, 0, 0, dmgOpts);
                count++;
                if (count >= (a.def.splashMax || 3)) break;
              }
            }
            r.particles.push({
              kind: "ring",
              x: a.x + 28,
              y: WORLD.GROUND_Y + a.yOffset - 16,
              r: 10,
              maxR: 52,
              color: "#74c0fc",
              life: 0.25,
              maxLife: 0.25,
            });
            sfx.hit();
          } else {
            const kb = (a.def.knockback || 0) * (a.typeId === "shield" && this._hasRelic("steel_shield") ? 2 : 1);
            this._applyDamage(target, atkVal, kb, 0, 0, 0, dmgOpts);
            sfx.hit();
          }
        }
      } else {
        a.x = Math.min(WORLD.SPAWN_ENEMY_X - 75, a.x + a.def.speed * rushActiveSpeed * (1 - a.slowRatio) * simDt);
      }
    }

    // Update enemies
    for (const e of r.enemies) {
      e.aliveSec = (e.aliveSec || 0) + simDt;
      e.animPhase += simDt * (e.def.tribe === "cat" ? 11 : e.def.tribe === "bear" ? 6.5 : 8);
      if (e.attackAnim > 0) e.attackAnim = Math.max(0, e.attackAnim - simDt * (e.def.tribe === "cat" ? 3.2 : 2.4));
      if (e.aoeAnim > 0) e.aoeAnim = Math.max(0, e.aoeAnim - simDt * 0.92);
      if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - simDt);
      if (e.hpBarTimer > 0) e.hpBarTimer = Math.max(0, e.hpBarTimer - simDt);
      if (e.breakImmuneTimer > 0) e.breakImmuneTimer = Math.max(0, e.breakImmuneTimer - simDt);
      if (e.groggyTimer > 0) {
        e.groggyTimer = Math.max(0, e.groggyTimer - simDt);
        continue;
      }
      if (e.stunTimer > 0) {
        e.stunTimer -= simDt;
        continue;
      }
      if (e.slowTimer > 0) {
        e.slowTimer -= simDt;
        if (e.slowTimer <= 0) e.slowRatio = 0;
      }

      // Stage Boss AoE special attack
      if (e.isBoss && e.aoeSkill) {
        const sk = e.aoeSkill;
        const bossChargeMult = r.chapterId === 4 ? 1.15 : 1.0;
        if (e.aoeWindup > 0) {
          e.aoeWindup -= simDt * bossChargeMult;
          if (e.aoeWindup <= 0) {
            e.aoeWindupMax = 0;
            e.rushBreakHits = 0;
            e.aoeTimer = sk.cd;
            e.aoeAnim = 1.0;
            e.attackAnim = 0;
            this._addBurstParticles(e.x - 28, WORLD.GROUND_Y + e.yOffset, "spark", 10, sk.color);

            // Compute frontline target point in range for multi-phase full-range VFX
            let bestAllyX = null;
            let nearestDist = Infinity;
            for (const a of r.allies) {
              if (a.hp <= 0) continue;
              const d = e.x - a.x;
              if (d >= -24 && d <= sk.range && d < nearestDist) {
                nearestDist = d;
                bestAllyX = a.x;
              }
            }
            const rawTargetX = bestAllyX !== null ? bestAllyX : e.x - sk.range * 0.78;
            const vfxTargetX = Math.max(WORLD.IGLOO_HIT_X + 12, rawTargetX);
            const extendedDur =
              sk.fxKind === "aurora" ||
              sk.fxKind === "boulder" ||
              sk.fxKind === "lightning" ||
              sk.fxKind === "rune" ||
              sk.fxKind === "phantom" ||
              sk.fxKind === "zigzag" ||
              sk.fxKind === "dash";
            const fxObj = createSkillVfx({
              fxKind: sk.fxKind,
              originX: e.x,
              targetX: vfxTargetX,
              groundY: WORLD.GROUND_Y + e.yOffset + 20,
              range: sk.range,
              dir: -1,
              paletteKey: "enemy",
              scale: Math.min(1.18, 0.85 + e.sizeScale * 0.16),
              dur: extendedDur ? 1.25 : 1.08,
              onSubHit: (pwr) => {
                this.shake = Math.max(this.shake, pwr * 0.65);
              },
            });
            r.skillVfx.push(fxObj);
            e.activeVfx = fxObj;

            const aoeDmg = Math.round(e.atk * sk.dmgMult);
            if (r.iceWall && r.iceWall.hp > 0 && e.x >= r.iceWall.x - 10 && e.x - r.iceWall.x <= sk.range) {
              r.iceWall.hp = Math.max(0, r.iceWall.hp - aoeDmg);
              this._addFloatText(r.iceWall.x, WORLD.GROUND_Y - 62, `-${aoeDmg}🧊`, "#74c0fc");
            } else {
              for (const a of r.allies) {
                if (a.hp > 0 && e.x - a.x >= -36 && e.x - a.x <= sk.range) {
                  this._applyDamage(a, aoeDmg, sk.knockback || 0, sk.slowRatio || 0, sk.slowDur || 0, 0, {
                    attackerTribe: e.def.tribe,
                  });
                  if (sk.stunDur) a.stunTimer = Math.max(a.stunTimer, sk.stunDur);
                }
              }
              if (e.x - WORLD.IGLOO_HIT_X <= sk.range) {
                this._damageIgloo(Math.round(aoeDmg * 0.85));
                if (r.ended) return;
              }
            }
            if (sk.summon) {
              const cnt = sk.summonCount || 2;
              for (let sIdx = 0; sIdx < cnt; sIdx++) this._spawnEnemy(sk.summon);
              r.stageTotalEnemies += cnt;
            }
            this.shake = Math.max(this.shake, (SKILL_SHAKE_POWER[sk.fxKind] || 11) * 0.85);
            sfx.bossSkill(sk.fxKind);
          }
          continue;
        }
        if (!e.firstHpWindupDone && e.hp <= e.maxHp * 0.7 && (e.aliveSec || 0) >= 3.5 && e.aoeWindup <= 0) {
          e.firstHpWindupDone = true;
          e.aoeTimer = Math.min(e.aoeTimer, 0.12);
        }
        e.aoeTimer -= simDt * bossChargeMult;
        if (e.aoeTimer <= 0) {
          const hasTargetInAoe =
            e.x - WORLD.IGLOO_HIT_X <= sk.range + 20 ||
            r.allies.some((a) => a.hp > 0 && e.x - a.x >= -24 && e.x - a.x <= sk.range + 25);
          if (hasTargetInAoe) {
            e.aoeWindup = sk.windup;
            e.aoeWindupMax = sk.windup;
            e.rushBreakHits = 0;
            sfx.bossWindup();
            continue;
          }
        }
      }

      // Target priority: active Ice Wall (for enemies on the right side), then nearest ally, then igloo
      const wallAlive = r.iceWall && r.iceWall.hp > 0;
      const distToWall = wallAlive ? e.x - r.iceWall.x : Infinity;
      const canHitWall = Boolean(wallAlive && e.x >= r.iceWall.x - 8 && distToWall >= -12 && distToWall <= e.def.range);

      let target = null;
      if (!canHitWall) {
        let bestDist = Infinity;
        for (const a of r.allies) {
          if (a.hp <= 0) continue;
          const dist = e.x - a.x;
          if (dist >= -18 && dist <= e.def.range && dist < bestDist) {
            bestDist = dist;
            target = a;
          }
        }
      }
      const distToIgloo = e.x - WORLD.IGLOO_HIT_X;
      const canHitIgloo = !target && !canHitWall && distToIgloo <= e.def.range;

      if (target || canHitWall || canHitIgloo) {
        const stormAtkMult = r.envStormActive > 0 ? 1.15 : 1.0;
        e.atkTimer -= simDt * stormAtkMult * (1 - e.slowRatio);
        if (e.atkTimer <= 0) {
          e.atkTimer = e.def.atkCd;
          e.attackAnim = 1.0;

          let mult = 1.0;
          if (e.def.firstHitMult && !e.firstHitDone) {
            mult = e.def.firstHitMult;
            e.firstHitDone = true;
          }

          if (canHitWall && r.iceWall) {
            const wallDmg = Math.max(1, Math.round(e.atk * mult));
            r.iceWall.hp = Math.max(0, r.iceWall.hp - wallDmg);
            this._addFloatText(r.iceWall.x, WORLD.GROUND_Y - 62, `-${wallDmg}🧊`, "#74c0fc");
            sfx.hit();
          } else if (e.isBoss) {
            if (e.def.projectile) {
              // Ranged boss basic attack: full-range piercing projectile sweeping through frontline & igloo
              const pierceReach = Math.max(e.def.range + 60, 280);
              const endX = Math.max(WORLD.IGLOO_HIT_X, e.x - pierceReach);
              r.projectiles.push({
                side: "enemy",
                attackerTribe: e.def.tribe,
                kind: e.def.projectile,
                pierceAll: true,
                hitSet: new Set(),
                iglooHit: false,
                sx: e.x - 16,
                x: e.x - 16,
                y: WORLD.GROUND_Y + e.yOffset - 26,
                tx: endX,
                ty: WORLD.GROUND_Y + e.yOffset - 24,
                t: 0,
                dur: 0.42,
                atk: Math.round(e.atk * mult),
                slowRatio: e.def.slowRatio || 0,
                slowDur: e.def.slowDur || 0,
                color: e.aoeSkill?.color || "#74c0fc",
                target: null,
              });
            } else {
              // Melee boss basic attack: wide AoE cleave hitting every ally in reach
              const cleaveReach = Math.max(e.def.range + 45, 115);
              for (const a of r.allies) {
                if (a.hp > 0 && e.x - a.x >= -24 && e.x - a.x <= cleaveReach) {
                  let auraDef = 0;
                  for (const emp of emperors) {
                    if (Math.abs(emp.x - a.x) <= emp.def.auraRange * empAuraMult) {
                      auraDef = emp.def.auraDef;
                      break;
                    }
                  }
                  this._applyDamage(a, Math.round(e.atk * mult), e.def.knockback || 12, 0, 0, auraDef, {
                    attackerTribe: e.def.tribe,
                    attackerUnit: e,
                  });
                }
              }
              if (e.x - WORLD.IGLOO_HIT_X <= cleaveReach) {
                this._damageIgloo(e.atk * mult * (e.def.iglooMult || 1.0));
                if (r.ended) return;
              }
              r.particles.push({
                kind: "ring",
                x: e.x - 28,
                y: WORLD.GROUND_Y + e.yOffset - 8,
                r: 12,
                maxR: cleaveReach * 0.72,
                color: e.aoeSkill?.color || "#ff8787",
                life: 0.28,
                maxLife: 0.28,
              });
              sfx.hit();
            }
          } else if (target) {
            if (e.def.projectile) {
              r.projectiles.push({
                side: "enemy",
                attackerTribe: e.def.tribe,
                kind: e.def.projectile,
                x: e.x - 16,
                y: WORLD.GROUND_Y + e.yOffset - 26,
                tx: target.x,
                ty: WORLD.GROUND_Y + target.yOffset - 24,
                t: 0,
                dur: e.def.projectile === "fishbone" ? 0.28 : e.def.projectile === "iceboulder" ? 0.44 : 0.36,
                atk: Math.round(e.atk * mult),
                splashRange: e.def.splashRange || 0,
                slowRatio: e.def.slowRatio || 0,
                slowDur: e.def.slowDur || 0,
                target,
              });
            } else if (e.def.splashRange) {
              let count = 0;
              for (const a of r.allies) {
                if (a.hp > 0 && e.x - a.x >= -18 && e.x - a.x <= e.def.splashRange) {
                  let auraDef = 0;
                  for (const emp of emperors) {
                    if (Math.abs(emp.x - a.x) <= emp.def.auraRange * empAuraMult) {
                      auraDef = emp.def.auraDef;
                      break;
                    }
                  }
                  this._applyDamage(a, Math.round(e.atk * mult), e.def.knockback || 0, 0, 0, auraDef, {
                    attackerTribe: e.def.tribe,
                    attackerUnit: e,
                  });
                  count++;
                  if (count >= (e.def.splashMax || 3)) break;
                }
              }
              r.particles.push({
                kind: "ring",
                x: e.x - 24,
                y: WORLD.GROUND_Y + e.yOffset - 14,
                r: 10,
                maxR: 50,
                color: "#66d9e8",
                life: 0.25,
                maxLife: 0.25,
              });
              sfx.hit();
            } else {
              let auraDef = 0;
              for (const emp of emperors) {
                if (Math.abs(emp.x - target.x) <= emp.def.auraRange * empAuraMult) {
                  auraDef = emp.def.auraDef;
                  break;
                }
              }
              this._applyDamage(target, Math.round(e.atk * mult), e.def.knockback || 0, 0, 0, auraDef, {
                attackerTribe: e.def.tribe,
                attackerUnit: e,
              });
              sfx.hit();
            }
          } else if (canHitIgloo) {
            this._damageIgloo(e.atk * mult * (e.def.iglooMult || 1.0));
            if (r.ended) return;
          }
        }
      } else {
        const minStopX = r.iceWall && r.iceWall.hp > 0 ? Math.max(WORLD.IGLOO_HIT_X, r.iceWall.x) : WORLD.IGLOO_HIT_X;
        const iceMoveE = r.chapterId === 3 && e.x >= 420 && e.x <= 660 ? 1.2 : 1.0;
        e.x = Math.max(minStopX, e.x - e.def.speed * (e.speedMult || 1) * iceMoveE * (1 - e.slowRatio) * simDt);
      }
    }

    // Update projectiles
    for (let i = r.projectiles.length - 1; i >= 0; i--) {
      const p = r.projectiles[i];
      p.t += simDt / p.dur;
      if (p.side === "enemy" && r.iceWall && r.iceWall.hp > 0) {
        const px = (p.sx ?? p.x) + (p.tx - (p.sx ?? p.x)) * Math.min(1, p.t);
        const startX = p.sx ?? p.x;
        if (startX >= r.iceWall.x - 10 && px <= r.iceWall.x + 12) {
          r.iceWall.hp = Math.max(0, r.iceWall.hp - p.atk);
          this._addFloatText(r.iceWall.x, WORLD.GROUND_Y - 62, `-${p.atk}🧊`, "#74c0fc");
          this._addBurstParticles(r.iceWall.x, WORLD.GROUND_Y - 32, "frost", 5);
          sfx.hit();
          r.projectiles.splice(i, 1);
          continue;
        }
      }
      if (p.pierceAll) {
        const currX = p.sx + (p.tx - p.sx) * Math.min(1, p.t);
        for (const a of r.allies) {
          if (a.hp > 0 && !p.hitSet.has(a) && a.x >= currX - 22 && a.x <= p.sx + 18) {
            p.hitSet.add(a);
            let auraDef = 0;
            for (const emp of emperors) {
              if (Math.abs(emp.x - a.x) <= emp.def.auraRange) {
                auraDef = emp.def.auraDef;
                break;
              }
            }
            this._applyDamage(a, p.atk, 0, p.slowRatio || 0, p.slowDur || 0, auraDef, {
              attackerTribe: p.attackerTribe,
            });
            sfx.hit();
          }
        }
        if (!p.iglooHit && currX <= WORLD.IGLOO_HIT_X + 12) {
          p.iglooHit = true;
          this._damageIgloo(p.atk);
          if (r.ended) return;
        }
        if (p.t >= 1) r.projectiles.splice(i, 1);
        continue;
      }
      if (p.t >= 1) {
        const projOpts =
          p.side === "ally"
            ? { allyTypeId: p.allyTypeId, inEmperorAura: Boolean(p.inEmperorAura), isAllyAttack: true }
            : { attackerTribe: p.attackerTribe };
        if (p.target && p.target.hp > 0) {
          let auraDef = 0;
          if (p.side === "enemy") {
            for (const emp of emperors) {
              if (Math.abs(emp.x - p.target.x) <= emp.def.auraRange) {
                auraDef = emp.def.auraDef;
                break;
              }
            }
          }
          this._applyDamage(p.target, p.atk, 0, p.slowRatio || 0, p.slowDur || 0, auraDef, projOpts);
          sfx.hit();
        }
        if (p.splashRange > 0) {
          const pool = p.side === "ally" ? r.enemies : r.allies;
          for (const unit of pool) {
            if (unit !== p.target && unit.hp > 0 && Math.abs(unit.x - p.tx) <= p.splashRange) {
              this._applyDamage(unit, Math.round(p.atk * 0.65), 0, p.slowRatio || 0, p.slowDur || 0, 0, projOpts);
            }
          }
          r.particles.push({
            kind: "ring",
            x: p.tx,
            y: p.ty + 18,
            r: 8,
            maxR: p.splashRange,
            color: p.side === "ally" ? (p.isMegaSnow ? "#3bc9db" : "#a5d8ff") : "#748ffc",
            life: 0.28,
            maxLife: 0.28,
          });
        }
        if (p.side === "ally" && p.allyTypeId === "snowball" && this._hasBlessing("frost_bomb")) {
          const bonusSplash = Math.round(p.atk * 0.4);
          for (const en of r.enemies) {
            if (en.hp > 0 && Math.abs(en.x - p.tx) <= 80) {
              this._applyDamage(en, bonusSplash, 0, 0.35, 1.2, 0, projOpts);
            }
          }
        }
        r.projectiles.splice(i, 1);
      }
    }

    // Clean up dead units
    const fishMult =
      (1 + (this.save.meta.fishBonus || 0) * 0.09) *
      (this._hasBlessing("bountiful_fish") ? 1.2 : 1) *
      (r.feverFishBurst > 0 ? 2 : 1);
    for (let i = r.allies.length - 1; i >= 0; i--) {
      if (r.allies[i].hp <= 0) {
        this._addKO(r.allies[i]);
        r.allies.splice(i, 1);
      }
    }
    for (let i = r.enemies.length - 1; i >= 0; i--) {
      if (r.enemies[i].hp <= 0) {
        const dead = r.enemies[i];
        const reward = Math.round((dead.fishReward || dead.def.fish) * fishMult);
        r.silverFish += reward;
        r.stageKilledEnemies++;
        if (r.runMode === "endless") r.endlessKills = (r.endlessKills || 0) + 1;
        this._addFever(dead.isBoss ? 25 : 4.5);
        if (!r.isSandbox) {
          this.save.stats.totalKills = (this.save.stats.totalKills || 0) + 1;
          this._incDailyStat("kills", 1);
          if (!this.save.encounteredEnemies.includes(dead.typeId)) {
            this.save.encounteredEnemies.push(dead.typeId);
          }
          if (
            r.runMode === "campaign" &&
            STAGES[r.stageIdx]?.stage === 1 &&
            !r.isHard &&
            r.stageKilledEnemies === 5 &&
            !r.ftueBonusDropped
          ) {
            r.ftueBonusDropped = true;
            r.silverFish += 35;
            this._addFloatText(WORLD.IGLOO_X + 55, WORLD.GROUND_Y - 115, isEn() ? "+35🐟 Unlock Bonus!" : "+35🐟 펭귄 해금 보너스!", "#ffd43b", true);
          }
        }
        this._addFloatText(dead.x, WORLD.GROUND_Y + dead.yOffset - 50, `+${reward}🐟`, r.feverFishBurst > 0 ? "#ffd43b" : "#1e90ff");
        this._addKO(dead);
        sfx.ko();
        r.enemies.splice(i, 1);
      }
    }

    // Mid-wave Arctic Blessing 3-choice trigger
    if (
      !r.isSandbox &&
      !r.ended &&
      r.blessingThresholds &&
      r.blessingThresholds.length > 0 &&
      r.stageTotalEnemies > 0
    ) {
      const prog = r.stageKilledEnemies / r.stageTotalEnemies;
      if (prog >= r.blessingThresholds[0] && (r.enemyQueue.length > 0 || r.enemies.length > 0)) {
        r.blessingThresholds.shift();
        this._openBlessingChoice();
        return;
      }
    }

    // Update KO comical fly-away
    for (let i = r.koUnits.length - 1; i >= 0; i--) {
      const k = r.koUnits[i];
      k.x += k.vx * simDt;
      k.y += k.vy * simDt;
      k.vy += 640 * simDt;
      k.rot += k.vrot * simDt;
      k.life -= simDt;
      if (k.life <= 0) r.koUnits.splice(i, 1);
    }

    // Update particles & float texts
    for (let i = r.particles.length - 1; i >= 0; i--) {
      const pt = r.particles[i];
      if (pt.vx !== undefined) {
        pt.x += pt.vx * simDt;
        pt.y += pt.vy * simDt;
        pt.vy += 170 * simDt;
      }
      pt.life -= simDt;
      if (pt.life <= 0) r.particles.splice(i, 1);
    }
    for (let i = r.floatTexts.length - 1; i >= 0; i--) {
      const ft = r.floatTexts[i];
      ft.y -= 36 * simDt;
      ft.life -= simDt;
      if (ft.life <= 0) r.floatTexts.splice(i, 1);
    }

    // Keep Boss Tension BGM active while any boss is alive
    sfx.setBossTheme(r.enemies.some((e) => e.isBoss && e.hp > 0));

    // Full-width viewport across both landscape & portrait (no offscreen battlefield crop)
    r.camX = 0;

    if (r.enemyQueue.length === 0 && r.enemies.length === 0) {
      if (r.runMode === "endless") {
        if (r.stageClearedWait === 0) {
          const waveBonus = 4 + (r.endlessWave % 5 === 0 ? 15 : 0);
          r.earnedGold += waveBonus;
          sfx.stageClear();
          this._showToast(
            isEn() ? `♾️ Wave ${r.endlessWave} Cleared! (+${waveBonus}🌟)` : `♾️ Wave ${r.endlessWave} 돌파! (+${waveBonus}🌟)`
          );
          r.stageClearedWait = 0.65;
        } else {
          r.stageClearedWait -= simDt;
          if (r.stageClearedWait <= 0) {
            const clearedWave = r.endlessWave;
            this._loadEndlessWave(clearedWave + 1);
            if (clearedWave % 5 === 0) {
              this._openBlessingChoice();
            }
          }
        }
      } else if (r.runMode === "boss_rush") {
        if (r.stageClearedWait === 0) {
          r.earnedGold += 15;
          sfx.stageClear();
          const hasNextGate = r.bossRushIdx + 1 < BOSS_RUSH_GAUNTLET.length;
          this._showToast(
            hasNextGate
              ? isEn()
                ? `⚔️ Gate ${r.bossRushIdx + 1} Cleared! (+15🌟)`
                : `⚔️ ${r.bossRushIdx + 1}관문 격파! (+15🌟)`
              : isEn()
                ? "👑 All 6 Boss Rush Emperors Defeated!"
                : "👑 6대 제왕 보스 러시 올 클리어!"
          );
          r.stageClearedWait = 0.65;
        } else {
          r.stageClearedWait -= simDt;
          if (r.stageClearedWait <= 0) {
            const doneGate = r.bossRushIdx;
            if (doneGate + 1 < BOSS_RUSH_GAUNTLET.length) {
              this._loadBossRushGate(doneGate + 1);
              if (doneGate === 1 || doneGate === 3) {
                this._openBlessingChoice();
              }
            } else {
              this._finishRun(true, false);
            }
          }
        }
      } else {
        // Check stage clear (1 stage per match — finish cleanly without carrying over progress)
        if (r.stageClearedWait === 0) {
          const usedBonus = this._resolveDailyBonusReplay(r);
          const clearGold = getStageClearGold(st, r.isReplay, r.isHard, usedBonus);
          r.earnedGold = clearGold;
          sfx.stageClear();
          const stLabel = r.isHard ? `💀 Hard Stage ${st.stage}` : `Stage ${st.stage}`;
          this._showToast(
            r.isReplay
              ? usedBonus
                ? isEn()
                  ? `🔥 ${stLabel} Bonus Replay! (+${clearGold}🌟 · 100%)`
                  : `🔥 ${stLabel} 보너스 재도전! (+${clearGold}🌟 · 100%)`
                : isEn()
                  ? `✨ ${stLabel} Replay Clear! (+${clearGold}🌟 · 30%)`
                  : `✨ ${stLabel} 재도전 클리어! (+${clearGold}🌟 · 30%)`
              : isEn()
                ? `✨ ${stLabel} Clear! (+${clearGold}🌟)`
                : `✨ ${stLabel} 클리어! (+${clearGold}🌟)`
          );
          r.stageClearedWait = 0.65;
        } else {
          r.stageClearedWait -= simDt;
          if (r.stageClearedWait <= 0) {
            this._finishRun(true, false);
          }
        }
      }
    }

    this._syncHUD();
  }

  _resolveDailyBonusReplay(r) {
    if (!r || !r.isReplay || r.isSandbox) return false;
    if (r._usedDailyBonusReplay !== undefined) return Boolean(r._usedDailyBonusReplay);
    const br = this._ensureDailyBonusReplays();
    if (br.remaining > 0) {
      br.remaining -= 1;
      r._usedDailyBonusReplay = true;
      persistSave(this.save);
    } else {
      r._usedDailyBonusReplay = false;
    }
    return r._usedDailyBonusReplay;
  }

  _renderDefeatRecoveryBox(box, baseTotalGold = 0) {
    if (!box) return;
    const allMeta = [...META_CORE_UPGRADES, ...META_PROB_UPGRADES];
    let bestOpt = null;
    for (const u of allMeta) {
      const lv = this.save.meta?.[u.id] || 0;
      const maxLv = getEffectiveMetaMaxLv(u, this.save);
      if (lv >= maxLv) continue;
      const cost = getMetaCost(u, lv);
      if (this.save.goldFish >= cost && (!bestOpt || cost < bestOpt.cost)) {
        bestOpt = { u, lv, cost };
      }
    }
    const maxSlots = getMaxRelicSlots(countTotalStars(this.save));
    const hasFreeRelic =
      (this.save.equippedRelics || []).length < maxSlots &&
      (this.save.unlockedRelics || []).some((id) => !(this.save.equippedRelics || []).includes(id));

    box.classList.remove("hidden");
    if (bestOpt) {
      const tm = trMeta(bestOpt.u);
      box.innerHTML = `
        <div class="recovery-instant-row">
          <button id="btn-instant-upgrade" class="recovery-cta-btn recovery-instant-btn" type="button">
            ${
              isEn()
                ? `⚡ Buy ${tm.name} Lv.${bestOpt.lv + 1} (${bestOpt.cost}🌟)`
                : `⚡ 바로 강화: ${bestOpt.u.name} Lv.${bestOpt.lv + 1} (${bestOpt.cost}🌟)`
            }
          </button>
          <button id="btn-defeat-recover" class="recovery-cta-btn" type="button">
            ${isEn() ? "Lobby" : "로비"}
          </button>
        </div>
      `;
      box.querySelector("#btn-instant-upgrade").addEventListener("click", () => {
        if (this.save.goldFish < bestOpt.cost) return;
        sfx.unlock();
        sfx.upgrade();
        this.save.goldFish -= bestOpt.cost;
        this.save.meta[bestOpt.u.id] = bestOpt.lv + 1;
        persistSave(this.save);
        if (this.el.modalGold) {
          this.el.modalGold.textContent = `+${baseTotalGold} 🌟 (${isEn() ? "Total" : "총 보유"}: ${this.save.goldFish.toLocaleString()})`;
        }
        this._syncHUD();
        this._renderDefeatRecoveryBox(box, baseTotalGold);
      });
      box.querySelector("#btn-defeat-recover").addEventListener("click", () => {
        this.el.modal.classList.remove("open");
        this.lobbyTab = "core";
        this.goLobby();
      });
    } else if (hasFreeRelic) {
      box.innerHTML = `
        <button id="btn-defeat-recover" class="recovery-cta-btn" type="button">
          ${isEn() ? "🏺 Empty Relic slot! → Equip Relic" : "🏺 빈 슬롯에 유물 장착하기 → 유물 탭 이동"}
        </button>
      `;
      box.querySelector("#btn-defeat-recover").addEventListener("click", () => {
        this.el.modal.classList.remove("open");
        this.lobbyTab = "relics";
        this.goLobby();
      });
    } else {
      box.innerHTML = `<span class="recovery-tip">${isEn() ? "💡 Tip: Cast ❄️ Blizzard on Boss orange cast for 1.5x Groggy!" : "💡 팁: 보스 주황 게이지 때 ❄️ 눈보라로 끊으면 1.5배 그로기 피해!"}</span>`;
    }
  }

  _finishRun(victory, surrendered) {
    const r = this.run;
    if (!r || r.ended) return;
    r.ended = true;
    r.ftueBreakActive = false;
    this.lastResultDoubleClaimed = false;
    this._pendingAdAction = null;
    sfx.stopBgm();
    if (this.el.ftueDim) this.el.ftueDim.classList.add("hidden");
    if (this.el.ftueBanner) this.el.ftueBanner.classList.add("hidden");
    if (this.el.btnBlizzard) this.el.btnBlizzard.classList.remove("ftue-pulse");
    if (this.el.blessingModal) this.el.blessingModal.classList.remove("open");

    const st = STAGES[r.stageIdx] || STAGES[0];
    window.IglooPulse?.track(victory ? "stage_clear" : "stage_fail", {
      stage: st.stage,
      mode: r.runMode,
      isHard: r.isHard,
      isSandbox: r.isSandbox,
    });
    let totalGold = 0;
    let tierLabel = "";
    let shareSummary = "";

    if (r.runMode === "endless") {
      const reachedWave = Math.max(1, r.endlessWave || 1);
      totalGold = r.earnedGold || 0;
      if (!r.isSandbox) {
        this.save.endlessBestWave = Math.max(this.save.endlessBestWave || 0, reachedWave);
        this.save.endlessBestKills = Math.max(this.save.endlessBestKills || 0, r.endlessKills || 0);
        this.save.goldFish += totalGold;
        r.earnedGold = 0;
        persistSave(this.save);
      }
      tierLabel = getEndlessTier(reachedWave);
      shareSummary = isEn()
        ? `Wave ${reachedWave} · ${r.endlessKills || 0} kills · ${(r.elapsedSec || 0).toFixed(1)}s`
        : `도달 Wave ${reachedWave} · 격파 ${r.endlessKills || 0}기 · ${(r.elapsedSec || 0).toFixed(1)}s`;
      this.lastShareText = isEn()
        ? `[Pengu Pop: Igloo Squad] ♾️ Endless Wave ${reachedWave} (${tierLabel}) | ${r.endlessKills || 0} kills | ${r.relics.length} Relics`
        : `[팽구 팝: 이글루 수비대] ♾️ 무한 서바이벌 Wave ${reachedWave} (${tierLabel}) | 격파 ${r.endlessKills || 0}기 | 유물 ${r.relics.length} · 축복 ${r.blessings.length}`;
      sfx.gameOver();
      this.el.modalTitle.textContent = isEn()
        ? surrendered
          ? "🏠 Endless Run Ended"
          : `♾️ Endless Wave ${reachedWave}!`
        : surrendered
          ? "🏠 무한 모드 종료"
          : `♾️ 무한 Wave ${reachedWave} 종료!`;
      this.el.modalDesc.textContent = isEn()
        ? `Best Wave ${this.save.endlessBestWave || reachedWave} · Earned ${totalGold}🌟`
        : `최고 기록 Wave ${this.save.endlessBestWave || reachedWave} · 누적 ${totalGold}🌟 획득!`;
      if (this.el.modalStars) {
        this.el.modalStars.classList.add("hidden");
        this.el.modalStars.innerHTML = "";
      }
      if (this.el.modalNextBtn) this.el.modalNextBtn.classList.add("hidden");
    } else if (r.runMode === "boss_rush") {
      const clearSec = r.elapsedSec || 0;
      const rushBonus = victory ? 120 : 0;
      totalGold = (r.earnedGold || 0) + rushBonus;
      if (!r.isSandbox) {
        if (victory) {
          this.save.bossRushClears = (this.save.bossRushClears || 0) + 1;
          if (!this.save.bossRushBestSec || clearSec < this.save.bossRushBestSec) {
            this.save.bossRushBestSec = Number(clearSec.toFixed(1));
          }
        }
        this.save.goldFish += totalGold;
        r.earnedGold = 0;
        persistSave(this.save);
      }
      tierLabel = victory ? getBossRushTier(clearSec) : isEn() ? `${Math.max(0, r.bossRushIdx)}/6 Gates` : `${Math.max(0, r.bossRushIdx)}/6 관문`;
      shareSummary = isEn()
        ? victory
          ? `All 6 Emperors · ${clearSec.toFixed(1)}s · ${r.bossBreaks} Breaks`
          : `Gate ${r.bossRushIdx + 1} · ${clearSec.toFixed(1)}s`
        : victory
          ? `6대 제왕 올 클리어 · ${clearSec.toFixed(1)}초 · 브레이크 ${r.bossBreaks}회`
          : `${r.bossRushIdx + 1}관문에서 패퇴 · ${clearSec.toFixed(1)}초`;
      this.lastShareText = isEn()
        ? `[Pengu Pop: Igloo Squad] 👑 Boss Rush ${victory ? `${clearSec.toFixed(1)}s (${tierLabel})` : `Gate ${r.bossRushIdx + 1}`} | ${r.bossBreaks} Breaks`
        : `[팽구 팝: 이글루 수비대] 👑 보스 러시 ${victory ? `${clearSec.toFixed(1)}s 완주 (${tierLabel})` : `${r.bossRushIdx + 1}관문 도전`} | 브레이크 ${r.bossBreaks}회`;
      if (victory) sfx.stageClear();
      else sfx.gameOver();
      this.el.modalTitle.textContent = isEn()
        ? victory
          ? "👑 Boss Rush Cleared!"
          : "❄️ Boss Rush Defeat"
        : victory
          ? "👑 보스 러시 정복!"
          : "❄️ 보스 러시 패퇴";
      this.el.modalDesc.textContent = isEn()
        ? victory
          ? `Defeated all 6 Emperors in ${clearSec.toFixed(1)}s!`
          : `Fell at Gate ${r.bossRushIdx + 1}. Upgrade & adjust Relics!`
        : victory
          ? `6대 제왕을 ${clearSec.toFixed(1)}초 만에 모두 격파했습니다!`
          : `보스 러시 ${r.bossRushIdx + 1}관문에서 물러났습니다. 유물과 영구 강화 후 재도전하세요!`;
      if (this.el.modalStars) {
        this.el.modalStars.classList.add("hidden");
        this.el.modalStars.innerHTML = "";
      }
      if (this.el.modalNextBtn) this.el.modalNextBtn.classList.add("hidden");
    } else {
      const usedBonusReplay = victory ? this._resolveDailyBonusReplay(r) : false;
      const stageClearGold = getStageClearGold(st, r.isReplay, r.isHard, usedBonusReplay);
      const missions = getStageMissions(st);
      const hpPct = r.iglooMaxHp > 0 ? (r.iglooHp / r.iglooMaxHp) * 100 : 0;
      const starMap = r.isHard ? this.save.hardStageStars : this.save.stageStars;
      const prevStars = Array.isArray(starMap?.[st.stage]) ? [...starMap[st.stage]] : [false, false, false];
      const missionResults = [
        Boolean(victory),
        Boolean(victory && hpPct >= (missions[1]?.hpReq || 75)),
        Boolean(
          victory &&
            (missions[2]?.id === "break"
              ? (r.bossBreaks || 0) >= (missions[2].breakReq || 1) ||
                ((r.elapsedSec || 999) <= (missions[2].speedStarSec || 40) && hpPct >= 85)
              : (r.elapsedSec || 0) <= (missions[2]?.timeLimit || 65))
        ),
      ];

      let starBonusGold = 0;
      if (victory && !r.isSandbox) {
        for (let i = 1; i <= 2; i++) {
          if (missionResults[i] && !prevStars[i]) {
            starBonusGold += missions[i].bonus || 0;
          }
        }
      }

      if (!r.isSandbox) {
        if (victory) {
          totalGold = stageClearGold + starBonusGold;
          if (r.isHard) {
            if (!Array.isArray(this.save.hardClearedStages)) this.save.hardClearedStages = [];
            if (!this.save.hardClearedStages.includes(st.stage)) this.save.hardClearedStages.push(st.stage);
            if (!this.save.hardStageStars || typeof this.save.hardStageStars !== "object") {
              this.save.hardStageStars = {};
            }
            this.save.hardStageStars[st.stage] = [
              true,
              Boolean(prevStars[1] || missionResults[1]),
              Boolean(prevStars[2] || missionResults[2]),
            ];
          } else {
            if (!Array.isArray(this.save.clearedStages)) this.save.clearedStages = [];
            if (!this.save.clearedStages.includes(st.stage)) this.save.clearedStages.push(st.stage);
            this.save.bestStage = Math.max(this.save.bestStage || 0, st.stage);
            this.save.stageStars[st.stage] = [
              true,
              Boolean(prevStars[1] || missionResults[1]),
              Boolean(prevStars[2] || missionResults[2]),
            ];
          }
          this.save.clears = (this.save.clears || 0) + 1;
          this._incDailyStat("clears", 1);
          if (hpPct >= 100) this.save.stats.flawlessClear = true;
        } else if (!surrendered) {
          const prog = r.stageTotalEnemies > 0 ? Math.min(1, r.stageKilledEnemies / r.stageTotalEnemies) : 0;
          const baseRef = getStageClearGold(st, r.isReplay, r.isHard, false);
          totalGold = prog >= 0.2 ? Math.max(2, Math.floor(baseRef * 0.4 * prog)) : 0;
        } else {
          totalGold = 0;
        }

        this.save.goldFish += totalGold;
        r.earnedGold = 0;
        persistSave(this.save);
      }

      if (this.el.modalStars) {
        if (victory) {
          this.el.modalStars.classList.remove("hidden");
          this.el.modalStars.innerHTML = missions
            .map((m, idx) => {
              const pass = missionResults[idx];
              const firstTimeBonus = idx > 0 && pass && !prevStars[idx] ? ` (+${m.bonus}🌟)` : "";
              const stateTag = isEn()
                ? pass
                  ? `⭐ Pass${firstTimeBonus}`
                  : idx === 0
                    ? "Miss"
                    : prevStars[idx]
                      ? "Done"
                      : "☆ Miss"
                : pass
                  ? `⭐ 달성${firstTimeBonus}`
                  : idx === 0
                    ? "미달"
                    : prevStars[idx]
                      ? "기달성"
                      : "☆ 미달";
              const mLabel = isEn()
                ? idx === 0
                  ? "Clear Stage"
                  : idx === 1
                    ? `Igloo HP >= ${m.hpReq || 75}%`
                    : m.id === "break"
                      ? `Boss Break x${m.breakReq || 1}`
                      : `Clear <= ${m.timeLimit || 65}s`
                : m.label;
              return `<div class="modal-star-item ${pass ? "pass" : ""}"><span>${mLabel}</span><span>${stateTag}</span></div>`;
            })
            .join("");
        } else {
          this.el.modalStars.classList.add("hidden");
          this.el.modalStars.innerHTML = "";
        }
      }

      const nextStageNum = st.stage + 1;
      const nextHardChId = Math.ceil(nextStageNum / 6);
      const canAdvance =
        victory &&
        r.stageIdx < STAGES.length - 1 &&
        (!r.isHard || isHardChapterUnlocked(this.save, nextHardChId));
      if (this.el.modalNextBtn) {
        this.el.modalNextBtn.classList.toggle("hidden", !canAdvance);
        if (canAdvance) {
          this.el.modalNextBtn.textContent = r.isHard
            ? isEn()
              ? `▶ Next Hard (💀 H.${nextStageNum})`
              : `▶ 다음 어려움 (💀 H.${nextStageNum})`
            : isEn()
              ? `▶ Next St.${nextStageNum}`
              : `▶ 다음 스테이지 (St.${nextStageNum})`;
        }
      }

      if (victory && r.runMode === "campaign" && !r.isSandbox) {
        this._scheduleNextStagePrefetch(r.stageIdx);
      }

      const modeTag = r.isHard ? (isEn() ? "💀 Hard " : "💀 어려움 ") : "";
      const subTxt = trStageSub(st);
      const bonusRemAfter = this._ensureDailyBonusReplays().remaining;
      if (victory) {
        sfx.stageClear();
        if (st.stage >= STAGES.length) {
          tierLabel = r.isHard ? (isEn() ? "💀 Frost King" : "💀 혹한 제왕") : isEn() ? "👑 Polar Guardian" : "👑 극지 수호자";
          shareSummary = isEn()
            ? `${modeTag}All 36 Stages · ${countTotalStars(this.save)}/216★`
            : `${modeTag}전 36스테이지 완주 · 누적 별 ${countTotalStars(this.save)}/216★`;
          this.lastShareText = isEn()
            ? `[Pengu Pop: Igloo Squad] 🎉 ${modeTag}All 36 Stages Cleared! (⭐ ${countTotalStars(this.save)}/216★)`
            : `[팽구 팝: 이글루 수비대] 🎉 ${modeTag}전 36스테이지 정복! (⭐ ${countTotalStars(this.save)}/216★)`;
          this.el.modalTitle.textContent = r.isHard
            ? isEn()
              ? "💀 Hard Mode Complete!"
              : "💀 어려움 정복 대성공!"
            : isEn()
              ? "🎉 Victory! All 36 Cleared!"
              : "🎉 극지 수호 대성공!";
          this.el.modalDesc.textContent = isEn()
            ? r.isReplay
              ? usedBonusReplay
                ? `${modeTag}Stage ${STAGES.length} [${subTxt}] Bonus Replay! (100% · ${bonusRemAfter}/${DAILY_BONUS_REPLAY_MAX} left)`
                : `${modeTag}Stage ${STAGES.length} [${subTxt}] replay clear! (30% Gold)`
              : `${modeTag}Stage ${STAGES.length} Awakened 3 Emperors defeated!`
            : r.isReplay
              ? usedBonusReplay
                ? `${modeTag}Stage ${STAGES.length} [${st.subtitle}] 보너스 재도전! (100% · 남은 ${bonusRemAfter}/${DAILY_BONUS_REPLAY_MAX})`
                : `${modeTag}Stage ${STAGES.length} [${st.subtitle}] 재도전 클리어! (30% 보상 적용)`
              : `${modeTag}Stage ${STAGES.length} 각성 3대 제왕까지 모두 격파했습니다!`;
        } else {
          this.el.modalTitle.textContent = isEn()
            ? `🎉 ${modeTag}Stage ${st.stage} Clear!`
            : `🎉 ${modeTag}Stage ${st.stage} 클리어!`;
          this.el.modalDesc.textContent = isEn()
            ? r.isReplay
              ? usedBonusReplay
                ? `[${subTxt}] Bonus Replay! (100% · ${bonusRemAfter}/${DAILY_BONUS_REPLAY_MAX} left${starBonusGold > 0 ? ` + ★ +${starBonusGold}🌟` : ""})`
                : `[${subTxt}] replay clear! (30% base${starBonusGold > 0 ? ` + ★ +${starBonusGold}🌟` : ""})`
              : `[${subTxt}] conquered! Next stage unlocked.`
            : r.isReplay
              ? usedBonusReplay
                ? `[${st.subtitle}] 보너스 재도전! (100% · 남은 ${bonusRemAfter}/${DAILY_BONUS_REPLAY_MAX}${starBonusGold > 0 ? ` + 첫 별 +${starBonusGold}🌟` : ""})`
                : `[${st.subtitle}] 재도전 클리어! (기본 보상 30%${starBonusGold > 0 ? ` + 첫 별 +${starBonusGold}🌟` : ""})`
              : `[${st.subtitle}] 정복 완료! 다음 스테이지가 해금되었습니다.`;
        }
      } else {
        sfx.gameOver();
        this.el.modalTitle.textContent = isEn()
          ? surrendered
            ? "🏠 Returned to Lobby"
            : "❄️ Igloo Destroyed!"
          : surrendered
            ? "🏠 로비로 복귀"
            : "❄️ 이글루가 무너졌어요!";
        const consolationTag =
          totalGold > 0
            ? isEn()
              ? ` (+${totalGold}🌟 wave bonus!)`
              : ` (진행 위로금 +${totalGold}🌟 지급!)`
            : "";
        this.el.modalDesc.textContent = isEn()
          ? `${modeTag}Stage ${st.stage} [${subTxt}] failed.${consolationTag} Upgrade or adjust Relics!`
          : `${modeTag}Stage ${st.stage} [${st.subtitle}]에서 물러났습니다.${consolationTag}`;
      }
    }

    if (this.el.modalShareBox) {
      const showShare = Boolean(shareSummary);
      this.el.modalShareBox.classList.toggle("hidden", !showShare);
      if (showShare) {
        if (this.el.modalTierBadge) this.el.modalTierBadge.textContent = tierLabel;
        if (this.el.modalRecordSummary) this.el.modalRecordSummary.textContent = shareSummary;
        if (this.el.modalCopyBtn) this.el.modalCopyBtn.textContent = t("result.copy");
      }
    }

    // Inline single-line Daily Mission Claim bar (even when 2-3 missions finish in 1 match!)
    if (this.el.modalDailyBar) {
      const dailySum = !r.isSandbox ? this._getClaimableDailySummary() : { missionCount: 0 };
      if (dailySum.missionCount > 0) {
        const claimCnt = dailySum.claimableMissions.length;
        const firstM = trDailyMission(dailySum.claimableMissions[0]);
        const label = isEn()
          ? dailySum.allBonusReady && claimCnt > 0
            ? `✅ ${claimCnt} Daily done! <span class="daily-bonus-pill">(+All Bonus)</span>`
            : dailySum.allBonusReady && claimCnt === 0
              ? `✅ <span class="daily-bonus-pill">Daily All-Clear Bonus!</span>`
              : claimCnt === 1
                ? `✅ Daily [${firstM.name}] done!`
                : `✅ ${claimCnt} Daily missions done!`
          : dailySum.allBonusReady && claimCnt > 0
            ? `✅ 일일 미션 ${claimCnt}건 달성! <span class="daily-bonus-pill">(+전체 보너스)</span>`
            : dailySum.allBonusReady && claimCnt === 0
              ? `✅ 일일 미션 <span class="daily-bonus-pill">전체 완료 보너스!</span>`
              : claimCnt === 1
                ? `✅ 일일 미션 [${dailySum.claimableMissions[0].name}] 달성!`
                : `✅ 일일 미션 ${claimCnt}건 달성!`;
        this.el.modalDailyBar.classList.remove("hidden");
        this.el.modalDailyBar.innerHTML = `
          <span>${label}</span>
          <button id="btn-inline-daily-claim" class="daily-inline-claim" type="button">${isEn() ? `Claim +${dailySum.missionGold}🌟` : `모두 받기 +${dailySum.missionGold}🌟`}</button>
        `;
        this.el.modalDailyBar.querySelector("#btn-inline-daily-claim").addEventListener("click", () => {
          const gained = this._claimDailyAllMissions();
          this.el.modalDailyBar.innerHTML = isEn()
            ? `<span>🎉 Daily +${gained}🌟 claimed!</span>`
            : `<span>🎉 일일 보상 +${gained}🌟 즉시 수령 완료!</span>`;
          this.el.modalGold.textContent = `+${totalGold + gained} 🌟 (${isEn() ? "Total" : "총 보유"}: ${this.save.goldFish.toLocaleString()})`;
          this._syncHUD();
        });
      } else {
        this.el.modalDailyBar.classList.add("hidden");
        this.el.modalDailyBar.innerHTML = "";
      }
    }

    // Defeat 1-Tap Instant Upgrade & Recovery Shortcut
    if (this.el.modalRecoveryBox) {
      if (!victory) {
        this._renderDefeatRecoveryBox(this.el.modalRecoveryBox, totalGold);
      } else {
        this.el.modalRecoveryBox.classList.add("hidden");
        this.el.modalRecoveryBox.innerHTML = "";
      }
    }

    if (this.el.modalAdBtn) {
      if (victory && !r.isSandbox && totalGold > 0) {
        this._pendingAdAction = { slot: "double_gold", amount: totalGold };
        this.el.modalAdBtn.classList.remove("hidden");
        this.el.modalAdBtn.disabled = false;
        this.el.modalAdBtn.textContent = t("result.ad_double", { n: totalGold });
      } else if (!victory && !surrendered && !r.isSandbox && !r.revivedUsed) {
        this._pendingAdAction = { slot: "revive" };
        this.el.modalAdBtn.classList.remove("hidden");
        this.el.modalAdBtn.disabled = false;
        this.el.modalAdBtn.textContent = t("result.ad_revive");
      } else {
        this._pendingAdAction = null;
        this.el.modalAdBtn.classList.add("hidden");
      }
    }

    this._syncHUD();
    this.el.modalGold.textContent = `+${totalGold} 🌟 (${isEn() ? "Total" : "총 보유"}: ${this.save.goldFish.toLocaleString()})`;
    this.el.modal.classList.add("open");
  }

  _syncHUD() {
    const r = this.run;
    if (!r) return;
    const st = STAGES[r.stageIdx] || STAGES[0];
    const remain = r.enemyQueue.length + r.enemies.length;
    const env = getChapterEnv(r.chapterId || 1);

    if (r.runMode === "endless") {
      this.el.hudStage.classList.remove("hard");
      this.el.hudStage.textContent = `♾️ Wave ${r.endlessWave}`;
      if (this.el.hudStageSub) this.el.hudStageSub.textContent = isEn() ? `Kills ${r.endlessKills || 0}` : `격파 ${r.endlessKills || 0}`;
    } else if (r.runMode === "boss_rush") {
      this.el.hudStage.classList.remove("hard");
      this.el.hudStage.textContent = `👑 ${r.bossRushIdx + 1}/6`;
      if (this.el.hudStageSub) {
        this.el.hudStageSub.textContent = isEn()
          ? trEnemyName(BOSS_RUSH_GAUNTLET[r.bossRushIdx]?.typeId, BOSS_RUSH_GAUNTLET[r.bossRushIdx]?.title || "Boss Rush")
          : BOSS_RUSH_GAUNTLET[r.bossRushIdx]?.title || "보스 러시";
      }
    } else {
      this.el.hudStage.classList.toggle("hard", Boolean(r.isHard));
      const chIdx = Math.floor((st.stage - 1) / 6) + 1;
      const subIdx = ((st.stage - 1) % 6) + 1;
      this.el.hudStage.textContent = this.view?.isPortrait
        ? r.isHard
          ? `💀 H.${chIdx}-${subIdx}`
          : `${chIdx}-${subIdx}`
        : r.isHard
          ? `💀 H.${st.stage}/${STAGES.length}`
          : `St.${st.stage}/${STAGES.length}`;
      if (this.el.hudStageSub) this.el.hudStageSub.textContent = trStageSub(st);
    }
    if (this.el.hudEnvPill) {
      const showEnv = r.chapterId > 1 || r.runMode !== "campaign";
      this.el.hudEnvPill.classList.toggle("hidden", !showEnv);
      if (showEnv) {
        const te = trEnv(r.chapterId || 1, env);
        this.el.hudEnvPill.textContent = `${env.icon} ${te.name}`;
        this.el.hudEnvPill.title = te.hint;
      }
    }
    this.el.hudRemain.textContent = isEn() ? `Foes ${remain}` : `적 ${remain}`;
    if (this.el.hudWaveFill) {
      const totalFoes = Math.max(1, r.stageTotalEnemies || remain || 1);
      const wavePct = Math.max(0, Math.min(100, ((totalFoes - remain) / totalFoes) * 100));
      this.el.hudWaveFill.style.width = `${wavePct}%`;
    }
    this.el.hudSilver.textContent = Math.floor(r.silverFish).toLocaleString();
    this.el.hudGold.textContent = (this.save.goldFish + r.earnedGold).toLocaleString();
    this.el.hudIglooHp.textContent = `${Math.ceil(r.iglooHp)}/${r.iglooMaxHp}`;
    const hpPct = Math.max(0, Math.min(100, (r.iglooHp / Math.max(1, r.iglooMaxHp)) * 100));
    if (this.el.hudIglooFill) {
      this.el.hudIglooFill.style.width = `${hpPct}%`;
    }
    if (this.el.hudFeverFill) {
      const fPct = r.feverActive > 0 ? (r.feverActive / 8.0) * 100 : Math.min(100, r.feverGauge || 0);
      this.el.hudFeverFill.style.width = `${Math.max(0, Math.min(100, fPct))}%`;
    }
    if (this.el.hudHpPill) {
      this.el.hudHpPill.classList.toggle("fever-on", r.feverActive > 0);
      this.el.hudHpPill.classList.toggle("hp-mid", hpPct <= 55 && hpPct > 25);
      this.el.hudHpPill.classList.toggle("hp-low", hpPct <= 25);
    }

    // Multi-boss HP bar + Cast/Groggy break gauge
    const bosses = r.enemies.filter((e) => e.isBoss);
    if (bosses.length > 0) {
      this.el.bossBarWrap.classList.remove("hidden");
      this.el.bossBarWrap.innerHTML = bosses
        .map((boss) => {
          const pct = Math.max(0, (boss.hp / boss.maxHp) * 100);
          const tribe = boss.def.tribe || "seal";
          const badge = TRIBE_META[tribe]?.badge || "👑";
          let stateBadge = "";
          let castBar = "";
          if (boss.groggyTimer > 0) {
            const gMax = this._hasRelic("polar_mirror") ? 5.0 : BREAK_CONFIG.groggyDur;
            const gMult = this._getGroggyDmgMult();
            const gPct = Math.max(0, Math.min(100, (boss.groggyTimer / gMax) * 100));
            stateBadge = `<span class="boss-state-badge groggy">💫 ${isEn() ? "GROGGY" : "그로기"} ${boss.groggyTimer.toFixed(1)}s · ${gMult}x</span>`;
            castBar = `<div class="boss-cast-track"><div class="boss-groggy-fill" style="width:${gPct}%"></div></div>`;
          } else if (boss.aoeWindup > 0 && boss.aoeWindupMax > 0) {
            const wPct = Math.max(0, Math.min(100, (1 - boss.aoeWindup / boss.aoeWindupMax) * 100));
            const rushHint =
              r.rushActive > 0 && boss.breakImmuneTimer <= 0
                ? isEn()
                  ? ` · 🔥Rush ${boss.rushBreakHits || 0}/${boss.rushBreakReq}`
                  : ` · 🔥대돌격 ${boss.rushBreakHits || 0}/${boss.rushBreakReq}`
                : boss.breakImmuneTimer <= 0
                  ? isEn()
                    ? " · ❄️Blizzard Counter!"
                    : " · ❄️눈보라 카운터!"
                  : "";
            stateBadge = `<span class="boss-state-badge">⚡ ${isEn() ? "Charging" : boss.aoeSkill?.name || "차징"}${rushHint}</span>`;
            castBar = `<div class="boss-cast-track"><div class="boss-cast-fill" style="width:${wPct}%"></div></div>`;
          }
          return `
            <div class="boss-row tribe-${tribe}">
              <div class="boss-row-head">
                <span class="boss-phase">${isEn() ? "BOSS" : boss.phaseLabel || "보스"}</span>
                <span class="boss-name">${badge} ${trEnemyName(boss.typeId, boss.bossTitle || boss.def.name)}${stateBadge}</span>
                <span class="boss-hp-num">${Math.ceil(boss.hp)}/${boss.maxHp}</span>
              </div>
              <div class="boss-bar-track"><div class="boss-bar-fill" style="width:${pct}%"></div></div>
              ${castBar}
            </div>
          `;
        })
        .join("");
    } else {
      this.el.bossBarWrap.classList.add("hidden");
      this.el.bossBarWrap.innerHTML = "";
    }

    // Active skills
    const hasteMult = 1 - Math.min(0.45, (this.save.meta?.skillHaste || 0) * 0.04);
    const blizMaxCd = Math.max(8, 25 * hasteMult);
    const bBtn = this.el.btnBlizzard;
    bBtn.disabled = r.blizzardCd > 0;
    bBtn.innerHTML =
      r.blizzardCd > 0
        ? `<span class="sk-ico">❄️</span><span class="sk-lbl">${t("skill.blizzard")}</span><small>${Math.ceil(r.blizzardCd)}s</small>`
        : `<span class="sk-ico">❄️</span><span class="sk-lbl">${t("skill.blizzard")}</span><small>${t("skill.ready")}</small>`;
    bBtn.classList.toggle("ready", r.blizzardCd <= 0);
    bBtn.style.setProperty("--sk-cd", String(r.blizzardCd > 0 ? Math.min(100, Math.max(0, (r.blizzardCd / blizMaxCd) * 100)) : 0));

    const rushUnlocked = r.runMode !== "campaign" || st.stage >= 3;
    const rushMaxCd = Math.max(10, 35 * hasteMult);
    const rBtn = this.el.btnRush;
    rBtn.disabled = !rushUnlocked || r.rushCd > 0;
    if (!rushUnlocked) {
      rBtn.innerHTML = `<span class="sk-ico">🔥</span><span class="sk-lbl">${t("skill.rush")}</span><small>${t("skill.rush_lock")}</small>`;
    } else if (r.rushCd > 0) {
      rBtn.innerHTML = `<span class="sk-ico">🔥</span><span class="sk-lbl">${t("skill.rush")}</span><small>${Math.ceil(r.rushCd)}s</small>`;
    } else {
      rBtn.innerHTML = `<span class="sk-ico">🔥</span><span class="sk-lbl">${t("skill.rush")}</span><small>${t("skill.ready")}</small>`;
    }
    rBtn.classList.toggle("ready", rushUnlocked && r.rushCd <= 0);
    rBtn.style.setProperty("--sk-cd", String(rushUnlocked && r.rushCd > 0 ? Math.min(100, Math.max(0, (r.rushCd / rushMaxCd) * 100)) : 0));

    // Internal 5 upgrade buttons
    this.el.inUpgradeBar.querySelectorAll(".in-upg-btn").forEach((btn) => {
      const id = btn.dataset.id;
      const def = IN_UPGRADES[id];
      const lv = r.inUpgrades[id];
      const isMax = lv >= def.maxLv;
      const cost = def.cost(lv);
      const canBuy = !isMax && r.silverFish >= cost;
      btn.disabled = !canBuy;
      btn.classList.toggle("can-buy", canBuy);
      const valText = isEn() ? def.valueText(lv).replace("종", "") : def.valueText(lv);
      btn.innerHTML = `
        <span class="u-top">${def.icon} ${trInUpgLabel(id, def)}</span>
        <span class="u-mid"><span class="u-lv">Lv.${lv}</span><span class="u-val">${valText}</span></span>
        <span class="u-cost">${isMax ? "MAX" : `🐟 ${cost}`}</span>
      `;
    });

    // Live spawn probability strip + equipped relic & active blessing mini badges
    // Keep button DOM nodes stable across frames so taps/clicks never detach mid-touch
    const { probs } = getSpawnProbabilities(r.inUpgrades.unlock, this.save.meta);
    const structKey = `${getLang()}|${r.inUpgrades.unlock}|${(r.relics || []).join(",")}|${(r.blessings || []).join(",")}|${Object.keys(probs).join(",")}`;
    if (this._lastProbStructKey !== structKey) {
      this._lastProbStructKey = structKey;
      const relicBadges = (r.relics || [])
        .map((rid) => RELICS.find((x) => x.id === rid))
        .filter(Boolean)
        .map((rel) => `<span class="relic-mini-badge" title="${trRelic(rel).name}">${rel.icon}</span>`)
        .join("");
      const blessingBadges = (r.blessings || [])
        .map((bid) => ARCTIC_BLESSINGS.find((x) => x.id === bid))
        .filter(Boolean)
        .map((bl) => {
          const tb = trBlessing(bl);
          return `<span class="blessing-mini-badge" title="${tb.name} (${tb.desc})">${bl.icon}</span>`;
        })
        .join("");
      const probHtml = Object.entries(probs)
        .map(([id, p]) => {
          const cfg = TACTICAL_DROP_CONFIG?.[id];
          const titleTxt = cfg
            ? isEn()
              ? `Tap to Tactical Drop (${cfg.cost}🐟)`
              : `탭하여 긴급 출격 (${cfg.cost}🐟)`
            : "";
          return `<button type="button" class="prob-pill drop-btn drop-card" data-drop-id="${id}" title="${titleTxt}"><span class="drop-cd-veil" aria-hidden="true"></span><span class="drop-avatar"><img class="drop-sprite" src="${PENGUIN_TYPES[id].sprite}?v=9p9" alt="" aria-hidden="true" /><strong class="drop-pct">${Math.round(p * 100)}%</strong></span><span class="drop-meta"><span class="drop-name">${trPenguinShort(id, PENGUIN_TYPES[id].name.replace(" 펭귄", ""))}</span><em class="drop-cost"></em></span></button>`;
        })
        .join("");
      this.el.spawnProbStrip.innerHTML = relicBadges + blessingBadges + probHtml;
    }
    this.el.spawnProbStrip.querySelectorAll("[data-drop-id]").forEach((btn) => {
      const id = btn.dataset.dropId;
      const cfg = TACTICAL_DROP_CONFIG?.[id];
      const pctEl = btn.querySelector(".drop-pct");
      const costEl = btn.querySelector(".drop-cost");
      if (pctEl && probs[id] != null) {
        const pctTxt = `${Math.round(probs[id] * 100)}%`;
        if (pctEl.textContent !== pctTxt) pctEl.textContent = pctTxt;
      }
      const cd = r.dropCds?.[id] || 0;
      const cdPct = cfg && cfg.cd > 0 && cd > 0 ? Math.min(100, Math.max(0, (cd / cfg.cd) * 100)) : 0;
      btn.style.setProperty("--cd-pct", cdPct.toFixed(1));
      const canAfford = cfg && r.silverFish >= cfg.cost;
      const canDrop = cfg && cd <= 0 && canAfford && r.allies.length < 58;
      btn.classList.toggle("on-cd", cd > 0);
      btn.classList.toggle("can-drop", Boolean(canDrop));
      btn.classList.toggle("no-fish", Boolean(cd <= 0 && !canDrop));
      const badgeTxt = cfg ? (cd > 0 ? `${Math.ceil(cd)}s` : `🐟${cfg.cost}`) : "";
      if (costEl && costEl.textContent !== badgeTxt) costEl.textContent = badgeTxt;
    });
    this._syncBattleFtue();
  }

  _syncBattleFtue() {
    const r = this.run;
    const upgBtns = this.el.inUpgradeBar ? this.el.inUpgradeBar.querySelectorAll(".in-upg-btn") : [];
    upgBtns.forEach((b) => b.classList.remove("ftue-pulse"));
    if (this.el.btnBlizzard) this.el.btnBlizzard.classList.remove("ftue-pulse");

    const st = r ? STAGES[r.stageIdx] : null;
    const isSt1Active =
      r && !r.ended && !r.isSandbox && r.runMode === "campaign" && st?.stage === 1 && !r.isHard;

    if (!isSt1Active) {
      if (this.el.ftueDim) this.el.ftueDim.classList.add("hidden");
      if (this.el.ftueBanner) this.el.ftueBanner.classList.add("hidden");
      return;
    }

    if (r.ftueBreakActive && !this.save.ftue?.breakDone) {
      if (this.el.ftueDim) this.el.ftueDim.classList.remove("hidden");
      if (this.el.btnBlizzard) this.el.btnBlizzard.classList.add("ftue-pulse");
      if (this.el.ftueBanner) {
        this.el.ftueBanner.textContent = isEn()
          ? "❄️ Tap [Blizzard] now to interrupt the Boss AoE cast!"
          : "❄️ 지금 [눈보라]를 눌러 보스 광역 스킬을 끊으세요!";
        this.el.ftueBanner.classList.remove("hidden");
      }
      return;
    }

    if (this.el.ftueDim) this.el.ftueDim.classList.add("hidden");

    const ftue = this.save.ftue || {};
    if (!ftue.atkDone && r.elapsedSec >= 1.2 && r.silverFish >= IN_UPGRADES.atk.cost(0) && r.inUpgrades.atk === 0) {
      const atkBtn = this.el.inUpgradeBar?.querySelector('.in-upg-btn[data-id="atk"]');
      if (atkBtn) atkBtn.classList.add("ftue-pulse");
      if (this.el.ftueBanner) {
        this.el.ftueBanner.textContent = isEn()
          ? "👆 Spend Silver Fish on [⚔️ ATK+] for your first upgrade!"
          : "👆 은빛 생선으로 [⚔️ 공격력 증가]를 눌러 첫 강화를 체험하세요!";
        this.el.ftueBanner.classList.remove("hidden");
      }
    } else if (
      ftue.atkDone &&
      !ftue.unlockDone &&
      r.silverFish >= IN_UPGRADES.unlock.cost(0) &&
      r.inUpgrades.unlock === 0
    ) {
      const unlBtn = this.el.inUpgradeBar?.querySelector('.in-upg-btn[data-id="unlock"]');
      if (unlBtn) unlBtn.classList.add("ftue-pulse");
      if (this.el.ftueBanner) {
        this.el.ftueBanner.textContent = isEn()
          ? "🐧 Tap [Unit+] to unlock Spearman Penguins!"
          : "🐧 [펭귄 종류+]를 눌러 창병 펭귄을 첫 해금해 보세요!";
        this.el.ftueBanner.classList.remove("hidden");
      }
    } else {
      if (this.el.ftueBanner) this.el.ftueBanner.classList.add("hidden");
    }
  }

  // ==================== RENDERING ====================

  _drawBackground(ctx, t) {
    // Seamless full-viewport sky & snow backdrop outside WORLD bounds
    const { cssW, cssH, scale, offsetX, offsetY, isPortrait } = this.view;
    const camX = isPortrait ? (this.run?.camX || 0) : 0;
    const minWorldX = -offsetX / scale + camX - 20;
    const maxWorldX = (cssW - offsetX) / scale + camX + 20;
    const minWorldY = -offsetY / scale - 20;
    const maxWorldY = (cssH - offsetY) / scale + 20;

    if (this.fxConfig.classicMode) {
      const sky = ctx.createLinearGradient(0, Math.min(0, minWorldY), 0, WORLD.GROUND_Y);
      sky.addColorStop(0, "#b8e2ff");
      sky.addColorStop(0.55, "#dff3ff");
      sky.addColorStop(1, "#f6fbff");
      ctx.fillStyle = sky;
      ctx.fillRect(minWorldX, minWorldY, maxWorldX - minWorldX, maxWorldY - minWorldY);

      ctx.fillStyle = "#cde7fa";
      ctx.beginPath();
      ctx.moveTo(0, WORLD.GROUND_Y - 40);
      ctx.lineTo(130, 215);
      sctxPathRidge(ctx);
      ctx.fill();

      const snow = ctx.createLinearGradient(0, WORLD.GROUND_Y - 48, 0, Math.max(WORLD.HEIGHT, maxWorldY));
      snow.addColorStop(0, "#f8fcff");
      snow.addColorStop(0.55, "#e6f3fd");
      snow.addColorStop(1, "#cbe5fa");
      ctx.fillStyle = snow;
      ctx.fillRect(minWorldX, WORLD.GROUND_Y - 42, maxWorldX - minWorldX, maxWorldY - (WORLD.GROUND_Y - 42));
      return;
    }

    const env = getChapterEnv(this.run?.chapterId || 1);

    // Extended chapter-matched sky above WORLD(0) & extended ground/sea below WORLD(HEIGHT)
    if (minWorldY < 0) {
      ctx.fillStyle = env.skyTop;
      ctx.fillRect(minWorldX, minWorldY, maxWorldX - minWorldX, 4 - minWorldY);
    }

    this._ensureChapterBg(this.run?.chapterId || 1);
    const sW = this.staticBgCanvas.width;
    const sH = this.staticBgCanvas.height;

    if (maxWorldY > WORLD.HEIGHT - 2) {
      ctx.fillStyle = env.snowBot;
      ctx.fillRect(minWorldX, WORLD.HEIGHT - 2, maxWorldX - minWorldX, Math.max(40, maxWorldY - WORLD.HEIGHT + 24));
    }

    // Seamless horizontal extension by stretching edge 1px vertical strips of staticBgCanvas
    if (minWorldX < 0 && sW > 1) {
      ctx.drawImage(this.staticBgCanvas, 0, 0, 1, sH, minWorldX, 0, -minWorldX + 1, WORLD.HEIGHT);
    }
    if (maxWorldX > WORLD.WIDTH && sW > 1) {
      ctx.drawImage(this.staticBgCanvas, sW - 1, 0, 1, sH, WORLD.WIDTH - 1, 0, maxWorldX - WORLD.WIDTH + 2, WORLD.HEIGHT);
    }

    // 1. Pre-rendered storybook arctic scenery
    ctx.drawImage(this.staticBgCanvas, 0, 0, WORLD.WIDTH, WORLD.HEIGHT);

    // Extend bottom 1px row downward pixel-for-pixel across full width so snow & sea continue seamlessly in portrait
    if (sW > 1 && sH > 1 && maxWorldY > WORLD.HEIGHT - 2) {
      ctx.drawImage(
        this.staticBgCanvas,
        0,
        sH - 1,
        sW,
        1,
        0,
        WORLD.HEIGHT - 1,
        WORLD.WIDTH,
        Math.max(40, maxWorldY - WORLD.HEIGHT + 24)
      );
      if (minWorldX < 0) {
        ctx.drawImage(this.staticBgCanvas, 0, sH - 1, 1, 1, minWorldX, WORLD.HEIGHT - 1, -minWorldX + 1, Math.max(40, maxWorldY - WORLD.HEIGHT + 24));
      }
      if (maxWorldX > WORLD.WIDTH) {
        ctx.drawImage(this.staticBgCanvas, sW - 1, sH - 1, 1, 1, WORLD.WIDTH - 1, WORLD.HEIGHT - 1, maxWorldX - WORLD.WIDTH + 2, Math.max(40, maxWorldY - WORLD.HEIGHT + 24));
      }
    }

    // Soften top horizon edge (y=0) using matching transparent RGB (never rgba(0,0,0,0) which muddies gradients)
    if (minWorldY < 0) {
      const n = parseInt(String(env.skyTop || "#9abae8").replace("#", ""), 16);
      const skyTopZero = `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, 0)`;
      const feather = ctx.createLinearGradient(0, -10, 0, 56);
      feather.addColorStop(0, env.skyTop);
      feather.addColorStop(0.32, env.skyTop);
      feather.addColorStop(1, skyTopZero);
      ctx.fillStyle = feather;
      ctx.fillRect(minWorldX, -10, maxWorldX - minWorldX, 68);
    }

    // Ch.3 Deep Glacier Ice Floor Zone (x: 420..660)
    if (this.run?.chapterId === 3) {
      ctx.save();
      const iceGrad = ctx.createLinearGradient(420, WORLD.GROUND_Y - 12, 660, WORLD.GROUND_Y + 38);
      iceGrad.addColorStop(0, "rgba(153, 233, 242, 0.25)");
      iceGrad.addColorStop(0.5, "rgba(102, 217, 232, 0.45)");
      iceGrad.addColorStop(1, "rgba(153, 233, 242, 0.25)");
      ctx.fillStyle = iceGrad;
      ctx.beginPath();
      ctx.ellipse(540, WORLD.GROUND_Y + 14, 120, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.65)";
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();
    }

    // 2. Vertical-curtain Aurora Borealis
    const auroraScale = this.fxConfig.aurora;
    if (auroraScale > 0.01) {
      ctx.save();
      const curtains = [
        { x0: 270, x1: 990, yBase: 148, yLift: -72, h: 125, cBot: "110, 250, 216", cMid: "130, 224, 255", cTop: "218, 178, 255", ph: 0 },
        { x0: 360, x1: 995, yBase: 192, yLift: -92, h: 110, cBot: "128, 246, 226", cMid: "162, 216, 255", cTop: "238, 186, 246", ph: 1.6 },
      ];
      for (const cur of curtains) {
        const segs = 34;
        const pts = [];
        for (let i = 0; i <= segs; i++) {
          const u = i / segs;
          const x = cur.x0 + (cur.x1 - cur.x0) * u;
          const arch = Math.sin(u * Math.PI * 1.45) * 26 + u * cur.yLift;
          const wave = Math.sin(u * 7.5 + t * 0.5 + cur.ph) * 16;
          const y = cur.yBase + arch + wave;
          const fade = Math.sin(u * Math.PI);
          pts.push({ x, y, fade });
        }

        const g = ctx.createLinearGradient(0, cur.yBase + cur.yLift - cur.h, 0, cur.yBase + 32);
        const alphaCore = Math.min(0.55, 0.36 * auroraScale);
        g.addColorStop(0, `rgba(${cur.cTop}, 0)`);
        g.addColorStop(0.32, `rgba(${cur.cTop}, ${alphaCore * 0.56})`);
        g.addColorStop(0.7, `rgba(${cur.cMid}, ${alphaCore * 0.88})`);
        g.addColorStop(0.92, `rgba(${cur.cBot}, ${alphaCore})`);
        g.addColorStop(1, `rgba(${cur.cBot}, 0)`);

        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
        for (let i = pts.length - 1; i >= 0; i--) {
          const liftH = cur.h * Math.pow(pts[i].fade, 0.75);
          ctx.lineTo(pts[i].x, pts[i].y - liftH);
        }
        ctx.closePath();
        ctx.fill();

        for (let i = 2; i < pts.length - 2; i += 2) {
          const p = pts[i];
          const rayH = cur.h * Math.pow(p.fade, 0.75);
          const rg = ctx.createLinearGradient(p.x, p.y - rayH, p.x, p.y + 4);
          const ra = Math.min(0.38, 0.24 * auroraScale * p.fade);
          rg.addColorStop(0, `rgba(${cur.cTop}, 0)`);
          rg.addColorStop(0.55, `rgba(${cur.cMid}, ${ra * 0.7})`);
          rg.addColorStop(0.9, `rgba(${cur.cBot}, ${ra})`);
          rg.addColorStop(1, `rgba(${cur.cBot}, 0)`);
          ctx.strokeStyle = rg;
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y + 2);
          ctx.lineTo(p.x + 8, p.y - rayH);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // 3. Cove shoreline ripples & floating ice floes
    ctx.save();
    const foamPolys = [
      [764, 386, 804, 381],
      [796, 405, 848, 401],
      [855, 355, 912, 352],
    ];
    for (let i = 0; i < foamPolys.length; i++) {
      const [x1, y1, x2, y2] = foamPolys[i];
      ctx.strokeStyle = `rgba(235, 249, 255, ${0.32 + 0.12 * Math.sin(t * 1.8 + i)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x1 + Math.sin(t + i) * 3, y1);
      ctx.lineTo(x2 + Math.sin(t + i) * 3, y2);
      ctx.stroke();
    }

    const drawIceFloe = (cx, cy, rx, ry, ph) => {
      const bob = Math.sin(t * 1.5 + ph) * 2.0;
      const y = cy + bob;
      const verts = [
        [-1.0, -0.15],
        [-0.58, -0.82],
        [0.42, -0.88],
        [1.0, -0.2],
        [0.72, 0.78],
        [-0.45, 0.85],
      ];
      ctx.strokeStyle = "rgba(225, 246, 255, 0.5)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(cx, y + 6, rx * 1.18, ry * 1.12, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = "#95ccf2";
      ctx.strokeStyle = "#5c86b0";
      ctx.lineWidth = 1.5;
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(cx + verts[0][0] * rx, y + verts[0][1] * ry);
      for (let i = 1; i < verts.length; i++) {
        ctx.lineTo(cx + verts[i][0] * rx, y + verts[i][1] * ry + 6);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#f6fbff";
      ctx.beginPath();
      ctx.moveTo(cx + verts[0][0] * rx, y + verts[0][1] * ry);
      for (let i = 1; i < verts.length; i++) {
        ctx.lineTo(cx + verts[i][0] * rx, y + verts[i][1] * ry);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    };

    drawIceFloe(884, 376, 26, 9, 0);
    drawIceFloe(924, 412, 34, 11, 1.8);
    ctx.restore();
  }

  _drawIgloo(ctx, r, t) {
    const shakeX =
      !this.prefersReducedMotion && r.iglooShake > 0
        ? Math.sin(t * 55) * 6 * r.iglooShake * (this.fxConfig?.juice || 1)
        : 0;
    const x = WORLD.IGLOO_X + shakeX;
    const y = WORLD.GROUND_Y + 26;
    const isDream = !this.fxConfig.classicMode;

    if (isDream) {
      const pulse = 0.88 + Math.sin(t * 3.1) * 0.12;
      ctx.save();
      const spill = ctx.createRadialGradient(x + 54, y - 12, 4, x + 64, y - 4, 92);
      spill.addColorStop(0, `rgba(255, 204, 96, ${0.55 * pulse})`);
      spill.addColorStop(0.5, `rgba(255, 186, 76, ${0.24 * pulse})`);
      spill.addColorStop(1, "rgba(255, 186, 76, 0)");
      ctx.fillStyle = spill;
      ctx.beginPath();
      ctx.ellipse(x + 64, y - 4, 92, 30, 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const img = this.sprites.igloo;
    const w = 215;
    const h = 174;
    if (img && img.complete) {
      ctx.drawImage(img, x - w / 2, y - h, w, h);
    }

    if (isDream) {
      ctx.save();
      const inner = ctx.createRadialGradient(x + 42, y - 28, 2, x + 42, y - 28, 36);
      inner.addColorStop(0, "rgba(255, 232, 148, 0.45)");
      inner.addColorStop(1, "rgba(255, 200, 96, 0)");
      ctx.fillStyle = inner;
      ctx.beginPath();
      ctx.arc(x + 42, y - 28, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Chimney smoke puffs
    this.smokeTimer -= 0.016;
    if (this.smokeTimer <= 0) {
      this.smokeTimer = 0.46;
      this.smokePuffs.push({
        x: x + 28,
        y: y - 168,
        r: 7 + Math.random() * 4,
        life: 2.0,
        maxLife: 2.0,
      });
    }
    for (let i = this.smokePuffs.length - 1; i >= 0; i--) {
      const s = this.smokePuffs[i];
      s.y -= 0.48;
      s.x += Math.sin(t * 2 + i) * 0.25 + 0.1;
      s.r += 0.075;
      s.life -= 0.016;
      if (s.life <= 0) {
        this.smokePuffs.splice(i, 1);
      } else {
        ctx.save();
        const a = Math.min(0.88, (s.life / s.maxLife) * (isDream ? 0.92 : 0.55));
        ctx.globalAlpha = a;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        if (isDream) {
          ctx.strokeStyle = "rgba(116, 152, 190, 0.55)";
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    const hpLv = r.inUpgrades.iglooHp + (this.save.meta.baseIglooHp || 0);
    if (isDream || hpLv >= 2) {
      const fx = x + 46;
      const fy = y - 134;
      ctx.save();
      ctx.strokeStyle = "#5c4033";
      ctx.lineWidth = 2.8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(fx, fy + 8);
      ctx.lineTo(fx + 10, fy - 24);
      ctx.stroke();
      ctx.fillStyle = "#ff5c5c";
      ctx.strokeStyle = "#5c4033";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(fx + 10, fy - 24);
      ctx.lineTo(fx + 38, fy - 14 + Math.sin(t * 5.5) * 2);
      ctx.lineTo(fx + 6, fy - 7);
      ctx.closePath();
      ctx.fill();
      if (isDream) ctx.stroke();
      ctx.restore();
    }
    if (hpLv >= 5) {
      const colors = ["#ffd43b", "#ff6b6b", "#69db7c", "#74c0fc", "#f783ac"];
      for (let i = 0; i < 5; i++) {
        const lx = x - 52 + i * 24;
        const ly = y - 105 + Math.sin(i * 0.8) * 10;
        ctx.fillStyle = colors[i];
        ctx.beginPath();
        ctx.arc(lx, ly, 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (r.iglooHp / r.iglooMaxHp < 0.35) {
      ctx.font = "22px sans-serif";
      ctx.fillText("💦", x + 55, y - 125 + Math.sin(t * 10) * 4);
    }

    // Igloo world-space HP & spawn cooldown mini-bar
    const barW = 136;
    const barH = 12;
    const bx = x - barW / 2;
    const by = y - h - 22;
    const ratio = Math.max(0, r.iglooHp / r.iglooMaxHp);

    ctx.fillStyle = "rgba(24, 42, 64, 0.78)";
    ctx.beginPath();
    ctx.roundRect(bx - 2, by - 2, barW + 4, barH + 4, 8);
    ctx.fill();

    ctx.fillStyle = ratio > 0.5 ? "#51cf66" : ratio > 0.25 ? "#fcc419" : "#ff6b6b";
    ctx.beginPath();
    ctx.roundRect(bx, by, barW * ratio, barH, 6);
    ctx.fill();

    if (isDream && ratio > 0.05) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
      ctx.beginPath();
      ctx.roundRect(bx + 2, by + 2, Math.max(4, barW * ratio - 4), 4, 3);
      ctx.fill();
    }

    const spawnCd = Math.max(0.55, 3.0 - r.inUpgrades.cooldown * 0.21);
    const cdRatio = 1 - Math.max(0, Math.min(1, r.allySpawnTimer / spawnCd));
    ctx.fillStyle = "rgba(255,255,255,0.7)";
    ctx.beginPath();
    ctx.roundRect(bx, by + barH + 5, barW, 4, 2);
    ctx.fill();
    ctx.fillStyle = "#339af0";
    ctx.beginPath();
    ctx.roundRect(bx, by + barH + 5, barW * cdRatio, 4, 2);
    ctx.fill();
  }

  _drawUnit(ctx, u, r, t) {
    const sp = this.sprites[`${u.side === "ally" ? "p" : "s"}_${u.typeId}`];
    const size = u.def.size * (u.sizeScale || 1);
    const groundY = WORLD.GROUND_Y + u.yOffset + 20;
    const isDream = !this.fxConfig.classicMode;
    const activeFx =
      u.side === "enemy" && u.isBoss && u.activeVfx && u.activeVfx.t < u.activeVfx.dur
        ? u.activeVfx
        : null;

    if (!activeFx) {
      if (isDream) {
        ctx.fillStyle = "rgba(38, 72, 112, 0.14)";
        ctx.beginPath();
        ctx.ellipse(u.x, groundY + 1, size * 0.4, size * 0.13, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(28, 56, 92, 0.24)";
        ctx.beginPath();
        ctx.ellipse(u.x, groundY, size * 0.26, size * 0.08, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = "rgba(44, 78, 114, 0.18)";
        ctx.beginPath();
        ctx.ellipse(u.x, groundY, size * 0.34, size * 0.11, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Emperor aura ring & ally buff shimmer
    if (u.side === "ally" && u.typeId === "emperor") {
      ctx.save();
      const auraW = u.def.auraRange * 0.55;
      const aura = ctx.createRadialGradient(u.x, groundY, 8, u.x, groundY, auraW);
      aura.addColorStop(0, "rgba(255, 224, 102, 0.28)");
      aura.addColorStop(0.7, "rgba(116, 192, 252, 0.14)");
      aura.addColorStop(1, "rgba(255, 224, 102, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.ellipse(u.x, groundY, auraW, 28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(250, 176, 5, 0.65)";
      ctx.lineWidth = 2.0;
      ctx.setLineDash([6, 5]);
      ctx.lineDashOffset = -t * 20;
      ctx.beginPath();
      ctx.ellipse(u.x, groundY, auraW, 25, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else if (u.side === "ally") {
      const hasEmp = r.allies.some(
        (emp) => emp.typeId === "emperor" && emp.hp > 0 && Math.abs(emp.x - u.x) <= emp.def.auraRange
      );
      if (hasEmp) {
        ctx.save();
        ctx.strokeStyle = "rgba(255, 212, 59, 0.55)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(u.x, groundY + 1, size * 0.4, size * 0.13, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Rush golden glow
    if (u.side === "ally" && r.rushActive > 0) {
      ctx.save();
      ctx.fillStyle = "rgba(255, 212, 59, 0.26)";
      ctx.beginPath();
      ctx.arc(u.x, groundY - size * 0.45, size * 0.52, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Boss ground aura, AoE telegraph warning zone, and Groggy state
    if (u.side === "enemy" && u.isBoss) {
      ctx.save();
      const pulse = 0.75 + Math.sin(t * 7) * 0.25;
      ctx.strokeStyle = u.groggyTimer > 0
        ? `rgba(255, 212, 59, ${0.75 * pulse})`
        : `rgba(255, 82, 82, ${0.42 * pulse})`;
      ctx.lineWidth = u.groggyTimer > 0 ? 3.0 : 2.4;
      ctx.beginPath();
      ctx.ellipse(u.x, groundY, size * 0.56, size * 0.16, 0, 0, Math.PI * 2);
      ctx.stroke();

      if (u.groggyTimer > 0) {
        const starAng = t * 5;
        for (let sIdx = 0; sIdx < 3; sIdx++) {
          const ang = starAng + (sIdx * Math.PI * 2) / 3;
          const sx = u.x + Math.cos(ang) * (size * 0.3);
          const sy = groundY - size * 0.92 + Math.sin(ang) * 7;
          ctx.fillStyle = sIdx % 2 === 0 ? "#ffd43b" : "#66d9e8";
          ctx.beginPath();
          ctx.arc(sx, sy, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (u.aoeWindup > 0 && u.aoeSkill) {
        const maxW = u.aoeWindupMax || u.aoeSkill.windup || 1.4;
        const ratio = Math.max(0, Math.min(1, 1 - u.aoeWindup / maxW));
        const warnR = u.aoeSkill.range;
        ctx.fillStyle = `rgba(255, 100, 40, ${0.14 + ratio * 0.22})`;
        ctx.strokeStyle = `rgba(255, 120, 30, ${0.65 + ratio * 0.35})`;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(u.x - warnR * 0.35, groundY, warnR * 0.65, 26, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Charging exclamation badge above boss head
        ctx.font = "bold 14px sans-serif";
        ctx.fillStyle = "#fd7e14";
        ctx.fillText("⚡", u.x - 7, groundY - size * 0.96);
      }
      ctx.restore();
    }

    const unitKey = `${u.side === "ally" ? "p" : "s"}_${u.typeId}`;
    const atkCastSheet = activeFx ? this.animSheets?.[`${unitKey}_atk`] : null;
    if (activeFx && atkCastSheet && atkCastSheet.complete && atkCastSheet.naturalWidth > 0) {
      const FRAME_COUNT = 8;
      const fw = atkCastSheet.naturalWidth / FRAME_COUNT;
      const fh = atkCastSheet.naturalHeight;
      const p = Math.min(1, activeFx.t / activeFx.dur);
      const frameIdx = Math.min(FRAME_COUNT - 1, Math.floor(p * FRAME_COUNT));
      drawCasterWithAfterimages(ctx, atkCastSheet, frameIdx, fw, fh, u.x, groundY, size * 1.28, -1, activeFx);
    } else {
      const isAoe = Boolean(u.aoeAnim > 0);
      const isAtk = !isAoe && u.attackAnim > 0;
      const actionKey = isAoe ? "aoe" : isAtk ? "atk" : "walk";
      const sheet = this.animSheets?.[`${unitKey}_${actionKey}`] || this.animSheets?.[`${unitKey}_${isAtk ? "atk" : "walk"}`];
      const hasSheet = Boolean(sheet && sheet.complete && sheet.naturalWidth > 0);

      const getFrameIdx = () => {
        const FRAME_COUNT = 8;
        if (isAoe) return Math.min(FRAME_COUNT - 1, Math.floor((1 - u.aoeAnim) * FRAME_COUNT));
        if (isAtk) return Math.min(FRAME_COUNT - 1, Math.floor((1 - u.attackAnim) * FRAME_COUNT));
        return Math.floor(u.animPhase * 1.15) % FRAME_COUNT;
      };

      const drawSource = (targetCtx, dx, dy, dw, dh) => {
        if (hasSheet) {
          const FRAME_COUNT = 8;
          const fw = sheet.naturalWidth / FRAME_COUNT;
          const fh = sheet.naturalHeight;
          const frameIdx = getFrameIdx();
          targetCtx.drawImage(sheet, frameIdx * fw, 0, fw, fh, dx, dy, dw, dh);
        } else if (sp && sp.complete && sp.naturalWidth > 0) {
          targetCtx.drawImage(sp, dx, dy, dw, dh);
        }
      };

      let drawW = size;
      let drawH = size;
      let ox = 0;
      let oy = 0;
      let footLift = 0;

      if (hasSheet) {
        const FRAME_COUNT = 8;
        const fw = sheet.naturalWidth / FRAME_COUNT;
        const fh = sheet.naturalHeight;
        const frameIdx = getFrameIdx();

        if (!isAoe && unitKey === "s_basic" && !isAtk) {
          oy = [0, 0, -2, -4, -7, -9, -2, 0][frameIdx];
        } else if (!isAoe && unitKey === "s_basic" && isAtk) {
          ox = [0, 2, 4, -4, -10, -4, -1, 0][frameIdx];
          oy = [0, 0, -2, -5, -7, -3, 0, 0][frameIdx];
        } else if (!isAoe && unitKey === "p_basic" && isAtk) {
          ox = [0, -2, -4, 3, 9, 5, 1, 0][frameIdx];
        }

        const padMult = isAoe ? 1.48 : unitKey === "p_basic" || unitKey === "s_basic" ? 1.12 : 1.28;
        drawH = size * padMult;
        drawW = drawH * (fw / fh);
        footLift = isAoe ? size * 0.16 : unitKey === "p_basic" || unitKey === "s_basic" ? 4 : size * 0.1;
      } else if (sp && sp.complete && sp.naturalWidth > 0) {
        drawH = size;
        drawW = size * (sp.naturalWidth / sp.naturalHeight);
      }

      ctx.save();
      if (hasSheet) {
        ctx.translate(u.x + ox, groundY + oy + footLift);
        if (isDream && isAtk) {
          const pop = 1 + Math.sin(u.attackAnim * Math.PI) * 0.055;
          ctx.scale(pop, 2 - pop);
        }
        drawSource(ctx, -drawW / 2, -drawH, drawW, drawH);
      } else {
        const bob = Math.abs(Math.sin(u.animPhase)) * 5;
        const tilt = Math.sin(u.animPhase) * 0.08;
        ctx.translate(u.x, groundY - bob);
        ctx.rotate(tilt);
        drawSource(ctx, -drawW / 2, -drawH, drawW, drawH);
      }

      if (u.hitFlash > 0 || u.slowTimer > 0) {
        if (isDream) {
          const fx = this.unitFxCtx;
          const cw = this.unitFxCanvas.width;
          const ch = this.unitFxCanvas.height;
          const fitScale = Math.min((cw - 8) / drawW, (ch - 8) / drawH, 1);
          const tw = drawW * fitScale;
          const th = drawH * fitScale;
          fx.globalCompositeOperation = "source-over";
          fx.clearRect(0, 0, cw, ch);
          drawSource(fx, (cw - tw) / 2, ch - th, tw, th);
          fx.globalCompositeOperation = "source-atop";
          fx.fillStyle = u.hitFlash > 0 ? "rgba(255, 252, 224, 0.72)" : "rgba(92, 196, 255, 0.45)";
          fx.fillRect(0, 0, cw, ch);
          fx.globalCompositeOperation = "source-over";
          ctx.drawImage(this.unitFxCanvas, (cw - tw) / 2, ch - th, tw, th, -drawW / 2, -drawH, drawW, drawH);
        } else {
          ctx.globalAlpha = u.hitFlash > 0 ? 0.45 : 0.28;
          ctx.fillStyle = u.hitFlash > 0 ? "#ffffff" : "#74c0fc";
          ctx.beginPath();
          ctx.arc(0, -size * 0.45, size * 0.38, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    if (isDream && u.slowTimer > 0) {
      ctx.save();
      for (let i = 0; i < 2; i++) {
        const ang = t * 4 + i * Math.PI;
        const cx = u.x + Math.cos(ang) * (size * 0.36);
        const cy = groundY - size * 0.48 + Math.sin(ang) * 7;
        ctx.fillStyle = "#e7f5ff";
        ctx.strokeStyle = "#4dabf7";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx, cy - 4);
        ctx.lineTo(cx + 3, cy);
        ctx.lineTo(cx, cy + 4);
        ctx.lineTo(cx - 3, cy);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    if (u.stunTimer > 0) {
      ctx.font = "15px sans-serif";
      ctx.fillText("💫", u.x - 8, groundY - size - 8 + Math.sin(t * 14) * 3);
    }

    if (u.side === "enemy" && u.isBoss && !u.def.isBoss) {
      ctx.fillStyle = "#f59f00";
      ctx.font = `${Math.round(size * 0.24)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText("👑", u.x, groundY - size * 0.92 + Math.sin(t * 5) * 2);
      ctx.textAlign = "left";
    }

    if (u.isBoss || (u.hp < u.maxHp && ((u.hpBarTimer || 0) > 0 || u.hp / u.maxHp < 0.75))) {
      const bw = u.isBoss ? 78 : 38;
      const bh = u.isBoss ? 7 : 5;
      const bx = u.x - bw / 2;
      const by = groundY - size - 10;
      ctx.fillStyle = "rgba(25, 42, 62, 0.72)";
      ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
      ctx.fillStyle = u.side === "ally" ? "#4dabf7" : "#ff6b6b";
      ctx.fillRect(bx, by, bw * Math.max(0, u.hp / u.maxHp), bh);
    }
  }

  _drawProjectiles(ctx, r) {
    const isDream = !this.fxConfig.classicMode;
    for (const p of r.projectiles) {
      const arcPeak = p.pierceAll
        ? 4
        : p.kind === "iceboulder"
          ? 72
          : p.kind === "fishbone"
            ? 36
            : isDream
              ? 56
              : 44;
      const px = p.x + (p.tx - p.x) * p.t;
      const arc = Math.sin(p.t * Math.PI) * arcPeak;
      const py = p.y + (p.ty - p.y) * p.t - arc;
      ctx.save();

      if (p.pierceAll) {
        ctx.strokeStyle = p.color || "#3bc9db";
        ctx.globalAlpha = 0.65;
        ctx.lineWidth = 6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(px, py);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      if (p.kind === "fishbone") {
        ctx.translate(px, py);
        ctx.rotate(-0.4 + p.t * 0.8);
        ctx.strokeStyle = "#4dabf7";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-10, 0);
        ctx.lineTo(10, 0);
        ctx.moveTo(-4, -5);
        ctx.lineTo(-4, 5);
        ctx.moveTo(2, -5);
        ctx.lineTo(2, 5);
        ctx.stroke();
        ctx.fillStyle = "#d0ebff";
        ctx.beginPath();
        ctx.moveTo(-14, 0);
        ctx.lineTo(-7, -5);
        ctx.lineTo(-7, 5);
        ctx.closePath();
        ctx.fill();
      } else if (p.kind === "iceboulder") {
        ctx.translate(px, py);
        ctx.rotate(p.t * 6);
        ctx.fillStyle = "#74c0fc";
        ctx.strokeStyle = "#1c7ed6";
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const ang = (k * Math.PI) / 3;
          const vx = Math.cos(ang) * 14;
          const vy = Math.sin(ang) * 14;
          if (k === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (p.kind === "frostball" || p.kind === "frostbreath") {
        const isWitch = p.kind === "frostball";
        const g = ctx.createRadialGradient(px - 2, py - 2, 1, px, py, 10);
        g.addColorStop(0, "#ffffff");
        g.addColorStop(0.5, isWitch ? "#e599f7" : "#99e9f2");
        g.addColorStop(1, isWitch ? "#ae3ec9" : "#22b8cf");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, 9.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        if (isDream) {
          ctx.beginPath();
          for (let step = 0; step <= 4; step++) {
            const st = Math.max(0, p.t - step * 0.045);
            const tx = p.x + (p.tx - p.x) * st;
            const ty = p.y + (p.ty - p.y) * st - Math.sin(st * Math.PI) * arcPeak;
            if (step === 0) ctx.moveTo(tx, ty);
            else ctx.lineTo(tx, ty);
          }
          ctx.strokeStyle = p.kind === "snowball" ? "rgba(255,255,255,0.65)" : "rgba(116,192,252,0.5)";
          ctx.lineWidth = p.kind === "snowball" ? 7 : 5;
          ctx.lineCap = "round";
          ctx.stroke();
        }
        ctx.fillStyle = p.kind === "snowball" ? "#ffffff" : "#74c0fc";
        ctx.strokeStyle = p.kind === "snowball" ? "#5c94c8" : "#2b7ec9";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(px, py, p.kind === "snowball" ? 9 : 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  _drawForeground(ctx, r, t) {
    if (this.fxConfig.classicMode) return;

    const drawRockCluster = (polys, outline) => {
      for (const poly of polys) {
        ctx.fillStyle = poly.col;
        ctx.beginPath();
        ctx.moveTo(poly.pts[0][0], poly.pts[0][1]);
        for (let i = 1; i < poly.pts.length; i++) ctx.lineTo(poly.pts[i][0], poly.pts[i][1]);
        ctx.closePath();
        ctx.fill();
      }
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      for (const poly of polys) {
        ctx.beginPath();
        ctx.moveTo(poly.pts[0][0], poly.pts[0][1]);
        for (let i = 1; i < poly.pts.length - 1; i++) {
          // Skip flat y=500 bottom edge so portrait mode never shows a hard rectangle cutoff
          if (poly.pts[i - 1][1] >= 499 && poly.pts[i][1] >= 499) {
            ctx.moveTo(poly.pts[i][0], poly.pts[i][1]);
          } else {
            ctx.lineTo(poly.pts[i][0], poly.pts[i][1]);
          }
        }
        ctx.stroke();
      }
    };

    ctx.save();
    if (!this.view?.isPortrait) {
      drawRockCluster(
        [
          { col: "#f4faff", pts: [[0, 444], [38, 434], [82, 466], [98, 502], [0, 502]] },
          { col: "#b4d2eb", pts: [[38, 434], [82, 466], [98, 502], [44, 502], [48, 464]] },
          { col: "#dbeeff", pts: [[74, 468], [108, 456], [134, 480], [126, 502], [82, 502]] },
          { col: "#9fc3e4", pts: [[108, 456], [134, 480], [126, 502], [106, 502]] },
        ],
        "rgba(90, 128, 168, 0.7)"
      );

      drawRockCluster(
        [
          { col: "#dbeeff", pts: [[1000, 442], [954, 452], [916, 482], [902, 502], [1000, 502]] },
          { col: "#9ec4e5", pts: [[954, 452], [916, 482], [902, 502], [952, 502], [948, 474]] },
          { col: "#f2f8ff", pts: [[912, 474], [886, 468], [866, 488], [872, 502], [908, 502]] },
        ],
        "rgba(90, 128, 168, 0.7)"
      );
    }

    if (r.rushActive > 0) {
      ctx.fillStyle = "rgba(255, 212, 59, 0.45)";
      for (let i = 0; i < 8; i++) {
        const mx = ((t * 240 + i * 130) % (WORLD.WIDTH - 120)) + 100;
        const my = WORLD.GROUND_Y + 8 + ((i * 19) % 34) - 16;
        ctx.beginPath();
        ctx.roundRect(mx, my, 18, 2.5, 2);
        ctx.fill();
      }
    }

    if (r.blizzardActive > 0) {
      const vig = ctx.createRadialGradient(
        WORLD.WIDTH / 2,
        WORLD.HEIGHT / 2,
        WORLD.WIDTH * 0.22,
        WORLD.WIDTH / 2,
        WORLD.HEIGHT / 2,
        WORLD.WIDTH * 0.58
      );
      vig.addColorStop(0, "rgba(180, 226, 255, 0)");
      vig.addColorStop(0.65, "rgba(116, 192, 252, 0.18)");
      vig.addColorStop(1, "rgba(51, 154, 240, 0.44)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, WORLD.WIDTH, WORLD.HEIGHT);

      // Diagonal icy gale wind streaks for crisp visual feedback
      ctx.strokeStyle = "rgba(231, 245, 255, 0.55)";
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      for (let i = 0; i < 12; i++) {
        const gx = WORLD.WIDTH - (((t * 460 + i * 97) % (WORLD.WIDTH + 180)) - 60);
        const gy = 70 + ((i * 37) % (WORLD.HEIGHT - 120));
        ctx.beginPath();
        ctx.moveTo(gx, gy);
        ctx.lineTo(gx - 42, gy + 16);
        ctx.stroke();
      }
    }

    // Ch.2 Gale wind visual streaks
    if (r.envGaleActive > 0) {
      ctx.strokeStyle = "rgba(255, 216, 168, 0.55)";
      ctx.lineWidth = 2.5;
      ctx.lineCap = "round";
      for (let i = 0; i < 10; i++) {
        const gx = WORLD.WIDTH - (((t * 520 + i * 111) % (WORLD.WIDTH + 140)) - 40);
        const gy = 95 + ((i * 31) % 240);
        ctx.beginPath();
        ctx.moveTo(gx, gy);
        ctx.lineTo(gx - 48, gy + 8);
        ctx.stroke();
      }
    }

    // Ch.5 Glacier icefall telegraphs
    if (Array.isArray(r.envIceFalls) && r.envIceFalls.length > 0) {
      for (const ic of r.envIceFalls) {
        const prog = 1 - Math.max(0, ic.timer / ic.maxTimer);
        ctx.fillStyle = "rgba(51, 154, 240, 0.22)";
        ctx.strokeStyle = "rgba(116, 192, 252, 0.9)";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(ic.x, WORLD.GROUND_Y + 14, 52, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        const dropY = -40 + prog * (WORLD.GROUND_Y + 34);
        ctx.fillStyle = "#a5d8ff";
        ctx.beginPath();
        ctx.moveTo(ic.x, dropY + 18);
        ctx.lineTo(ic.x - 14, dropY - 18);
        ctx.lineTo(ic.x + 14, dropY - 18);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Ch.6 Crimson storm overload vignette
    if (r.envStormActive > 0) {
      ctx.fillStyle = `rgba(224, 49, 49, ${0.12 + 0.05 * Math.sin(t * 9)})`;
      ctx.fillRect(-120, -100, WORLD.WIDTH + 240, WORLD.HEIGHT + 200);
    }

    // Arctic Fever 8s Aurora Border Climax
    if (r.feverActive > 0) {
      const pulse = 0.45 + 0.25 * Math.sin(t * 8);
      const borderGrad = ctx.createLinearGradient(0, 0, WORLD.WIDTH, 0);
      borderGrad.addColorStop(0, `rgba(102, 217, 232, ${pulse})`);
      borderGrad.addColorStop(0.35, `rgba(255, 212, 59, ${pulse})`);
      borderGrad.addColorStop(0.7, `rgba(218, 119, 242, ${pulse})`);
      borderGrad.addColorStop(1, `rgba(92, 245, 200, ${pulse})`);
      ctx.strokeStyle = borderGrad;
      ctx.lineWidth = 10;
      ctx.strokeRect(5, 5, WORLD.WIDTH - 10, WORLD.HEIGHT - 10);
      for (let i = 0; i < 8; i++) {
        const fx = ((t * 140 + i * 130) % (WORLD.WIDTH - 80)) + 40;
        const fy = WORLD.GROUND_Y - ((t * 90 + i * 50) % 160);
        ctx.fillStyle = i % 2 === 0 ? "rgba(255, 212, 59, 0.78)" : "rgba(102, 217, 232, 0.78)";
        ctx.beginPath();
        ctx.arc(fx, fy, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  _renderFrame(dt) {
    const ctx = this.ctx;
    this.elapsed += dt;

    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) this.el.toast.classList.remove("show");
    }

    if (this.shake > 0) {
      this.shake = Math.max(0, this.shake - dt * 22);
    }

    if (this.mode !== "battle" || !this.run) return;
    const r = this.run;
    const { dpr, scale, offsetX, offsetY, isPortrait } = this.view;
    const camShiftX = isPortrait ? (r.camX || 0) * scale : 0;

    const sx =
      !this.prefersReducedMotion && this.shake > 0.1
        ? (Math.random() - 0.5) * this.shake * 0.9 * (this.fxConfig?.juice || 1)
        : 0;
    const sy =
      !this.prefersReducedMotion && this.shake > 0.1
        ? (Math.random() - 0.5) * this.shake * 0.7 * (this.fxConfig?.juice || 1)
        : 0;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.translate(offsetX - camShiftX + sx, offsetY + sy);
    ctx.scale(scale, scale);

    this._drawBackground(ctx, this.elapsed);
    this._drawIgloo(ctx, r, this.elapsed);

    const allUnits = [...r.allies, ...r.enemies].sort((a, b) => a.yOffset - b.yOffset);
    for (const u of allUnits) {
      this._drawUnit(ctx, u, r, this.elapsed);
    }

    this._drawProjectiles(ctx, r);

    const vfxDt = r.paused || r.ended ? 0 : dt * r.speed * (this.fxConfig?.tempo || 1);
    if (r.skillVfx && r.skillVfx.length > 0) {
      updateAndDrawSkillVfx(ctx, r.skillVfx, vfxDt);
    }

    // Particles (rings, thrust, beam, snow puffs, crystal shards)
    for (const pt of r.particles) {
      const prog = 1 - Math.max(0, pt.life / pt.maxLife);
      if (pt.kind === "ring") {
        ctx.save();
        ctx.globalAlpha = 1 - prog;
        ctx.strokeStyle = pt.color;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(
          pt.x,
          pt.y,
          pt.r + (pt.maxR - pt.r) * prog,
          (pt.r + (pt.maxR - pt.r) * prog) * 0.42,
          0,
          0,
          Math.PI * 2
        );
        ctx.stroke();
        ctx.restore();
      } else if (pt.kind === "thrust") {
        ctx.save();
        ctx.globalAlpha = 1 - prog;
        const grad = ctx.createLinearGradient(pt.x, pt.y, pt.x + pt.len, pt.y);
        grad.addColorStop(0, "rgba(116, 192, 252, 0)");
        grad.addColorStop(0.55, "rgba(116, 192, 252, 0.85)");
        grad.addColorStop(1, "#ffffff");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 6 * (1 - prog * 0.4);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(pt.x, pt.y);
        ctx.lineTo(pt.x + pt.len * (0.65 + 0.35 * prog), pt.y);
        ctx.stroke();
        ctx.restore();
      } else if (pt.kind === "beam") {
        ctx.save();
        ctx.globalAlpha = (1 - prog) * 0.55;
        ctx.fillStyle = pt.color || "#ae3ec9";
        ctx.fillRect(pt.x - pt.w / 2, -200, pt.w, pt.y + 200);
        ctx.restore();
      } else if (pt.kind === "puff") {
        ctx.save();
        ctx.globalAlpha = (1 - prog) * 0.78;
        ctx.fillStyle = pt.color || "#ffffff";
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r * (1 - prog * 0.35), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (pt.kind === "shard") {
        ctx.save();
        ctx.globalAlpha = 1 - prog;
        ctx.fillStyle = pt.color || "#a5d8ff";
        ctx.translate(pt.x, pt.y);
        ctx.rotate(prog * 3);
        ctx.beginPath();
        ctx.moveTo(0, -pt.r * 1.4);
        ctx.lineTo(pt.r * 0.9, 0);
        ctx.lineTo(0, pt.r * 1.4);
        ctx.lineTo(-pt.r * 0.9, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    // Comical KO flying units
    for (const k of r.koUnits) {
      const sp = this.sprites[k.spriteKey];
      ctx.save();
      ctx.globalAlpha = Math.max(0, k.life / k.maxLife);
      ctx.translate(k.x, k.y);
      ctx.rotate(k.rot);
      if (sp && sp.complete && sp.naturalWidth > 0) {
        const aspect = sp.naturalWidth / sp.naturalHeight;
        const h = k.size * 0.85;
        const w = h * aspect;
        ctx.drawImage(sp, -w / 2, -h / 2, w, h);
      }
      ctx.font = "bold 14px sans-serif";
      ctx.fillStyle = "#1f3347";
      ctx.fillText("@_@", -16, -k.size * 0.45);
      ctx.restore();
    }

    // Active Ice Wall barrier (from 빙벽의 인장 relic)
    if (r.iceWall && r.iceWall.hp > 0) {
      const w = r.iceWall;
      const wh = 82;
      const ww = 28;
      const wy = WORLD.GROUND_Y - wh + 14;
      ctx.save();
      const grad = ctx.createLinearGradient(w.x - ww / 2, wy, w.x + ww / 2, WORLD.GROUND_Y + 14);
      grad.addColorStop(0, "rgba(231, 245, 255, 0.94)");
      grad.addColorStop(0.5, "rgba(116, 192, 252, 0.85)");
      grad.addColorStop(1, "rgba(51, 154, 240, 0.9)");
      ctx.fillStyle = grad;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(w.x - ww / 2, WORLD.GROUND_Y + 14);
      ctx.lineTo(w.x - ww / 2 + 4, wy + 12);
      ctx.lineTo(w.x, wy);
      ctx.lineTo(w.x + ww / 2 - 4, wy + 16);
      ctx.lineTo(w.x + ww / 2, WORLD.GROUND_Y + 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      const hpRatio = Math.max(0, Math.min(1, w.hp / w.maxHp));
      ctx.fillStyle = "rgba(16, 32, 52, 0.7)";
      ctx.fillRect(w.x - 18, wy - 10, 36, 5);
      ctx.fillStyle = "#66d9e8";
      ctx.fillRect(w.x - 18, wy - 10, 36 * hpRatio, 5);
      ctx.restore();
    }

    // Floating numbers
    for (const ft of r.floatTexts) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      const pxSize = Math.round(15 * (ft.fontScale || 1.0));
      ctx.font = ft.important ? "900 16px -apple-system, sans-serif" : `bold ${pxSize}px -apple-system, sans-serif`;
      if (ft.important) {
        const tw = ctx.measureText(ft.text).width;
        ctx.fillStyle = "rgba(15, 28, 46, 0.88)";
        ctx.beginPath();
        ctx.roundRect(ft.x - tw / 2 - 8, ft.y - 16, tw + 16, 22, 8);
        ctx.fill();
        ctx.strokeStyle = "#101828";
        ctx.lineWidth = 4.5;
        ctx.strokeText(ft.text, ft.x - tw / 2, ft.y);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x - tw / 2, ft.y);
      } else {
        ctx.strokeStyle = (ft.fontScale || 1.0) > 1.1 ? "#1f1500" : "#ffffff";
        ctx.lineWidth = (ft.fontScale || 1.0) > 1.1 ? 3.8 : 3;
        ctx.strokeText(ft.text, ft.x - 14, ft.y);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x - 14, ft.y);
      }
      ctx.restore();
    }

    // Top-layer Boss Windup Countdown Ring & Groggy Badge (never obscured by unit clusters)
    for (const boss of r.enemies) {
      if (!boss.isBoss || boss.hp <= 0) continue;
      const bSize = boss.def.size * (boss.sizeScale || 1);
      const bx = boss.x;
      const by = WORLD.GROUND_Y + boss.yOffset - bSize * 0.65;
      if (boss.groggyTimer > 0) {
        const gMult = this._getGroggyDmgMult();
        ctx.save();
        ctx.strokeStyle = "rgba(255, 212, 59, 0.9)";
        ctx.lineWidth = 3;
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        ctx.arc(bx, by, 30, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "#101828";
        ctx.beginPath();
        ctx.roundRect(bx - 36, by - 46, 72, 20, 10);
        ctx.fill();
        ctx.fillStyle = "#ffd43b";
        ctx.font = "900 11px -apple-system, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(`⚡ ${gMult}x DMG`, bx, by - 32);
        ctx.restore();
      } else if (boss.aoeWindup > 0 && boss.aoeWindupMax > 0) {
        const remRatio = Math.max(0, Math.min(1, boss.aoeWindup / boss.aoeWindupMax));
        const ringR = 20 + 38 * remRatio;
        ctx.save();
        ctx.strokeStyle = remRatio < 0.35 ? "rgba(255, 59, 48, 0.96)" : "rgba(255, 146, 43, 0.92)";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(bx, by, ringR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "rgba(180, 22, 22, 0.92)";
        ctx.beginPath();
        ctx.roundRect(bx - 42, by - ringR - 22, 84, 20, 10);
        ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.font = "900 11px -apple-system, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(`⚡ BREAK ${boss.aoeWindup.toFixed(1)}s`, bx, by - ringR - 8);
        ctx.restore();
      }
    }

    this._drawForeground(ctx, r, this.elapsed);

    // Ice-Shatter Boss Break Cut-In Banner
    if (r.breakCutIn && r.breakCutIn.timer > 0) {
      const p = 1 - r.breakCutIn.timer / Math.max(0.1, r.breakCutIn.maxTimer);
      const alpha = p < 0.15 ? p / 0.15 : Math.max(0, 1 - (p - 0.15) / 0.85);
      const popScale = 1 + Math.sin(Math.min(1, p * 4) * Math.PI) * 0.14;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(WORLD.WIDTH * 0.5, WORLD.HEIGHT * 0.32);
      ctx.scale(popScale, popScale);
      ctx.fillStyle = "rgba(12, 28, 52, 0.86)";
      ctx.strokeStyle = "#ffd43b";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-145, -24, 290, 48, 16);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffd43b";
      ctx.font = "900 20px -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`⚡ BREAK! x${r.breakCutIn.mult} DMG`, 0, 7);
      ctx.restore();
    }

    // Ambient snow
    const isBliz = r.blizzardActive > 0;
    const snowRatio = this.fxConfig.classicMode ? 1 : this.fxConfig.snow;
    if (isBliz) {
      ctx.fillStyle = "rgba(180, 226, 255, 0.2)";
      ctx.fillRect(-200, -400, WORLD.WIDTH + 400, WORLD.HEIGHT + 800);
    }
    const activeFlakes = Math.min(
      this.snowflakes.length,
      Math.round(this.snowflakes.length * Math.min(1, snowRatio / 2.2 + (snowRatio > 0 ? 0.35 : 0)))
    );
    ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
    for (let i = 0; i < activeFlakes; i++) {
      const sf = this.snowflakes[i];
      sf.y += sf.vy * (isBliz ? 3.4 : 1) * dt;
      sf.x += (sf.vx + (isBliz ? -120 : Math.sin(this.elapsed + sf.phase) * 14)) * dt;
      if (sf.y > WORLD.HEIGHT) {
        sf.y = -6;
        sf.x = Math.random() * WORLD.WIDTH;
      }
      if (sf.x < -10) sf.x = WORLD.WIDTH + 10;
      if (sf.x > WORLD.WIDTH + 10) sf.x = -10;
      ctx.beginPath();
      ctx.arc(sf.x, sf.y, isBliz ? sf.r * 1.35 : sf.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    // Mini offscreen Igloo HP indicator on left edge during portrait dynamic camera pan
    if (isPortrait && (r.camX || 0) > 55) {
      const hpRatio = Math.max(0, Math.min(1, r.iglooHp / Math.max(1, r.iglooMaxHp)));
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const bx = 8;
      const by = (this.view.cssH || 844) * 0.42;
      ctx.fillStyle = "rgba(18, 34, 56, 0.78)";
      ctx.beginPath();
      ctx.roundRect(bx, by, 76, 30, 15);
      ctx.fill();
      ctx.strokeStyle = hpRatio > 0.4 ? "rgba(116, 192, 252, 0.85)" : "rgba(255, 107, 107, 0.95)";
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = "#fff";
      ctx.font = "800 11px -apple-system, sans-serif";
      ctx.fillText(`🏠 ${Math.round(hpRatio * 100)}%`, bx + 10, by + 19);
      ctx.restore();
    }
  }

  _loop(ts) {
    if (!this.lastTs) this.lastTs = ts;
    const dt = Math.min(0.05, (ts - this.lastTs) / 1000);
    this.lastTs = ts;

    this._updateRun(dt);
    this._renderFrame(dt);

    requestAnimationFrame((next) => this._loop(next));
  }
}

function sctxPathRidge(ctx) {
  ctx.lineTo(260, WORLD.GROUND_Y - 40);
  ctx.lineTo(390, 235);
  ctx.lineTo(540, WORLD.GROUND_Y - 40);
  ctx.lineTo(680, 220);
  ctx.lineTo(830, WORLD.GROUND_Y - 40);
  ctx.lineTo(960, 240);
  ctx.lineTo(WORLD.WIDTH, WORLD.GROUND_Y - 40);
  ctx.closePath();
}

window.addEventListener("DOMContentLoaded", () => {
  window.__iglooApp = new IglooDefenseApp();
});
