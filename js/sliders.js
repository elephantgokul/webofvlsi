/* =========================================================================
   SLIDERS.JS - Safe empty-state helpers for optional list containers
   (Recruiters strip and fabricated testimonials removed.)
   ========================================================================= */

(function renderOptionalFeeds() {
  var $ = function (sel) { return document.querySelector(sel); };

  function renderEmptyState(el, message) {
    if (!el) return;
    var box = document.createElement("div");
    box.setAttribute("style", "padding:1.5rem;text-align:center;color:var(--ink-secondary);font-size:.85rem");
    box.textContent = message;
    el.replaceChildren(box);
  }

  var evEl = $("#events-container");
  if (evEl) {
    renderEmptyState(evEl, "No recent updates yet.");
  }

  var notEl = $("#notices-container");
  if (notEl) {
    renderEmptyState(notEl, "No updates yet.");
  }
})();
