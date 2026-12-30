/* =========================================================================
   MAIN.JS - core interactions (no build step, no ES modules: this file is
   loaded with a plain <script defer> tag so the site works by just opening
   index.html, with no local server required)
   ========================================================================= */

/* ---- Global Feature Flags ---------------------------------------------- */
window.SITE_CONFIG = Object.assign({
  SHOW_UPCOMING_EVENTS: false
}, window.SITE_CONFIG || {});

/* ---- Utility: escapeHtml ------------------------------------------------ */
function escapeHtml(value) {
    return (value == null ? '' : String(value)).replace(/[&<>"']/g, function (character) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character];
    });
  }
window.escapeHtml = escapeHtml;

/* ---- Utility: safeUrl --------------------------------------------------- */
function safeUrl(value, allowRelative) {
  var raw = String(value == null ? '' : value).trim();
  if (!raw || /[\u0000-\u001f\u007f]/.test(raw)) return '';
  if (/^(?:javascript|data|vbscript):/i.test(raw)) return '';
  if (/^(?:https?|mailto|tel):/i.test(raw)) {
    try {
      var parsed = new URL(raw, 'http://localhost');
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:' || parsed.protocol === 'mailto:' || parsed.protocol === 'tel:') {
        return raw;
      }
    } catch (e) {
      return '';
    }
    return '';
  }
  if (allowRelative) {
    if (/^(?:\/\/|[a-z][a-z0-9+.-]*:)/i.test(raw)) return '';
    return raw;
  }
  return '';
}
window.safeUrl = safeUrl;

/* ---- Loading screen removed ---- */

/* ---- Header: sticky background + mobile menu --------------------------- */
(function headerNav() {
  const header = document.getElementById("site-header");
  const menuToggle = document.getElementById("menu-toggle");
  const mobileMenu = document.getElementById("mobile-menu");
  if (document.getElementById("hero")) {
    document.body.classList.add("home-page");
  }
  if (!header) return;

  const SCROLL_THRESHOLD = 60;

  let headerTicking = false;
  function onScroll() {
    if (!headerTicking) {
      requestAnimationFrame(() => {
        header.classList.toggle("is-scrolled", window.scrollY > SCROLL_THRESHOLD);
        headerTicking = false;
      });
      headerTicking = true;
    }
  }
  header.classList.toggle("is-scrolled", window.scrollY > SCROLL_THRESHOLD);
  window.addEventListener("scroll", onScroll, { passive: true });

  if (menuToggle && mobileMenu) {
    const desktopMq = window.matchMedia("(min-width: 1024px)");

    const getMenuFocusables = () => [
      menuToggle,
      ...Array.from(mobileMenu.querySelectorAll("a[href], button:not([disabled])"))
    ];

    const setMenuOpen = (open, restoreFocus) => {
      mobileMenu.classList.toggle("is-open", open);
      mobileMenu.setAttribute("aria-hidden", String(!open));
      menuToggle.setAttribute("aria-expanded", String(open));
      document.body.classList.toggle("menu-open", open);
      menuToggle.querySelector(".fa-bars")?.classList.toggle("hidden", open);
      menuToggle.querySelector(".fa-xmark")?.classList.toggle("hidden", !open);
      if (!open && restoreFocus) {
        menuToggle.focus();
      }
    };

    mobileMenu.setAttribute("aria-hidden", "true");

    menuToggle.addEventListener("click", () => {
      const willOpen = !mobileMenu.classList.contains("is-open");
      setMenuOpen(willOpen, false);
    });

    // close mobile menu after tapping a link
    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false, false));
    });

    // close when tapping outside header/drawer
    document.addEventListener("click", (e) => {
      if (!mobileMenu.classList.contains("is-open")) return;
      if (!header.contains(e.target)) {
        setMenuOpen(false, false);
      }
    });

    // Escape closes menu & returns focus; Tab wraps focus within open menu + toggle
    document.addEventListener("keydown", (e) => {
      if (!mobileMenu.classList.contains("is-open")) return;
      if (e.key === "Escape") {
        e.preventDefault();
        setMenuOpen(false, true);
        return;
      }
      if (e.key === "Tab") {
        const focusables = getMenuFocusables();
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first || !focusables.includes(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last || !focusables.includes(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    const onDesktopChange = (mq) => {
      if (mq.matches && mobileMenu.classList.contains("is-open")) {
        setMenuOpen(false, false);
      }
    };
    if (typeof desktopMq.addEventListener === "function") {
      desktopMq.addEventListener("change", onDesktopChange);
    } else if (typeof desktopMq.addListener === "function") {
      desktopMq.addListener(onDesktopChange);
    }
  }
})();

/* ---- Smooth scroll with fixed-header offset ----------------------------- */
(function smoothScroll() {
  const HEADER_OFFSET = 84;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const id = link.getAttribute("href");
      if (!id || id === "#") return;
      const target = document.querySelector(id);
      if (!target) return;

      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET;
      window.scrollTo({ top, behavior: prefersReducedMotion.matches ? "auto" : "smooth" });
    });
  });
})();

/* ---- Unified reveal fallback for pages with or without AOS -------------- */
(function scrollReveals() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("active");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.1, rootMargin: "0px 0px -50px 0px" });

  document.querySelectorAll("section, .surface-card, h1, h2, .glass-panel").forEach((el) => {
    // AOS owns tagged targets and their parent/child regions; don't double-animate them.
    if (el.matches("[data-aos]") || el.closest("[data-aos]") || el.querySelector("[data-aos]")) return;
    if (el.matches("section") && el.querySelector(".surface-card, .glass-panel")) return;
    if (el.matches("h1, h2") && el.closest("section")) return;
    el.classList.add("reveal");
    observer.observe(el);
  });
})();

/* ---- Scroll progress bar ------------------------------------------------- */
(function scrollProgress() {
  const bar = document.getElementById("scroll-progress");
  if (!bar) return;
  if (window.CSS && CSS.supports("animation-timeline: scroll()")) return;

  let progTicking = false;
  function update() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? scrollTop / docHeight : 0;
    bar.style.transform = `scaleX(${progress})`;
    progTicking = false;
  }
  function onProgressScroll() {
    if (!progTicking) {
      requestAnimationFrame(update);
      progTicking = true;
    }
  }
  update();
  window.addEventListener("scroll", onProgressScroll, { passive: true });
  window.addEventListener("resize", onProgressScroll, { passive: true });
})();

/* ---- Back to top button --------------------------------------------------- */
(function backToTop() {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const scrollTopFn = () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion.matches ? "auto" : "smooth" });
  };
  document.querySelectorAll(".footer-back-to-top").forEach((el) => {
    el.addEventListener("click", scrollTopFn);
  });

  const btn = document.getElementById("back-to-top");
  if (!btn) return;
  const hero = document.getElementById("hero");

  function pastThreshold() {
    const threshold = hero ? hero.offsetHeight : 500;
    return window.scrollY > threshold;
  }

  let bttTicking = false;
  function toggle() {
    if (!bttTicking) {
      requestAnimationFrame(() => {
        btn.classList.toggle("is-visible", pastThreshold());
        bttTicking = false;
      });
      bttTicking = true;
    }
  }
  btn.classList.toggle("is-visible", pastThreshold());
  window.addEventListener("scroll", toggle, { passive: true });
  window.addEventListener("resize", toggle, { passive: true });
  btn.addEventListener("click", scrollTopFn);
})();

/* ---- Footer year ----------------------------------------------------------- */
(function footerYear() {
  const el = document.getElementById("current-year");
  if (el) el.textContent = String(new Date().getFullYear());
})();

/* ---- Universal Toast System ---- */
(function toastSystem() {
  var container = document.createElement('div');
  container.id = 'toast-container';
  container.setAttribute('aria-live', 'polite');
  container.setAttribute('role', 'status');
  document.body.appendChild(container);

  window.showToast = function(message, type, duration) {
    var icons = {success:'fa-circle-check', error:'fa-circle-xmark', info:'fa-circle-info', warning:'fa-triangle-exclamation'};
    type = Object.prototype.hasOwnProperty.call(icons, type) ? type : 'info';
    duration = duration || 4000;
    var toast = document.createElement('div');
    toast.className = 'toast toast--' + type;
    toast.setAttribute('role', 'alert');
    toast.innerHTML = [
      '<i class="fa-solid ' + icons[type] + '" aria-hidden="true"></i>',
      '<span>' + escapeHtml(message) + '</span>',
      '<button class="toast-close" aria-label="Dismiss">&times;</button>'
    ].join('');
    container.appendChild(toast);
    requestAnimationFrame(function() { requestAnimationFrame(function() { toast.classList.add('is-visible'); }); });
    var closeBtn = toast.querySelector('.toast-close');
    function dismiss() {
      toast.classList.remove('is-visible');
      setTimeout(function() { if(toast.parentNode) toast.parentNode.removeChild(toast); }, 400);
    }
    closeBtn.addEventListener('click', dismiss);
    setTimeout(dismiss, duration);
  };
})();

/* ---- AOS & Animation Safety Net ----------------------------------------- */
(function initAosSafetyNet() {
  function revealVisibleAos() {
    var viewportH = window.innerHeight || document.documentElement.clientHeight || 800;
    document.querySelectorAll("[data-aos]").forEach(function (el) {
      if (el.classList.contains("aos-animate")) return;
      var rect = el.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return;
      if (rect.top < viewportH * 1.05 && rect.bottom > 0) {
        el.classList.add("aos-animate");
      }
    });
  }

  function ensureAosFallback() {
    if (typeof AOS === "undefined") {
      document.querySelectorAll("[data-aos]").forEach(function (el) {
        el.removeAttribute("data-aos");
        el.style.opacity = "1";
        el.style.transform = "none";
      });
      return;
    }
    try { AOS.refresh(); } catch (e) {}
    revealVisibleAos();
  }

  window.addEventListener("DOMContentLoaded", function () {
    window.setTimeout(function () {
      if (typeof AOS === "undefined") {
        ensureAosFallback();
      } else {
        revealVisibleAos();
      }
    }, 350);
  });

  window.addEventListener("load", ensureAosFallback);
})();

/* ---- Instant, visibility-aware hero video ------------------------------- */
(function heroVideoAutoplay() {
  var video = document.querySelector(".hero-bg-video");
  if (!video) return;

  var mobileSource = video.querySelector("source[data-src-mobile]");
  var desktopSource = video.querySelector("source[data-src-desktop], source[data-src]");
  var source = mobileSource || desktopSource;
  var motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  var mobileViewport = window.matchMedia("(max-width: 767px)");
  var startAt = parseFloat(video.getAttribute("data-start-time")) || 0;
  var revealAt = Math.max(0, startAt - 0.35);
  var assignedSrc = (video.dataset.heroSrc || "").replace(/#.*$/, "");
  if (!assignedSrc && video.currentSrc) {
    assignedSrc = video.currentSrc.split("/").slice(-3).join("/").replace(/#.*$/, "");
  }
  var heroEl = video.closest("#hero") || video;
  var heroRect = heroEl.getBoundingClientRect();
  var heroVisible = heroRect.bottom > 0 && heroRect.top < window.innerHeight;

  // Enforce silent playback even if an attribute is altered externally.
  video.muted = true;
  video.defaultMuted = true;
  video.volume = 0;

  function isConstrainedNetwork() {
    var conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (!conn) return false;
    if (conn.saveData) return true;
    if (conn.effectiveType && /^(?:slow-2g|2g)$/i.test(conn.effectiveType)) return true;
    return false;
  }

  function shouldSkipMotion() {
    return motionPreference.matches || isConstrainedNetwork();
  }

  function getPreferredSrc() {
    if (mobileViewport.matches && mobileSource && mobileSource.dataset.srcMobile) {
      return mobileSource.dataset.srcMobile;
    }
    if (desktopSource) return desktopSource.dataset.srcDesktop || desktopSource.dataset.src || "";
    return source ? (source.dataset.src || "") : "";
  }

  function seekToStartOnce() {
    video.addEventListener("loadedmetadata", function () {
      if (startAt > 0 && Math.abs(video.currentTime - startAt) > 0.25) {
        try { video.currentTime = startAt; } catch (_) {}
      }
      if (heroVisible && !shouldSkipMotion() && document.visibilityState === "visible") {
        video.play().catch(function () {});
      }
    }, { once: true });
  }

  if (!video.dataset.heroBound) {
    video.dataset.heroBound = "1";
    video.addEventListener("seeked", function () {
      if (video.currentTime >= revealAt) video.classList.add("is-ready");
      if (video.paused && heroVisible && !shouldSkipMotion() && document.visibilityState === "visible") {
        video.play().catch(function () {});
      }
    });
    video.addEventListener("timeupdate", function () {
      if (video.currentTime >= revealAt) video.classList.add("is-ready");
    });
    video.addEventListener("ended", function () {
      try { video.currentTime = startAt; } catch (_) {}
      if (heroVisible && !shouldSkipMotion() && document.visibilityState === "visible") {
        video.play().catch(function () {});
      }
    });
  }

  function reconcilePlayback() {
    if (!heroVisible || shouldSkipMotion() || document.visibilityState !== "visible") {
      video.pause();
      if (shouldSkipMotion()) video.classList.remove("is-ready");
      return;
    }

    var targetSrc = getPreferredSrc();
    if (targetSrc && targetSrc !== assignedSrc) {
      video.classList.remove("is-ready");
      if (mobileSource && desktopSource && mobileSource !== desktopSource) {
        video.setAttribute("src", startAt > 0 ? targetSrc + "#t=" + startAt : targetSrc);
      } else if (source) {
        source.setAttribute("src", startAt > 0 ? targetSrc + "#t=" + startAt : targetSrc);
      }
      assignedSrc = targetSrc;
      video.dataset.heroSrc = targetSrc;
      seekToStartOnce();
      video.load();
    }

    if (assignedSrc && video.paused) video.play().catch(function () {});
  }

  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(function (entries) {
      heroVisible = entries.some(function (entry) { return entry.isIntersecting; });
      reconcilePlayback();
    }, { threshold: 0.05 });
    observer.observe(heroEl);
  } else {
    heroVisible = true;
  }

  document.addEventListener("visibilitychange", reconcilePlayback);
  window.addEventListener("pagehide", function () { video.pause(); });

  if (motionPreference.addEventListener) motionPreference.addEventListener("change", reconcilePlayback);
  if (mobileViewport.addEventListener) mobileViewport.addEventListener("change", reconcilePlayback);
  if (navigator.connection && navigator.connection.addEventListener) {
    navigator.connection.addEventListener("change", reconcilePlayback);
  }

  reconcilePlayback();
})();

/* ---- Keyboard navigation for ARIA tablists -------------------------------- */
window.initTablistKeyboard = function initTablistKeyboard(selector) {
  var list = typeof selector === "string" ? document.querySelector(selector) : selector;
  if (!list || list.dataset.tablistBound) return;
  list.dataset.tablistBound = "1";

  list.addEventListener("keydown", function (e) {
    var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]')).filter(function (t) {
      return !t.hidden && t.offsetParent !== null;
    });
    if (tabs.length < 2) return;
    var currentIndex = tabs.indexOf(document.activeElement);
    if (currentIndex === -1) return;

    var nextIndex = -1;
    if (e.key === "ArrowRight") nextIndex = (currentIndex + 1) % tabs.length;
    else if (e.key === "ArrowLeft") nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") nextIndex = 0;
    else if (e.key === "End") nextIndex = tabs.length - 1;
    else return;

    e.preventDefault();
    tabs[nextIndex].focus();
    tabs[nextIndex].click();
  });
};

/* ---- Shared focus trap for modal dialogs and lightboxes ------------------ */
window.FocusTrap = (function () {
  var FOCUSABLE_SELECTOR = [
    "a[href]",
    "button:not([disabled])",
    'input:not([disabled]):not([type="hidden"])',
    "select:not([disabled])",
    "textarea:not([disabled])",
    "video[controls]",
    '[tabindex]:not([tabindex="-1"])'
  ].join(", ");

  function getFocusable(container) {
    if (!container) return [];
    return Array.prototype.slice.call(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(function (el) {
      if (el.disabled || el.getAttribute("tabindex") === "-1") return false;
      if (el.tabIndex < 0 && el.tagName !== "VIDEO") return false;
      if (el.closest('[hidden], [aria-hidden="true"]')) return false;
      var style = window.getComputedStyle(el);
      return style.visibility !== "hidden" && el.getClientRects().length > 0;
    });
  }

  function create(container, options) {
    var opts = options || {};
    var active = false;
    var returnFocus = null;

    function onKeydown(e) {
      if (!active) return;
      if (e.key === "Escape" && typeof opts.onEscape === "function") {
        e.preventDefault();
        opts.onEscape();
        return;
      }
      if (e.key !== "Tab") return;

      var items = getFocusable(container);
      if (!items.length) {
        e.preventDefault();
        return;
      }
      var first = items[0];
      var last = items[items.length - 1];
      var current = document.activeElement;

      if (e.shiftKey) {
        if (current === first || !container.contains(current)) {
          e.preventDefault();
          last.focus();
        }
      } else if (current === last || !container.contains(current)) {
        e.preventDefault();
        first.focus();
      }
    }

    function activate(initialEl, explicitReturnFocus) {
      if (!active) {
        var opener = explicitReturnFocus || document.activeElement;
        returnFocus = (opener && typeof opener.focus === "function") ? opener : null;
        active = true;
        document.addEventListener("keydown", onKeydown, true);
      }

      var target = initialEl || (typeof opts.getInitialFocus === "function" ? opts.getInitialFocus() : null);
      if (target && typeof target.focus === "function") {
        void container.offsetHeight;
        try { target.focus(); } catch (_) {}
      }
      if (!target || document.activeElement !== target) {
        var items = getFocusable(container);
        var fallback = target || items[0] || container;
        if (fallback && typeof fallback.focus === "function") {
          window.requestAnimationFrame(function () {
            if (!active) return;
            try { fallback.focus(); } catch (_) {}
          });
        }
      }
    }

    function deactivate(skipRestore) {
      if (!active) return;
      active = false;
      document.removeEventListener("keydown", onKeydown, true);
      if (!skipRestore && returnFocus && document.body.contains(returnFocus) && typeof returnFocus.focus === "function") {
        try { returnFocus.focus(); } catch (_) {}
      }
      returnFocus = null;
    }

    return {
      activate: activate,
      deactivate: deactivate,
      isActive: function () { return active; }
    };
  }

  return { create: create, getFocusable: getFocusable };
})();

/* ---- Shared UI State Helper (loading, empty, error+retry, offline) ------- */
window.UiStates = (function () {
  function isOffline() {
    return typeof navigator !== "undefined" && navigator.onLine === false;
  }

  function createIcon(classes, extraStyle) {
    var icon = document.createElement("i");
    icon.className = classes;
    icon.setAttribute("aria-hidden", "true");
    if (extraStyle) icon.setAttribute("style", extraStyle);
    return icon;
  }

  function buildPanel(role, live, className) {
    var box = document.createElement("div");
    box.className = className || "col-span-full text-center py-12 px-4 rounded";
    box.style.gridColumn = "1 / -1";
    box.style.background = "var(--surface-muted)";
    box.style.border = "1px solid var(--border)";
    box.style.color = "var(--ink-secondary)";
    if (role) box.setAttribute("role", role);
    if (live) box.setAttribute("aria-live", live);
    return box;
  }

  function showLoading(container, opts) {
    if (!container) return null;
    var cfg = opts || {};
    var box = buildPanel("status", "polite", cfg.className || "col-span-full text-center py-12 px-4");
    box.style.background = "transparent";
    box.style.border = "none";
    box.appendChild(createIcon("fa-solid fa-circle-notch fa-spin text-3xl mb-3", "color:var(--accent)"));
    var text = document.createElement("p");
    text.className = "text-sm font-medium";
    text.style.color = "var(--ink-secondary)";
    text.textContent = cfg.message || "Loading...";
    box.appendChild(text);
    container.replaceChildren(box);
    return box;
  }

  function showEmpty(container, opts) {
    if (!container) return null;
    var cfg = opts || {};
    var box = buildPanel("status", "polite", cfg.className || "col-span-full text-center py-12 px-6 rounded");
    box.appendChild(createIcon("fa-solid " + (cfg.icon || "fa-inbox") + " text-3xl mb-3", "color:var(--ink-muted)"));
    var msg = document.createElement("p");
    msg.className = "text-sm font-semibold";
    msg.style.color = "var(--ink)";
    msg.textContent = cfg.message || "No records found.";
    box.appendChild(msg);
    if (cfg.hint) {
      var hint = document.createElement("p");
      hint.className = "text-xs mt-1";
      hint.textContent = cfg.hint;
      box.appendChild(hint);
    }
    if (cfg.actionLabel && typeof cfg.onAction === "function") {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn-secondary mt-4 px-4 py-2 text-xs font-semibold min-h-[44px]";
      btn.textContent = cfg.actionLabel;
      btn.addEventListener("click", cfg.onAction);
      box.appendChild(btn);
    }
    container.replaceChildren(box);
    return box;
  }

  function showError(container, messageOrOpts, onRetry) {
    if (!container) return null;
    var cfg = (messageOrOpts && typeof messageOrOpts === "object")
      ? messageOrOpts
      : { message: messageOrOpts, onRetry: onRetry };
    var offline = typeof cfg.offline === "boolean" ? cfg.offline : isOffline();
    var retryFn = cfg.onRetry || onRetry;
    var box = buildPanel("alert", null, cfg.className || "col-span-full text-center py-10 px-6 rounded");
    box.appendChild(createIcon(offline ? "fa-solid fa-wifi text-3xl mb-3" : "fa-solid fa-triangle-exclamation text-3xl mb-3", "color:var(--accent)"));
    var title = document.createElement("p");
    title.className = "text-sm font-semibold";
    title.style.color = "var(--ink)";
    title.textContent = offline
      ? (cfg.offlineMessage || "You appear to be offline. Live updates could not be reached.")
      : (cfg.message || "Unable to load data right now.");
    box.appendChild(title);
    var hint = document.createElement("p");
    hint.className = "text-xs mt-1";
    hint.textContent = cfg.hint || "Check your connection and try again.";
    box.appendChild(hint);
    if (typeof retryFn === "function") {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "retry-btn btn-primary mt-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-white min-h-[44px]";
      btn.appendChild(createIcon("fa-solid fa-rotate-right text-xs"));
      btn.appendChild(document.createTextNode(cfg.retryLabel || "Retry"));
      btn.addEventListener("click", retryFn);
      box.appendChild(btn);
    }
    container.replaceChildren(box);
    return box;
  }

  function setOfflineNotice(target, visible, opts) {
    if (!target || !target.parentNode) return null;
    var key = target.id || "default";
    var parent = target.parentNode;
    var existing = parent.querySelector('[data-ui-offline-notice="' + key + '"]');
    if (!visible) {
      if (existing) existing.remove();
      return null;
    }
    var cfg = opts || {};
    var banner = existing || document.createElement("div");
    banner.setAttribute("data-ui-offline-notice", key);
    banner.setAttribute("role", "status");
    banner.setAttribute("aria-live", "polite");
    banner.className = "rounded px-4 py-3 mb-5 flex flex-wrap items-center justify-between gap-3 text-xs";
    banner.style.gridColumn = "1 / -1";
    banner.style.background = "var(--surface-muted)";
    banner.style.border = "1px solid var(--border)";
    banner.style.color = "var(--ink-secondary)";

    var left = document.createElement("span");
    left.className = "inline-flex items-center gap-2 font-medium";
    left.appendChild(createIcon("fa-solid fa-cloud-arrow-down", "color:var(--accent)"));
    left.appendChild(document.createTextNode(
      cfg.message || (isOffline()
        ? "Offline mode: showing saved department records."
        : "Live updates unavailable: showing saved department records.")
    ));
    banner.replaceChildren(left);

    if (typeof cfg.onRetry === "function") {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn-secondary px-3 py-2 text-xs font-semibold min-h-[44px]";
      btn.textContent = cfg.retryLabel || "Retry";
      btn.addEventListener("click", cfg.onRetry);
      banner.appendChild(btn);
    }

    if (!existing) {
      parent.insertBefore(banner, target);
    }
    return banner;
  }

  return {
    isOffline: isOffline,
    showLoading: showLoading,
    showEmpty: showEmpty,
    showError: showError,
    setOfflineNotice: setOfflineNotice
  };
})();

window.renderSupabaseError = function (container, message, onRetry) {
  return window.UiStates.showError(container, message, onRetry);
};

/* ---- Service worker registration across root & public subpages ------------- */
(function registerServiceWorker() {
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      var inPages = window.location.pathname.replace(/\\/g, "/").includes("/pages/");
      navigator.serviceWorker.register(inPages ? "../sw.js" : "sw.js").catch(function () {});
    });
  }
})();
