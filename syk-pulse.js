(function () {
  "use strict";
  try {
    var scriptEl = document.currentScript;
    var host = (window.location && window.location.hostname) || "";
    var proto = (window.location && window.location.protocol) || "";
    var search = (window.location && window.location.search) || "";
    var params = new URLSearchParams(search);
    var gameId = (scriptEl && scriptEl.dataset && scriptEl.dataset.gameId) || "igloo";

    var TUNNEL_DISCOVERY_URL = "https://tty-syk-354a6-default-rtdb.firebaseio.com/novel_studio/node.json";
    var TUNNEL_CACHE_KEY = "syk_oracle_tunnel_v1";
    var TUNNEL_TTL_MS = 6 * 3600 * 1000;
    var FAIL_COOLDOWN_MS = 10 * 60 * 1000;
    var UID_KEY = "syk_pulse_uid_v1";
    var ATTR_KEY = "syk_pulse_attr_v1";
    var DAY_KEY = "syk_pulse_last_day_v1";
    var FUNNEL_KEY = "igloo_funnel_v1";
    var OPTOUT_KEY = "igloo_analytics_optout_v1";
    var MAX_FUNNEL_LOG = 200;

    var VALID_SERVER_EVENTS = {
      visit: true,
      interact: true,
      stay_60s: true,
      stay_180s: true,
      ad_attempt: true,
      ad_complete: true,
    };

    var ua = (navigator && navigator.userAgent) || "";
    var isBot =
      Boolean(navigator && navigator.webdriver) ||
      /HeadlessChrome|Playwright|Puppeteer|bot|crawler|spider/i.test(ua);
    var isPrivateHost =
      !host ||
      host === "localhost" ||
      host === "0.0.0.0" ||
      host === "::1" ||
      /^127\./.test(host) ||
      /^192\.168\./.test(host) ||
      /^10\./.test(host) ||
      /\.local$/i.test(host);
    var isLocalQa =
      proto === "file:" ||
      isPrivateHost ||
      params.get("qa") === "1" ||
      params.get("notrack") === "1";

    var sid = Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
    var bootTs = Date.now();
    var nodeFailUntil = 0;
    var sessionSent = Object.create(null);

    window.__sykPulseLog = window.__sykPulseLog || [];
    window.__sykFunnelLog = window.__sykFunnelLog || [];

    function kstDateStr() {
      var d = new Date(Date.now() + 9 * 3600 * 1000);
      return d.toISOString().slice(0, 10);
    }

    function getUid() {
      try {
        var cur = localStorage.getItem(UID_KEY);
        if (cur && cur.length >= 8) return cur;
        var next = Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
        localStorage.setItem(UID_KEY, next);
        return next;
      } catch (_) {
        return "anon_" + Math.random().toString(36).slice(2, 10);
      }
    }

    function detectPlatform() {
      if (/apps-in-toss|tossmini|toss\.im/i.test(host) || /TossApp/i.test(ua)) return "apps_in_toss";
      if (window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()) return "android_play";
      if (/itch\.io|itch\.zone|hwcdn\.net/i.test(host)) return "itch";
      if (/gamejolt/i.test(host)) return "gamejolt";
      if (/crazygames|1001juegos/i.test(host)) return "crazygames";
      if (/gamemonetize/i.test(host)) return "gamemonetize";
      return "web";
    }

    function classifyReferrer(ref) {
      var r = (ref || "").toLowerCase();
      if (!r) return "";
      if (r.indexOf("threads.com") >= 0 || r.indexOf("threads.net") >= 0) return "threads_kr";
      if (r.indexOf("t.co/") >= 0 || r.indexOf("x.com") >= 0 || r.indexOf("twitter.com") >= 0) return "x";
      if (r.indexOf("youtube.com") >= 0 || r.indexOf("youtu.be") >= 0) return "yt_shorts";
      if (r.indexOf("ruliweb.com") >= 0) return "ruliweb";
      if (r.indexOf("inditor.co.kr") >= 0) return "inditor";
      if (r.indexOf("disquiet.io") >= 0) return "disquiet";
      if (r.indexOf("reddit.com") >= 0) return "reddit";
      if (r.indexOf("cafe.naver.com") >= 0 || r.indexOf("naver.com") >= 0) return "naver_cafe";
      if (r.indexOf("itch.io") >= 0) return "itch";
      if (r.indexOf("gamejolt.com") >= 0) return "gamejolt";
      if (r.indexOf("dcinside.com") >= 0) return "dcinside";
      return "referral";
    }

    function resolveAttribution() {
      var qSrc = (params.get("src") || params.get("utm_source") || "").trim().toLowerCase().slice(0, 32);
      var qCid = (params.get("cid") || params.get("utm_campaign") || "").trim().slice(0, 48);
      var platform = detectPlatform();
      var refSrc = classifyReferrer(document.referrer || "");
      var now = Date.now();
      var stored = null;
      try {
        stored = JSON.parse(localStorage.getItem(ATTR_KEY) || "null");
      } catch (_) {}

      var src = qSrc || refSrc || (platform !== "web" ? platform : "");
      var cid = qCid;
      if (!src && stored && stored.ts && now - stored.ts < 7 * 86400 * 1000) {
        src = stored.src || "direct";
        cid = cid || stored.cid || "";
      }
      if (!src) src = "direct";

      if (qSrc || qCid || !stored) {
        try {
          localStorage.setItem(ATTR_KEY, JSON.stringify({ src: src, cid: cid, ts: now }));
        } catch (_) {}
      }
      return { src: src, cid: cid, platform: platform };
    }

    var tunnelPromise = null;
    function readCachedTunnel() {
      try {
        var raw = localStorage.getItem(TUNNEL_CACHE_KEY);
        if (!raw) return "";
        var parsed = JSON.parse(raw);
        if (parsed && parsed.url && Date.now() - Number(parsed.ts || 0) < TUNNEL_TTL_MS) {
          return String(parsed.url).replace(/\/+$/, "");
        }
      } catch (_) {}
      return "";
    }

    function resolveTunnel(forceRefresh) {
      if (Date.now() < nodeFailUntil) return Promise.resolve("");
      if (!forceRefresh) {
        var cached = readCachedTunnel();
        if (cached) return Promise.resolve(cached);
      }
      if (!tunnelPromise || forceRefresh) {
        var ac = typeof AbortController === "function" ? new AbortController() : null;
        var tid = ac ? setTimeout(function () { try { ac.abort(); } catch (_) {} }, 3000) : null;
        tunnelPromise = fetch(TUNNEL_DISCOVERY_URL, {
          cache: "no-store",
          signal: ac ? ac.signal : undefined,
        })
          .then(function (res) {
            if (!res.ok) throw new Error("tunnel_discovery");
            return res.json();
          })
          .then(function (data) {
            var base = data && typeof data.url === "string" ? data.url.replace(/\/+$/, "") : "";
            if (base) {
              try {
                localStorage.setItem(TUNNEL_CACHE_KEY, JSON.stringify({ url: base, ts: Date.now() }));
              } catch (_) {}
            } else {
              nodeFailUntil = Date.now() + FAIL_COOLDOWN_MS;
            }
            return base;
          })
          .catch(function () {
            nodeFailUntil = Date.now() + FAIL_COOLDOWN_MS;
            return "";
          })
          .finally(function () {
            if (tid) clearTimeout(tid);
            tunnelPromise = null;
          });
      }
      return tunnelPromise;
    }

    var uid = getUid();
    var day = kstDateStr();
    var attr = resolveAttribution();
    var returning = false;
    try {
      var prevDay = localStorage.getItem(DAY_KEY);
      if (prevDay && prevDay !== day) returning = true;
      localStorage.setItem(DAY_KEY, day);
    } catch (_) {}

    function pushLocalFunnel(evName, meta) {
      try {
        var entry = {
          ts: Date.now(),
          sid: sid,
          ev: String(evName || ""),
          stage: meta && meta.stage != null ? Number(meta.stage) : null,
          mode: meta && meta.mode ? String(meta.mode) : null,
          slot: meta && meta.slot ? String(meta.slot) : null,
          lang: (document.documentElement && document.documentElement.lang) || (navigator.language || "ko").slice(0, 5),
          dt: Math.round((Date.now() - bootTs) / 100) / 10,
        };
        window.__sykFunnelLog.push(entry);
        if (window.__sykFunnelLog.length > MAX_FUNNEL_LOG) {
          window.__sykFunnelLog.splice(0, window.__sykFunnelLog.length - MAX_FUNNEL_LOG);
        }
        var cur = [];
        try {
          var raw = localStorage.getItem(FUNNEL_KEY);
          if (raw) {
            var parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) cur = parsed;
          }
        } catch (_) {}
        cur.push(entry);
        if (cur.length > MAX_FUNNEL_LOG) cur = cur.slice(cur.length - MAX_FUNNEL_LOG);
        localStorage.setItem(FUNNEL_KEY, JSON.stringify(cur));
      } catch (_) {}
    }

    function postToOracle(baseUrl, bodyJson, preferBeacon) {
      var url = baseUrl + "/public-pulse";
      if (preferBeacon && navigator && typeof navigator.sendBeacon === "function") {
        try {
          var ok = navigator.sendBeacon(url, new Blob([bodyJson], { type: "application/json" }));
          if (ok) return Promise.resolve({ ok: true });
        } catch (_) {}
      }
      return fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: bodyJson,
        keepalive: true,
      });
    }

    function sendServerEvent(evName, preferBeacon) {
      if (!VALID_SERVER_EVENTS[evName]) return;
      var onceEvents = { visit: true, interact: true, stay_60s: true, stay_180s: true };
      if (onceEvents[evName]) {
        if (sessionSent[evName]) return;
        sessionSent[evName] = true;
      }
      try {
        var payload = {
          ev: evName,
          game: gameId,
          src: attr.src,
          cid: attr.cid || "",
          platform: attr.platform,
          returning: returning,
          is_bot: isBot,
          uid: uid,
          lang: ((document.documentElement && document.documentElement.lang) || navigator.language || "").slice(0, 8),
        };
        window.__sykPulseLog.push(payload);
        if (window.__sykPulseLog.length > MAX_FUNNEL_LOG) {
          window.__sykPulseLog.splice(0, window.__sykPulseLog.length - MAX_FUNNEL_LOG);
        }

        // Strict zero-external-traffic guard for local QA, bots, private LAN, opt-out, and store/Toss native builds
        var isOptOut = false;
        try {
          isOptOut = localStorage.getItem(OPTOUT_KEY) === "1";
        } catch (_) {}
        if (
          isLocalQa ||
          isBot ||
          isOptOut ||
          attr.platform === "android_play" ||
          attr.platform === "apps_in_toss"
        ) {
          return;
        }

        var bodyJson = JSON.stringify(payload);
        resolveTunnel(false).then(function (base) {
          if (!base) return;
          postToOracle(base, bodyJson, preferBeacon)
            .then(function (res) {
              if (!res || !res.ok) {
                resolveTunnel(true).then(function (fresh) {
                  if (fresh && fresh !== base) postToOracle(fresh, bodyJson, preferBeacon).catch(function () {});
                });
              }
            })
            .catch(function () {
              resolveTunnel(true).then(function (fresh) {
                if (fresh && fresh !== base) postToOracle(fresh, bodyJson, preferBeacon).catch(function () {});
              });
            });
        });
      } catch (_) {}
    }

    function readOptOut() {
      try {
        return localStorage.getItem(OPTOUT_KEY) === "1";
      } catch (_) {
        return false;
      }
    }

    window.IglooPulse = {
      track: function (evName, meta) {
        if (readOptOut()) return;
        pushLocalFunnel(evName, meta);
        if (VALID_SERVER_EVENTS[evName]) {
          sendServerEvent(evName, evName === "ad_complete");
        }
      },
      getLog: function () {
        return window.__sykFunnelLog.slice();
      },
      getServerLog: function () {
        return window.__sykPulseLog.slice();
      },
      isLocalGuardActive: function () {
        return isLocalQa || isBot;
      },
      isOptOut: function () {
        return readOptOut();
      },
      setOptOut: function (val) {
        try {
          if (val) localStorage.setItem(OPTOUT_KEY, "1");
          else localStorage.removeItem(OPTOUT_KEY);
        } catch (_) {}
        return readOptOut();
      },
    };

    window.IglooPulse.track("visit");

    var interacted = false;
    function onInteract() {
      if (interacted) return;
      interacted = true;
      window.IglooPulse.track("interact");
    }
    window.addEventListener("pointerdown", onInteract, { once: true, passive: true });
    window.addEventListener("keydown", onInteract, { once: true, passive: true });

    var activeSec = 0;
    var sent60 = false;
    var sent180 = false;
    var timer = setInterval(function () {
      if (document.visibilityState === "hidden") return;
      activeSec += 5;
      if (!sent60 && activeSec >= 60) {
        sent60 = true;
        window.IglooPulse.track("stay_60s");
      }
      if (!sent180 && activeSec >= 180) {
        sent180 = true;
        window.IglooPulse.track("stay_180s");
        clearInterval(timer);
      }
    }, 5000);
  } catch (_) {}
})();
