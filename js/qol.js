/* ── QOL enhancements — BGD.CLEAN ──────────────────────────────────
 * Three self-contained IIFE modules:
 *   1. Active nav link highlight
 *   2. Counter animation (data-count attribute)
 *   3. Scroll-reveal stagger (data-reveal-stagger attribute)
 * ─────────────────────────────────────────────────────────────────*/

// 1. Active nav link ------------------------------------------------
(function highlightActiveNav() {
  const path = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-link").forEach((link) => {
    const href = (link.getAttribute("href") || "").split("/").pop();
    if (href === path) {
      link.classList.add("text-bgd-blue");
      link.classList.remove("text-slate-500");
    }
  });
})();

// 2. Counter animation (data-count) ---------------------------------
(function initCounters() {
  const counters = document.querySelectorAll("[data-count]");
  if (!counters.length) return;

  const ease = (t) => 1 - Math.pow(1 - t, 3); // ease-out cubic

  const animateCounter = (el) => {
    const target  = parseFloat(el.dataset.count);
    const suffix  = el.dataset.suffix || "";
    const prefix  = el.dataset.prefix || "";
    const duration = 1200;
    const start    = performance.now();

    const tick = (now) => {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const value    = Math.round(ease(progress) * target);
      el.textContent = prefix + value + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach((el) => observer.observe(el));
})();

// 3. Scroll-reveal stagger (data-reveal-stagger) --------------------
(function initScrollReveal() {
  const containers = document.querySelectorAll("[data-reveal-stagger]");
  if (!containers.length) return;

  const vh = window.innerHeight;

  containers.forEach((container) => {
    const children = Array.from(container.children);
    // Only add the hidden class to children that start below the fold
    const belowFold = children.filter(
      (child) => child.getBoundingClientRect().top > vh
    );
    if (!belowFold.length) return;

    belowFold.forEach((child, i) => {
      child.classList.add("qol-reveal");
      child.style.transitionDelay = i * 0.1 + "s";
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("qol-revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    belowFold.forEach((child) => observer.observe(child));
  });
})();
