// Igloo Defense — Universal 3-Slot Rewarded Ad Adapter (AdMob / Apps-in-Toss / H5 Portal / Non-Release Standalone Sim)

const AD_LOAD_TIMEOUT_MS = 10000;
const AD_PLAY_TIMEOUT_MS = 90000;
const PORTAL_HOST_RE = /(itch\.io|itch\.zone|hwcdn\.net|crazygames\.com|gamemonetize\.co|poki-gdn\.com)$/i;

let _showing = false;

function dispatchSdkEvent(name, detail = {}) {
  try {
    window.dispatchEvent(new CustomEvent("gm-sdk-event", { detail: { name, ...detail } }));
  } catch (_) {}
}

function isPortalEmbed() {
  try {
    const h = window.location?.hostname || "";
    if (PORTAL_HOST_RE.test(h)) return true;
    if (window.self !== window.top && (typeof window.adBreak === "function" || typeof window.sdk?.showBanner === "function")) {
      return true;
    }
  } catch (_) {}
  return false;
}

function isNativeBridge() {
  try {
    return Boolean(
      typeof window.AndroidAds?.showRewarded === "function" ||
        (window.Capacitor &&
          ((window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()) ||
            window.Capacitor.Plugins?.AdMob)) ||
        typeof window.TossAds?.showRewarded === "function" ||
        typeof window.AIT?.ads?.showRewarded === "function" ||
        window.TossAds ||
        window.ReactNativeWebView
    );
  } catch (_) {
    return false;
  }
}

function isReleaseLike() {
  try {
    if (typeof document !== "undefined" && document.documentElement?.classList?.contains("release-mode")) {
      return true;
    }
  } catch (_) {}
  return isPortalEmbed() || isNativeBridge();
}

function detectProvider() {
  if (typeof window === "undefined") return "standalone_sim";
  if (typeof window.AndroidAds?.showRewarded === "function" || window.Capacitor?.Plugins?.AdMob) {
    return "admob_native";
  }
  if (typeof window.TossAds?.showRewarded === "function" || typeof window.AIT?.ads?.showRewarded === "function") {
    return "apps_in_toss";
  }
  if (typeof window.adBreak === "function" || typeof window.sdk?.showBanner === "function") {
    return "h5_portal";
  }
  return "standalone_sim";
}

function showStandaloneModal(slot, lang = "ko") {
  const overlay = document.getElementById("ad-sim-overlay");
  if (!overlay) {
    return Promise.resolve({ granted: false, provider: "standalone_sim", reason: "no_fill" });
  }
  const titleEl = document.getElementById("ad-sim-title");
  const descEl = document.getElementById("ad-sim-desc");
  const fillEl = document.getElementById("ad-sim-fill");
  const cancelBtn = document.getElementById("ad-sim-cancel");

  const isEn = lang === "en";
  const slotLabels = {
    revive: isEn ? "📺 Revive Bonus (55% HP)" : "📺 부활 보상 준비 중 (HP 55%)",
    double_gold: isEn ? "📺 2x Gold Reward" : "📺 클리어 보상 2배 준비 중",
    double_att: isEn ? "📺 2x Attendance Bonus" : "📺 출석 보상 2배 준비 중",
  };
  if (titleEl) titleEl.textContent = slotLabels[slot] || (isEn ? "📺 Rewarded Bonus" : "📺 보상형 광고 재생 중");
  // Set initial localized description synchronously before interval starts to prevent 60ms KO flash in EN mode
  if (descEl) {
    descEl.textContent = isEn ? "Granting reward in 1.5s..." : "1.5초 후 보상이 즉시 지급됩니다...";
  }
  if (cancelBtn) cancelBtn.textContent = isEn ? "Cancel" : "취소";

  return new Promise((resolve) => {
    let settled = false;
    const totalMs = 1500;
    const startAt = Date.now();
    if (fillEl) fillEl.style.width = "0%";
    overlay.classList.remove("hidden");
    overlay.classList.add("open");

    const cleanup = () => {
      clearInterval(timerId);
      overlay.classList.add("hidden");
      overlay.classList.remove("open");
      if (cancelBtn) cancelBtn.removeEventListener("click", onCancel);
    };

    const onCancel = () => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve({ granted: false, provider: "standalone_sim", reason: "cancelled" });
    };
    if (cancelBtn) {
      cancelBtn.addEventListener("click", onCancel);
    }

    const timerId = setInterval(() => {
      if (settled) return;
      const elapsed = Date.now() - startAt;
      const pct = Math.min(100, Math.round((elapsed / totalMs) * 100));
      const remSec = Math.max(0, (totalMs - elapsed) / 1000).toFixed(1);
      if (fillEl) fillEl.style.width = `${pct}%`;
      if (descEl) {
        descEl.textContent = isEn
          ? `Granting reward in ${remSec}s...`
          : `${remSec}초 후 보상이 즉시 지급됩니다...`;
      }
      if (elapsed >= totalMs) {
        settled = true;
        cleanup();
        resolve({ granted: true, provider: "standalone_sim" });
      }
    }, 60);
  });
}

async function runProviderAd(provider, slot, lang) {
  if (provider === "admob_native") {
    if (typeof window.AndroidAds?.showRewarded === "function") {
      const ok = await window.AndroidAds.showRewarded(slot);
      return { granted: ok === true, provider, reason: ok === true ? undefined : "dismissed" };
    }
    const admob = window.Capacitor?.Plugins?.AdMob;
    if (admob?.showRewardVideoAd) {
      const res = await admob.showRewardVideoAd();
      const granted = Boolean(res && (res.rewarded === true || Number(res.amount) > 0));
      return { granted, provider, reason: granted ? undefined : "dismissed" };
    }
    return { granted: false, provider, reason: "no_fill" };
  }

  if (provider === "apps_in_toss") {
    const fn = window.TossAds?.showRewarded || window.AIT?.ads?.showRewarded;
    if (typeof fn === "function") {
      const res = await fn({ placement: slot });
      const granted = Boolean(res === true || res?.rewarded === true || res?.granted === true);
      return { granted, provider, reason: granted ? undefined : "dismissed" };
    }
    return { granted: false, provider, reason: "no_fill" };
  }

  if (provider === "h5_portal") {
    if (typeof window.adBreak === "function") {
      return await new Promise((resolve) => {
        let done = false;
        let adStarted = false;
        let loadTimer = null;
        let playTimer = null;
        const finish = (res) => {
          if (done) return;
          done = true;
          if (loadTimer) clearTimeout(loadTimer);
          if (playTimer) clearTimeout(playTimer);
          resolve(res);
        };
        const markStarted = () => {
          if (adStarted) return;
          adStarted = true;
          if (loadTimer) {
            clearTimeout(loadTimer);
            loadTimer = null;
          }
          playTimer = setTimeout(() => {
            finish({ granted: false, provider, reason: "timeout" });
          }, AD_PLAY_TIMEOUT_MS);
        };

        loadTimer = setTimeout(() => {
          if (!adStarted) finish({ granted: false, provider, reason: "no_fill" });
        }, AD_LOAD_TIMEOUT_MS);

        try {
          window.adBreak({
            type: "reward",
            name: slot,
            beforeAd: () => {
              markStarted();
            },
            beforeReward: (showAdFn) => {
              markStarted();
              try {
                showAdFn();
              } catch (_) {
                finish({ granted: false, provider, reason: "sdk_error" });
              }
            },
            adDismissed: () => {
              finish({ granted: false, provider, reason: "dismissed" });
            },
            adViewed: () => {
              finish({ granted: true, provider });
            },
            adBreakDone: (info) => {
              const viewed = info?.breakStatus === "viewed";
              finish({
                granted: viewed,
                provider,
                reason: viewed ? undefined : info?.breakStatus || "no_fill",
              });
            },
          });
        } catch (_) {
          finish({ granted: false, provider, reason: "sdk_error" });
        }
      });
    }
    if (typeof window.sdk?.showBanner === "function") {
      try {
        const res = await window.sdk.showBanner("rewarded");
        const ok = res === undefined ? true : Boolean(res === true || res?.rewarded === true || res?.granted === true);
        return { granted: ok, provider, reason: ok ? undefined : "dismissed" };
      } catch (_) {
        return { granted: false, provider, reason: "sdk_error" };
      }
    }
    return { granted: false, provider, reason: "no_fill" };
  }

  // Strictly block simulated rewards in release / store / portal builds
  if (isReleaseLike()) {
    return { granted: false, provider, reason: "no_fill" };
  }

  return showStandaloneModal(slot, lang);
}

export const IglooAds = {
  isShowing: () => _showing,
  detectProvider,
  isPortalEmbed,
  isReleaseLike,

  async showRewarded(slot, { lang = "ko", onPause = null, onResume = null } = {}) {
    if (_showing) {
      return { granted: false, provider: detectProvider(), reason: "busy" };
    }
    _showing = true;
    const provider = detectProvider();

    dispatchSdkEvent("SDK_GAME_PAUSE", { slot, provider });
    try {
      window.IglooPulse?.track?.("ad_attempt", { slot });
    } catch (_) {}
    try {
      if (typeof onPause === "function") onPause();
    } catch (_) {}

    let timerId = null;
    try {
      const hardCapMs = provider === "standalone_sim" ? AD_LOAD_TIMEOUT_MS : AD_PLAY_TIMEOUT_MS + AD_LOAD_TIMEOUT_MS;
      const timeoutPromise = new Promise((resolve) => {
        timerId = setTimeout(() => {
          resolve({ granted: false, provider, reason: "timeout" });
        }, hardCapMs);
      });
      const result = await Promise.race([
        runProviderAd(provider, slot, lang).catch(() => ({ granted: false, provider, reason: "sdk_error" })),
        timeoutPromise,
      ]);
      if (result?.granted) {
        dispatchSdkEvent("SDK_REWARDED_WATCH_COMPLETE", { slot, provider: result.provider || provider });
        try {
          window.IglooPulse?.track?.("ad_complete", { slot });
        } catch (_) {}
      }
      return result || { granted: false, provider, reason: "unknown" };
    } catch (_) {
      return { granted: false, provider, reason: "sdk_error" };
    } finally {
      if (timerId) clearTimeout(timerId);
      _showing = false;
      try {
        if (typeof onResume === "function") onResume();
      } catch (_) {}
    }
  },
};

if (typeof window !== "undefined") {
  window.IglooAds = IglooAds;
}
