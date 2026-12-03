/* =========================================================================
   ANIMATIONS.JS - AOS scroll-reveal, GSAP hero sequence, readout counters
   ========================================================================= */

/* ---- AOS: scroll-reveal for content sections below the hero ------------- */
function setupAOS() {
  if (typeof AOS !== "undefined") {
    AOS.init({
      duration: 400,
      easing: "cubic-bezier(0.2, 0, 0, 1)",
      once: true,
      offset: 40,
      disable: function () {
        return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      }
    });
    AOS.refresh();
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", setupAOS);
} else {
  setupAOS();
}

window.addEventListener("load", function () {
  if (typeof AOS === "undefined") {
    // Safety net: If AOS library failed to load, remove data-aos attributes so content is never hidden
    document.querySelectorAll("[data-aos]").forEach(function (el) {
      el.removeAttribute("data-aos");
      el.style.opacity = "1";
      el.style.transform = "none";
    });
  } else {
    AOS.refresh();
  }
});

/* ---- GSAP: orchestrated hero load-in ------------------------------------- */
function heroIntro() {
  if (typeof gsap === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const hero = document.getElementById("hero");
  if (!hero) return;

  const tl = gsap.timeline({
    defaults: { ease: "power3.out", duration: 0.9 },
  });

  tl.from(".hero-eyebrow", { y: 16, opacity: 0 })
    .from(".hero-line", { y: "100%", opacity: 0, stagger: 0.12 }, "-=0.5")
    .from(".hero-subhead", { y: 20, opacity: 0 }, "-=0.5")
    .from(".hero-cta > *", { y: 16, opacity: 0, stagger: 0.1 }, "-=0.4")
    .from(".hero-badges", { y: 16, opacity: 0 }, "-=0.5")
    .from(".scroll-cue", { opacity: 0, duration: 0.6 }, "-=0.3");
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", heroIntro);
} else {
  heroIntro();
}

/* ---- GSAP + ScrollTrigger: readout-style stat counters -------------------- */
(function statCounters() {
  const cards = document.querySelectorAll(".readout-card");
  if (!cards.length) return;

  const hasGSAP = typeof gsap !== "undefined";
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (hasGSAP && typeof ScrollTrigger !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
  }

  function animateCard(card) {
    if (card.dataset.animated === "true") return;
    card.dataset.animated = "true";
    card.classList.add("is-visible");

    const target = Number(card.dataset.target || 0);
    const suffix = card.dataset.suffix || "";
    const format = card.dataset.format || "";
    const isYear = (target >= 1900 && target <= 2100) || format === "plain";
    const valueEl = card.querySelector(".readout-value");
    if (!valueEl) return;

    const formatVal = (val) => {
      const rounded = Math.round(val);
      return (isYear ? String(rounded) : rounded.toLocaleString()) + suffix;
    };

    if (hasGSAP && !prefersReducedMotion) {
      const counter = { value: 0 };
      gsap.to(counter, {
        value: target,
        duration: 1.8,
        ease: "power2.out",
        onUpdate: () => {
          valueEl.textContent = formatVal(counter.value);
        },
      });
    } else {
      // graceful fallback if GSAP fails to load
      valueEl.textContent = formatVal(target);
    }
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) animateCard(entry.target);
      });
    },
    { threshold: 0.4 }
  );

  cards.forEach((card) => observer.observe(card));
})();
