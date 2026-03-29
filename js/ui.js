/**
 * ui.js — Utilitaires UI partagés BGD.CLEAN
 * ────────────────────────────────────────────
 * Charger ce fichier après config.js dans chaque page Supabase.
 *
 * Expose en global :
 *   pad, formatDate, formatHeure
 *   showToast, openModal, closeModal, setLoader
 */


/** Formate un nombre sur 2 chiffres : 5 → "05" */
const pad = (n) => String(n).padStart(2, "0");


/**
 * Formate une date en français.
 * @param {string|Date} input    - ISO string, "YYYY-MM-DD HH:MM", ou objet Date
 * @param {Object}      opts
 * @param {boolean}     opts.withTime - inclure l'heure    (défaut : false)
 * @param {boolean}     opts.withYear - inclure l'année    (défaut : false)
 * @returns {string}  Ex : "Vendredi 20 mars 2026 à 09:00"
 */
function formatDate(input, { withTime = false, withYear = false } = {}) {
  const d = input instanceof Date
    ? input
    : new Date(typeof input === "string" ? input.replace(" ", "T") : input);

  if (isNaN(d)) return String(input);

  const options = { weekday: "long", day: "numeric", month: "long" };
  if (withYear) options.year    = "numeric";
  if (withTime) { options.hour = "2-digit"; options.minute = "2-digit"; }

  const s = new Intl.DateTimeFormat("fr-FR", options).format(d);
  return s.charAt(0).toUpperCase() + s.slice(1);
}


/**
 * Retourne l'heure locale "HH:MM" depuis un ISO string ou un objet Date.
 * @param {string|Date} input
 * @returns {string}
 */
function formatHeure(input) {
  const d = input instanceof Date ? input : new Date(input);
  return isNaN(d) ? String(input) : `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}


/**
 * Affiche une notification toast dans #toast-container.
 * @param {string}                    message
 * @param {'success'|'error'|'info'}  type
 */
function showToast(message, type = "success") {
  const container = document.getElementById("toast-container");
  if (!container) return;

  const colors = { success: "bg-slate-900", error: "bg-red-500", info: "bg-bgd-blue" };
  const icons  = { success: "✅", error: "⚠️", info: "ℹ️" };
  const color  = colors[type] ?? colors.success;
  const icon   = icons[type]  ?? icons.success;

  const toast = document.createElement("div");
  toast.className = [
    color,
    "text-white px-4 py-3 shadow-xl flex items-center gap-3",
    "text-sm font-medium pointer-events-auto animate-pop-in",
    "border-l-4 border-bgd-cyan",
  ].join(" ");
  toast.innerHTML = `<span>${icon}</span><span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity    = "0";
    toast.style.transform  = "translateY(-8px)";
    toast.style.transition = "all 0.3s";
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}


/**
 * Affiche une modale en retirant la classe "hidden".
 * @param {string} id - id de l'élément modale
 */
function openModal(id) {
  document.getElementById(id)?.classList.remove("hidden");
}


/**
 * Cache une modale en ajoutant la classe "hidden".
 * @param {string} id - id de l'élément modale
 */
function closeModal(id) {
  document.getElementById(id)?.classList.add("hidden");
}


/**
 * Active / désactive l'état chargement d'un bouton.
 * @param {HTMLButtonElement} btn    - Bouton à modifier
 * @param {boolean}           loading
 * @param {string}            label  - Texte affiché quand loading = false
 */
function setLoader(btn, loading, label) {
  btn.disabled    = loading;
  btn.textContent = loading ? "Chargement…" : label;
}
