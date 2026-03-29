/**
 * portfolio.js — Révélation au scroll des cartes galerie BGD.CLEAN
 * ──────────────────────────────────────────────────────────────────
 * Observe les éléments .reveal et leur ajoute la classe .in
 * quand ils entrent dans le viewport.
 */

document.addEventListener("DOMContentLoaded", () => {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
});
