/**
 * booking.js — Logique de réservation intégrée (forfaits.html)
 * ─────────────────────────────────────────────────────────────
 * Dépendances (chargées avant ce script) :
 *   - @supabase/supabase-js (CDN)
 *   - js/config.js   → window.BGD_CONFIG
 *   - js/ui.js       → pad, formatDate, formatHeure, showToast, setLoader
 *   - js/supabase.js → getCreneaux, getReservationSlots, createReservation
 */


// ── Constantes ────────────────────────────────────────────────────

const FORFAITS = {
  essentiel: { label: "L'Essentiel", prix: 50,  dureeMin: 120 },
  integral:  { label: "L'Intégral",  prix: 80,  dureeMin: 210 },
};

const OPTIONS = {
  sale:  { label: "Véhicule très sale", prix: 5, dureeMin: 15 },
  poils: { label: "Poils d'animaux",   prix: 5, dureeMin: 15 },
};


// ── État ──────────────────────────────────────────────────────────

/** @type {{ id: string, slot: string, lieu: string, postal: string }|null} */
let selectedSlot = null;

/** @type {"essentiel"|"integral"} */
let selectedForfait = "essentiel";

/** @type {Set<"sale"|"poils">} */
const selectedOptions = new Set();


// ── Helpers ───────────────────────────────────────────────────────

/** Formate une date de façon compacte pour les cartes de créneaux. */
function formatSlotShort(isoStr) {
  const d    = new Date(isoStr);
  const date = new Intl.DateTimeFormat("fr-FR", {
    weekday: "short", day: "numeric", month: "short",
  }).format(d);
  return `${date.charAt(0).toUpperCase() + date.slice(1)} · ${formatHeure(isoStr)}`;
}


// ── Calcul total ──────────────────────────────────────────────────

function computeTotal() {
  const forfait = FORFAITS[selectedForfait];
  let prix     = forfait.prix;
  let dureeMin = forfait.dureeMin;

  selectedOptions.forEach((key) => {
    prix     += OPTIONS[key].prix;
    dureeMin += OPTIONS[key].dureeMin;
  });

  const h        = Math.floor(dureeMin / 60);
  const min      = dureeMin % 60;
  const dureeStr = min > 0 ? `${h}h${pad(min)}` : `${h}h`;

  return { prix, dureeStr };
}

function updateTotal() {
  const { prix, dureeStr } = computeTotal();
  const elPrix  = document.getElementById("total-prix");
  const elDuree = document.getElementById("total-duree");
  if (elPrix)  elPrix.textContent  = `${prix} €`;
  if (elDuree) elDuree.textContent = dureeStr;
}


// ── Forfait toggle ────────────────────────────────────────────────

function setForfait(type) {
  selectedForfait = type;

  ["essentiel", "integral"].forEach((f) => {
    const btn = document.getElementById(`toggle-${f}`);
    if (!btn) return;
    const active = f === type;
    btn.classList.toggle("bg-bgd-blue",      active);
    btn.classList.toggle("text-white",       active);
    btn.classList.toggle("border-bgd-blue",  active);
    btn.classList.toggle("border-slate-200", !active);
    btn.classList.toggle("text-slate-500",   !active);
  });

  updateTotal();
}


// ── Grille de créneaux ────────────────────────────────────────────

async function loadSlots() {
  const grid = document.getElementById("slot-grid");
  if (!grid) return;

  grid.innerHTML = `
    <div class="skeleton-pulse col-span-2 space-y-2">
      <div class="skeleton-block h-12 w-full"></div>
      <div class="skeleton-block h-12 w-full"></div>
      <div class="skeleton-block h-12 w-4/5"></div>
    </div>`;

  const [{ data: creneaux, error: e1 }, { data: reservations, error: e2 }] = await Promise.all([
    getCreneaux(),
    getReservationSlots(),
  ]);

  if (e1 || e2) {
    grid.innerHTML = `<p class="col-span-2 text-center text-xs text-red-400 py-4">Erreur de chargement des créneaux.</p>`;
    return;
  }

  if (!creneaux?.length) {
    grid.innerHTML = `<p class="col-span-2 text-center text-xs text-slate-400 py-6 font-light">Aucun créneau disponible pour le moment.</p>`;
    return;
  }

  const now           = new Date();
  const reservedSlots = new Set((reservations || []).map((r) => r.slot));

  grid.innerHTML = "";

  creneaux.forEach((c) => {
    const isPast   = new Date(c.slot) <= now;
    const isTaken  = reservedSlots.has(c.slot);
    const disabled = isPast || isTaken;

    const btn = document.createElement("button");
    btn.type  = "button";
    btn.dataset.id = c.id;

    if (disabled) {
      btn.disabled  = true;
      btn.className = "w-full text-left px-3 py-2.5 border border-slate-100 bg-slate-50 opacity-50 cursor-not-allowed";
      btn.innerHTML = `
        <span class="block font-mono text-xs font-bold text-slate-400 line-through">${formatSlotShort(c.slot)}</span>
        <span class="block text-[9px] uppercase tracking-widest text-slate-300 mt-0.5">${isTaken ? "Réservé" : "Passé"}</span>
      `;
    } else {
      btn.className = "slot-btn w-full text-left px-3 py-2.5 border border-slate-200 bg-white hover:border-bgd-blue hover:bg-blue-50/30 transition-all";
      btn.innerHTML = `
        <span class="flex items-center gap-1.5">
          <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0"></span>
          <span class="font-mono text-xs font-bold text-slate-800">${formatSlotShort(c.slot)}</span>
        </span>
        <span class="block text-[9px] uppercase tracking-widest text-slate-400 mt-0.5 pl-3">${c.lieu} ${c.postal}</span>
      `;
      btn.addEventListener("click", () => selectSlot(c, btn));
    }

    grid.appendChild(btn);
  });
}

function selectSlot(creneau, btn) {
  selectedSlot = creneau;

  document.querySelectorAll(".slot-btn").forEach((b) => {
    b.classList.remove("border-bgd-blue", "bg-blue-50", "ring-1", "ring-bgd-blue");
    b.classList.add("border-slate-200", "bg-white");
  });

  btn.classList.remove("border-slate-200", "bg-white");
  btn.classList.add("border-bgd-blue", "bg-blue-50", "ring-1", "ring-bgd-blue");

  const elLabel  = document.getElementById("selected-slot-label");
  const elBanner = document.getElementById("selected-slot-banner");
  if (elLabel)  elLabel.textContent = `${formatDate(creneau.slot, { withTime: true })} — ${creneau.lieu}`;
  if (elBanner) elBanner.classList.remove("hidden");
}


// ── Scroll vers la section réservation ───────────────────────────

function scrollToReservation(forfait) {
  setForfait(forfait);
  document.getElementById("reservation")?.scrollIntoView({ behavior: "smooth", block: "start" });
}


// ── Soumission ────────────────────────────────────────────────────

async function submitReservation() {
  const btn = document.getElementById("btn-reserver");

  if (!selectedSlot) {
    showToast("Veuillez sélectionner un créneau.", "error");
    return;
  }

  const prenom   = document.getElementById("field-prenom")?.value.trim();
  const nom      = document.getElementById("field-nom")?.value.trim();
  const tel      = document.getElementById("field-tel")?.value.trim();
  const vehicule = document.getElementById("field-vehicule")?.value.trim();

  if (!prenom || !nom || !tel || !vehicule) {
    showToast("Tous les champs sont requis.", "error");
    return;
  }

  if (!/^0[67]/.test(tel)) {
    showToast("Numéro invalide — commencez par 06 ou 07.", "error");
    return;
  }

  const { prix }   = computeTotal();
  const optionsArr = Array.from(selectedOptions).map((k) => OPTIONS[k].label);
  const secretKey  = self.crypto.randomUUID();

  setLoader(btn, true, "Confirmer");

  const { data, error } = await createReservation({
    slot:       selectedSlot.slot,
    prenom,
    nom,
    contact:    tel,
    lieu:       selectedSlot.lieu,
    postal:     selectedSlot.postal,
    secret_key: secretKey,
    vehicule,
    forfait:    FORFAITS[selectedForfait].label,
    options:    optionsArr,
    total:      prix,
  });

  if (error) {
    showToast("Erreur lors de la réservation. Réessayez.", "error");
    setLoader(btn, false, "Confirmer");
    return;
  }

  localStorage.setItem(BGD_CONFIG.STORAGE_KEY, JSON.stringify({
    id:         data.id,
    secret_key: secretKey,
    slot:       selectedSlot.slot,
    prenom,
    nom,
    contact:    tel,
    vehicule,
    forfait:    FORFAITS[selectedForfait].label,
    options:    optionsArr,
    total:      prix,
  }));

  btn.disabled    = true;
  btn.textContent = "RÉSERVATION VALIDÉE !";
  btn.classList.remove("bg-bgd-blue", "hover:bg-bgd-cyan", "btn-shine");
  btn.classList.add("bg-emerald-600");

  showToast(`Réservé ! À bientôt, ${prenom}.`, "success");
  await loadSlots();
}


// ── Démarrage ─────────────────────────────────────────────────────

document.addEventListener("DOMContentLoaded", () => {
  loadSlots();
  setForfait("essentiel");

  document.getElementById("toggle-essentiel")
    ?.addEventListener("click", () => setForfait("essentiel"));
  document.getElementById("toggle-integral")
    ?.addEventListener("click", () => setForfait("integral"));

  document.getElementById("opt-sale")?.addEventListener("change", (e) => {
    e.target.checked ? selectedOptions.add("sale") : selectedOptions.delete("sale");
    updateTotal();
  });
  document.getElementById("opt-poils")?.addEventListener("change", (e) => {
    e.target.checked ? selectedOptions.add("poils") : selectedOptions.delete("poils");
    updateTotal();
  });

  document.getElementById("btn-reserver")
    ?.addEventListener("click", submitReservation);

  document.getElementById("btn-essentiel")
    ?.addEventListener("click", () => scrollToReservation("essentiel"));
  document.getElementById("btn-integral")
    ?.addEventListener("click", () => scrollToReservation("integral"));
});
