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

  let bttTicking = false;
  function toggle() {
    if (!bttTicking) {
      requestAnimationFrame(() => {
        btn.classList.toggle("is-visible", window.scrollY > 500);
        bttTicking = false;
      });
      bttTicking = true;
    }
  }
  btn.classList.toggle("is-visible", window.scrollY > 500);
  window.addEventListener("scroll", toggle, { passive: true });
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
    type = type || 'info'; duration = duration || 4000;
    var icons = {success:'fa-circle-check', error:'fa-circle-xmark', info:'fa-circle-info', warning:'fa-triangle-exclamation'};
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

/* ---- Deferred, visibility-aware hero video ------------------------------- */
(function heroVideoAutoplay() {
  var video = document.querySelector(".hero-bg-video");
  if (!video) return;

  var source = video.querySelector("source[data-src]");
  var motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  var smallScreenPreference = window.matchMedia("(max-width: 1023px)");
  var coarsePointerPreference = window.matchMedia("(pointer: coarse)");
  var sourceAssigned = false;
  var heroVisible = false;

  function isConstrainedNetwork() {
    var conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (!conn) return false;
    if (conn.saveData) return true;
    if (conn.effectiveType && /^(?:slow-2g|2g|3g)$/i.test(conn.effectiveType)) return true;
    if (typeof conn.downlink === "number" && conn.downlink > 0 && conn.downlink < 2.0) return true;
    return false;
  }

  function shouldSkipMotion() {
    return motionPreference.matches ||
      smallScreenPreference.matches ||
      coarsePointerPreference.matches ||
      isConstrainedNetwork();
  }

  function reconcilePlayback() {
    if (!heroVisible || shouldSkipMotion() || document.visibilityState !== "visible") {
      video.pause();
      return;
    }

    if (!sourceAssigned && source && source.dataset.src) {
      source.src = source.dataset.src;
      sourceAssigned = true;
      video.load();
    }

    if (sourceAssigned) video.play().catch(function () {});
  }

  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(function (entries) {
      heroVisible = entries.some(function (entry) { return entry.isIntersecting; });
      reconcilePlayback();
    }, { threshold: 0.05 });
    observer.observe(video.closest("#hero") || video);
  } else {
    heroVisible = true;
  }

  document.addEventListener("visibilitychange", reconcilePlayback);
  window.addEventListener("pagehide", function () { video.pause(); });

  if (motionPreference.addEventListener) motionPreference.addEventListener("change", reconcilePlayback);
  if (smallScreenPreference.addEventListener) smallScreenPreference.addEventListener("change", reconcilePlayback);
  if (coarsePointerPreference.addEventListener) coarsePointerPreference.addEventListener("change", reconcilePlayback);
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

/* ---- Service worker registration across root & public subpages ------------- */
(function registerServiceWorker() {
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      var inPages = window.location.pathname.replace(/\\/g, "/").includes("/pages/");
      navigator.serviceWorker.register(inPages ? "../sw.js" : "sw.js").catch(function () {});
    });
  }
})();
