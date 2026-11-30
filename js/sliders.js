/* =========================================================================
   SLIDERS.JS — Safe empty-state helpers for optional list containers
   (Recruiters strip and fabricated testimonials removed.)
   ========================================================================= */

(function renderOptionalFeeds() {
  var $ = function (sel) { return document.querySelector(sel); };

  function renderEmptyState(el, message) {
    if (!el) return;
    el.innerHTML = '<div style="padding:1.5rem;text-align:center;color:#5b6478;font-size:.85rem">' + message + '</div>';
  }

  var evEl = $("#events-container");
  if (evEl) {
    renderEmptyState(evEl, "No upcoming updates yet.");
  }

  var notEl = $("#notices-container");
  if (notEl) {
    renderEmptyState(notEl, "No updates yet.");
  }
})();
