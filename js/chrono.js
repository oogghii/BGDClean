/**
 * chrono.js — Compte à rebours offre de lancement (forfaits.html)
 * ────────────────────────────────────────────────────────────────
 * Affiche jours / heures / minutes restantes jusqu'à END_DATE.
 * Encapsulé dans une IIFE pour ne polluer aucune variable globale.
 */

(function () {
  /** Date de fin de l'offre de lancement */
  const END_DATE = new Date("2026-03-21T23:59:59").getTime();

  const el = document.getElementById("countdown");
  if (!el) return; // Sortie silencieuse si l'élément n'existe pas

  /** Formate un nombre sur 2 chiffres : 5 → "05" */
  function pad(n) {
    return String(n).padStart(2, "0");
  }

  /** Met à jour l'affichage du compte à rebours */
  function tick() {
    const distance = END_DATE - Date.now();

    if (distance <= 0) {
      el.textContent = "OFFRE TERMINÉE";
      el.classList.add("text-red-500");
      return; // Pas de prochain appel — l'offre est terminée
    }

    const days    = Math.floor(distance / 86_400_000);
    const hours   = Math.floor((distance % 86_400_000) / 3_600_000);
    const minutes = Math.floor((distance % 3_600_000)  / 60_000);

    el.innerHTML = `
      <span>${days}j</span>
      <span>${pad(hours)}h</span>
      <span>${pad(minutes)}m</span>
    `;
  }

  // Premier rendu immédiat, puis rafraîchissement toutes les minutes
  // (les secondes ne sont pas affichées, inutile d'actualiser plus souvent)
  tick();
  setInterval(tick, 60_000);
})();
