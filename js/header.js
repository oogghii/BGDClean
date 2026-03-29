/**
 * header.js — Menu mobile BGD.CLEAN
 * ────────────────────────────────────
 * Gère l'ouverture / fermeture du menu hamburger.
 * Compatible avec toutes les pages (logo image ou logo texte).
 * Aucune dépendance externe.
 */

document.addEventListener("DOMContentLoaded", () => {
  // ── Références DOM ──────────────────────────────────────────────────────
  const btn     = document.getElementById("mobile-menu-btn");
  const menu    = document.getElementById("mobile-menu");
  const overlay = document.getElementById("menu-overlay");

  // Sortie silencieuse si le header n'est pas présent sur la page
  if (!btn || !menu || !overlay) return;

  const bar1 = document.getElementById("bar1");
  const bar2 = document.getElementById("bar2");
  const bar3 = document.getElementById("bar3");

  let isOpen = false;

  // ── Animation hamburger → croix ─────────────────────────────────────────
  function animateBurger(open) {
    if (!bar1 || !bar2 || !bar3) return;

    // Barre du haut
    bar1.classList.toggle("rotate-45",        open);
    bar1.classList.toggle("top-1/2",          open);
    bar1.classList.toggle("-translate-y-1/2", open);
    bar1.classList.toggle("top-0",            !open);

    // Barre du milieu
    bar2.classList.toggle("opacity-0", open);

    // Barre du bas
    bar3.classList.toggle("-rotate-45",      open);
    bar3.classList.toggle("bottom-1/2",      open);
    bar3.classList.toggle("translate-y-1/2", open);
    bar3.classList.toggle("w-full",          open);
    bar3.classList.toggle("bottom-0",        !open);
    bar3.classList.toggle("w-3",             !open);
  }

  // ── Ouverture ────────────────────────────────────────────────────────────
  function openMenu() {
    isOpen = true;

    // Affiche le menu (retire les classes de masquage)
    menu.classList.remove("opacity-0", "translate-y-[-10px]", "pointer-events-none");

    // Overlay : retire hidden puis opacity-0 sur le prochain frame
    // pour que la transition CSS s'enclenche correctement
    overlay.classList.remove("hidden");
    requestAnimationFrame(() => overlay.classList.remove("opacity-0"));

    document.body.style.overflow = "hidden"; // Bloque le scroll de la page
    animateBurger(true);
  }

  // ── Fermeture ────────────────────────────────────────────────────────────
  function closeMenu() {
    isOpen = false;

    // Cache le menu
    menu.classList.add("opacity-0", "translate-y-[-10px]", "pointer-events-none");

    // Overlay : transition d'opacité, puis hidden après la transition (300 ms)
    overlay.classList.add("opacity-0");
    setTimeout(() => overlay.classList.add("hidden"), 300);

    document.body.style.overflow = ""; // Restaure le scroll
    animateBurger(false);
  }

  // ── Événements ───────────────────────────────────────────────────────────
  btn.addEventListener("click", () => (isOpen ? closeMenu() : openMenu()));
  overlay.addEventListener("click", closeMenu);

  // Ferme le menu lors d'un clic sur un lien de navigation mobile
  document.querySelectorAll(".mobile-link").forEach((link) => {
    link.addEventListener("click", () => {
      if (isOpen) closeMenu();
    });
  });
});
