/**
 * admin.js — Tableau de bord BGD.CLEAN
 * ──────────────────────────────────────
 * Dépendances (chargées avant ce script) :
 *   - @supabase/supabase-js (CDN)
 *   - js/config.js   → window.BGD_CONFIG
 *   - js/ui.js       → pad, formatDate, formatHeure, showToast, openModal, closeModal, setLoader
 *   - js/supabase.js → dbGetSession, dbSignIn, dbSignOut, getAllCreneaux, createCreneau,
 *                      createCreneaux, deleteCreneau, getAllReservations, deleteReservation,
 *                      getPresets, createPreset, deletePreset, cleanPastData
 *
 * Architecture :
 *  1. État
 *  2. Navigation (onglets)
 *  3. Sidebar mobile
 *  4. Authentification
 *  5. Créneaux
 *  6. Presets
 *  7. Réservations
 *  8. Démarrage (DOMContentLoaded)
 */


// ══════════════════════════════════════════════════════════════════
// 1. ÉTAT
// ══════════════════════════════════════════════════════════════════

/** Horaires du preset en attente d'application. @type {string[]|null} */
let pendingPresetHoraires = null;

const TAB_CONFIG = {
  creneaux:     { title: "Créneaux",     label: "Nouveau créneau", action: () => openModal("modalCreneau") },
  presets:      { title: "Presets",      label: "Nouveau preset",  action: null }, // redéfini dans DOMContentLoaded
  reservations: { title: "Réservations", label: null },
};


// ══════════════════════════════════════════════════════════════════
// 2. NAVIGATION (ONGLETS)
// ══════════════════════════════════════════════════════════════════

/**
 * Active l'onglet donné et met à jour le topbar.
 * @param {string} tabId - "creneaux" | "presets" | "reservations"
 */
function activateTab(tabId) {
  // Masquer tous les contenus, afficher le bon
  document.querySelectorAll(".tab-content").forEach((s) => s.classList.add("hidden"));
  const section = document.getElementById(`tab-${tabId}`);
  if (section) {
    section.classList.remove("hidden");
    // Rejouer l'animation à chaque changement d'onglet
    section.classList.remove("animate-fade-in");
    void section.offsetWidth; // forcer le reflow
    section.classList.add("animate-fade-in");
  }

  // Sidebar : bouton actif
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    const isActive = btn.dataset.tab === tabId;
    btn.classList.toggle("bg-slate-800",   isActive);
    btn.classList.toggle("text-white",     isActive);
    btn.classList.toggle("text-slate-400", !isActive);
  });

  // Topbar
  const config      = TAB_CONFIG[tabId];
  const actionBtn   = document.getElementById("primaryActionBtn");
  const actionLabel = document.getElementById("primaryActionLabel");

  document.getElementById("pageTitle").textContent = config?.title ?? tabId;

  if (config?.label) {
    actionBtn.classList.remove("hidden");
    actionLabel.textContent = config.label;
    actionBtn.onclick = config.action;
  } else {
    actionBtn.classList.add("hidden");
  }
}


// ══════════════════════════════════════════════════════════════════
// 3. SIDEBAR MOBILE
// ══════════════════════════════════════════════════════════════════

function openSidebar() {
  document.getElementById("sidebar").classList.remove("-translate-x-full");
  document.getElementById("sidebarOverlay").classList.remove("hidden");
}

function closeSidebar() {
  document.getElementById("sidebar").classList.add("-translate-x-full");
  document.getElementById("sidebarOverlay").classList.add("hidden");
}


// ══════════════════════════════════════════════════════════════════
// 4. AUTHENTIFICATION
// ══════════════════════════════════════════════════════════════════

async function initAuth() {
  const { data: { session } } = await dbGetSession();

  if (session) {
    // Déjà connecté : afficher l'app directement
    showApp();
    return;
  }

  // Pas de session : présenter la modale de connexion
  const authModal = document.getElementById("authModal");
  const authForm  = document.getElementById("authForm");
  const authPwd   = document.getElementById("authPassword");
  const authError = document.getElementById("authError");
  const authBtn   = document.getElementById("authSubmitBtn");

  authModal.classList.remove("hidden");
  authPwd.focus();

  authForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    setLoader(authBtn, true, "Connexion");
    authError.classList.add("hidden");

    const { error } = await dbSignIn(authPwd.value);

    if (error) {
      authError.classList.remove("hidden");
      setLoader(authBtn, false, "Connexion");
      authPwd.value = "";
      authPwd.focus();
      return;
    }

    authModal.classList.add("hidden");
    showApp();
  });
}

/** Rend l'interface visible et charge toutes les données. */
async function showApp() {
  document.getElementById("authModal").classList.add("hidden");
  document.getElementById("appShell").classList.remove("hidden");
  await cleanPastData();
  await loadAll();
}


// ══════════════════════════════════════════════════════════════════
// 5. CRÉNEAUX
// ══════════════════════════════════════════════════════════════════

/**
 * Charge et affiche tous les créneaux futurs, groupés par date locale.
 */
async function fetchCreneaux() {
  const container  = document.getElementById("creneauxContainer");
  const emptyLabel = document.getElementById("noCreneaux");

  container.innerHTML = `
    <div class="skeleton-pulse space-y-3">
      <div class="skeleton-block h-14 w-full"></div>
      <div class="skeleton-block h-14 w-full"></div>
      <div class="skeleton-block h-14 w-4/5"></div>
    </div>`;
  emptyLabel.classList.add("hidden");

  const { data, error } = await getAllCreneaux();

  container.innerHTML = "";

  if (error) {
    showToast("Erreur chargement créneaux.", "error");
    return;
  }

  if (!data?.length) {
    emptyLabel.classList.remove("hidden");
    return;
  }

  // Groupement par date locale (corrige le bug UTC→local)
  const groupes = {};
  data.forEach((c) => {
    const d       = new Date(c.slot);
    const dateKey = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    groupes[dateKey] ??= [];
    groupes[dateKey].push(c);
  });

  Object.entries(groupes).forEach(([dateKey, creneaux]) => {
    const card = document.createElement("div");
    card.className = "bg-white border border-slate-200 shadow-sm overflow-hidden";

    // En-tête accordéon
    const header = document.createElement("button");
    header.type  = "button";
    header.className = "w-full flex items-center justify-between px-6 py-4 bg-slate-50 hover:bg-slate-100 transition-colors text-left";
    header.innerHTML = `
      <span class="font-display font-bold text-sm uppercase tracking-wide text-slate-900">
        ${formatDate(dateKey + "T00:00:00")}
      </span>
      <svg class="w-4 h-4 text-bgd-blue transition-transform duration-300 chevron rotate-180"
           fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
      </svg>
    `;

    // Corps de l'accordéon
    const body = document.createElement("div");
    body.className = "divide-y divide-slate-100";

    creneaux.forEach((c) => {
      const row = document.createElement("div");
      row.className = "flex items-center justify-between px-6 py-3 hover:bg-slate-50 transition-colors";
      row.innerHTML = `
        <div class="flex items-center gap-4">
          <span class="font-mono text-bgd-blue font-bold text-base">${formatHeure(c.slot)}</span>
          <span class="text-xs text-slate-400 uppercase tracking-wider">${c.lieu || "?"} (${c.postal || "?"})</span>
        </div>
        <button type="button" data-id="${c.id}"
          class="delete-creneau text-slate-300 hover:text-red-500 transition-colors p-1">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
          </svg>
        </button>
      `;
      body.appendChild(row);
    });

    // Toggle accordéon
    let open = true;
    header.addEventListener("click", () => {
      open = !open;
      body.classList.toggle("hidden", !open);
      header.querySelector(".chevron").classList.toggle("rotate-180", open);
    });

    // Délégation suppression
    body.querySelectorAll(".delete-creneau").forEach((btn) => {
      btn.addEventListener("click", () => supprimerCreneau(btn.dataset.id));
    });

    card.appendChild(header);
    card.appendChild(body);
    container.appendChild(card);
  });
}

/** Supprime un créneau par son id. */
async function supprimerCreneau(id) {
  const { error } = await deleteCreneau(id);
  if (error) { showToast("Erreur suppression créneau.", "error"); return; }
  showToast("Créneau supprimé.");
  await fetchCreneaux();
}


// ══════════════════════════════════════════════════════════════════
// 6. PRESETS
// ══════════════════════════════════════════════════════════════════

/**
 * Ajoute un input "time" dans la liste des horaires du formulaire preset.
 * @param {string} val - Valeur par défaut (optionnel)
 */
function ajouterInputHoraire(val = "") {
  const list = document.getElementById("listeHoraires");
  const div  = document.createElement("div");
  div.className = "flex items-center gap-2";
  div.innerHTML = `
    <input type="time" value="${val}" required
      class="flex-1 bg-slate-50 border-b-2 border-slate-200 px-2 py-2 text-sm text-slate-900 focus:outline-none focus:border-bgd-blue transition-colors">
    <button type="button" class="text-slate-300 hover:text-red-500 transition-colors remove-horaire">
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
      </svg>
    </button>
  `;
  div.querySelector(".remove-horaire").addEventListener("click", () => div.remove());
  list.appendChild(div);
}

/** Charge et affiche les presets. */
async function fetchPresets() {
  const container  = document.getElementById("presetsList");
  const emptyLabel = document.getElementById("noPresets");

  container.innerHTML = `
    <div class="skeleton-pulse space-y-3">
      <div class="skeleton-block h-12 w-full"></div>
      <div class="skeleton-block h-12 w-full"></div>
    </div>`;
  emptyLabel.classList.add("hidden");

  const { data, error } = await getPresets();

  container.innerHTML = "";

  if (error) { showToast("Erreur chargement presets.", "error"); return; }

  if (!data?.length) { emptyLabel.classList.remove("hidden"); return; }

  data.forEach((p) => {
    let horaires = [];
    try { horaires = JSON.parse(p.date); } catch { /* malformé */ }

    const card = document.createElement("div");
    card.className = "bg-white border border-slate-200 p-6 shadow-sm flex flex-col gap-4";
    card.innerHTML = `
      <div class="flex justify-between items-start">
        <h4 class="font-display font-bold text-sm uppercase tracking-wide text-slate-900">${p.name}</h4>
        <button type="button" data-id="${p.id}" class="delete-preset text-slate-300 hover:text-red-500 transition-colors">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
          </svg>
        </button>
      </div>
      <div class="flex flex-wrap gap-2">
        ${horaires.map((h) => `<span class="bg-slate-100 text-slate-600 text-xs px-2 py-1 font-mono">${h}</span>`).join("")}
      </div>
      <button type="button"
        class="apply-preset mt-auto w-full py-3 border border-bgd-blue text-bgd-blue text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-bgd-blue hover:text-white transition-all">
        Appliquer ce preset
      </button>
    `;

    card.querySelector(".delete-preset").addEventListener("click", () => supprimerPreset(p.id));
    card.querySelector(".apply-preset").addEventListener("click", () => ouvrirModalApplyPreset(horaires));

    container.appendChild(card);
  });
}

/** Supprime un preset par son id. */
async function supprimerPreset(id) {
  const { error } = await deletePreset(id);
  if (error) { showToast("Erreur suppression preset.", "error"); return; }
  showToast("Preset supprimé.");
  await fetchPresets();
}

/** Ouvre la modale d'application de preset et stocke les horaires en attente. */
function ouvrirModalApplyPreset(horaires) {
  pendingPresetHoraires = horaires;
  document.getElementById("applyDate").value = "";
  openModal("modalApplyPreset");
}


// ══════════════════════════════════════════════════════════════════
// 7. RÉSERVATIONS
// ══════════════════════════════════════════════════════════════════

/** Charge et affiche toutes les réservations futures, groupées par date locale. */
async function fetchReservations() {
  const container  = document.getElementById("reservationsContainer");
  const emptyLabel = document.getElementById("noReservations");

  container.innerHTML = `
    <div class="skeleton-pulse space-y-3">
      <div class="skeleton-block h-20 w-full"></div>
      <div class="skeleton-block h-20 w-full"></div>
      <div class="skeleton-block h-20 w-full"></div>
    </div>`;
  emptyLabel.classList.add("hidden");

  // Jointure manuelle : récupère les créneaux pour avoir le lieu
  const [{ data: creneaux }, { data: reservations, error }] = await Promise.all([
    getAllCreneaux(),
    getAllReservations(),
  ]);

  container.innerHTML = "";

  if (error) { showToast("Erreur chargement réservations.", "error"); return; }

  if (!reservations?.length) { emptyLabel.classList.remove("hidden"); return; }

  // Lookup lieu par slot ISO
  const lieuxBySlot = {};
  creneaux?.forEach((c) => { lieuxBySlot[new Date(c.slot).toISOString()] = c.lieu; });

  // Groupement par date locale
  const groupes = {};
  reservations.forEach((r) => {
    const d       = new Date(r.slot);
    const dateKey = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    groupes[dateKey] ??= [];
    groupes[dateKey].push(r);
  });

  Object.entries(groupes).forEach(([dateKey, resa]) => {
    const card = document.createElement("div");
    card.className = "bg-white border border-slate-200 shadow-sm overflow-hidden";

    const header = document.createElement("div");
    header.className = "px-6 py-4 bg-slate-50 border-b border-slate-100";
    header.innerHTML = `
      <span class="font-display font-bold text-sm uppercase tracking-wide text-slate-900">
        ${formatDate(dateKey + "T00:00:00")}
      </span>
    `;

    const body = document.createElement("div");
    body.className = "divide-y divide-slate-100";

    resa.forEach((r) => {
      const lieu = lieuxBySlot[new Date(r.slot).toISOString()] || r.lieu || "—";
      const row  = document.createElement("div");
      row.className = "flex items-center justify-between px-6 py-4 hover:bg-slate-50 transition-colors";
      const optionsStr = r.options?.length ? r.options.join(", ") : null;
      row.innerHTML = `
        <div class="flex items-center gap-4 min-w-0">
          <span class="font-mono text-bgd-blue font-bold text-base w-12 shrink-0">${formatHeure(r.slot)}</span>
          <div class="min-w-0">
            <p class="font-bold text-slate-900 text-sm">${r.prenom} ${r.nom}</p>
            <p class="text-xs text-slate-400 mt-0.5 truncate">${lieu} • ${r.contact || "Pas de contact"}${r.vehicule ? ` • ${r.vehicule}` : ""}</p>
            ${r.forfait ? `<p class="text-[10px] text-bgd-blue font-bold uppercase tracking-wide mt-1">${r.forfait} — ${r.total ?? "?"}€${optionsStr ? ` · ${optionsStr}` : ""}</p>` : ""}
          </div>
        </div>
        <button type="button" data-id="${r.id}"
          class="annuler-resa shrink-0 text-xs font-bold uppercase tracking-widest px-3 py-1.5 border border-red-200 text-red-500 bg-red-50 hover:bg-red-500 hover:text-white transition-all">
          Annuler
        </button>
      `;
      body.appendChild(row);
    });

    body.querySelectorAll(".annuler-resa").forEach((btn) => {
      btn.addEventListener("click", () => annulerReservationAdmin(btn.dataset.id));
    });

    card.appendChild(header);
    card.appendChild(body);
    container.appendChild(card);
  });
}

/** Annule une réservation par son id (accès admin direct). */
async function annulerReservationAdmin(id) {
  const { error } = await deleteReservation(id);
  if (error) { showToast("Erreur lors de l'annulation.", "error"); return; }
  showToast("Réservation annulée.");
  await fetchReservations();
}


// ══════════════════════════════════════════════════════════════════
// 8. DÉMARRAGE
// ══════════════════════════════════════════════════════════════════

/** Charge toutes les données de tous les onglets en parallèle. */
async function loadAll() {
  await Promise.all([fetchCreneaux(), fetchPresets(), fetchReservations()]);
}

document.addEventListener("DOMContentLoaded", () => {

  // ── Onglets ──────────────────────────────────────────────────
  activateTab("creneaux");
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      activateTab(btn.dataset.tab);
      closeSidebar();
    });
  });

  // ── Sidebar mobile ───────────────────────────────────────────
  document.getElementById("openSidebarBtn")
    ?.addEventListener("click", openSidebar);
  document.getElementById("closeSidebarBtn")
    ?.addEventListener("click", closeSidebar);
  document.getElementById("sidebarOverlay")
    ?.addEventListener("click", closeSidebar);

  // ── Déconnexion ──────────────────────────────────────────────
  document.getElementById("logoutBtn")?.addEventListener("click", async () => {
    await dbSignOut();
    location.reload();
  });

  // ── Modales : boutons × génériques ──────────────────────────
  document.querySelectorAll(".close-modal").forEach((btn) => {
    btn.addEventListener("click", () => closeModal(btn.dataset.modal));
  });

  // Clic sur le fond grisé pour fermer
  ["modalCreneau", "modalPreset", "modalApplyPreset"].forEach((id) => {
    document.getElementById(id)?.addEventListener("click", (e) => {
      if (e.target === e.currentTarget) closeModal(id);
    });
  });

  // ── Formulaire créneau ───────────────────────────────────────
  document.getElementById("formCreneau")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn    = document.getElementById("creneauSubmitBtn");
    const date   = document.getElementById("creneauDate").value;
    const heure  = document.getElementById("creneauHeure").value;
    const lieu   = document.getElementById("creneauLieu").value.trim();
    const postal = document.getElementById("creneauPostal").value.trim();

    if (!date || !heure || !lieu || !postal) {
      showToast("Tous les champs sont requis.", "error");
      return;
    }

    setLoader(btn, true, "Ajouter le créneau");
    const slotIso  = new Date(`${date}T${heure}:00`).toISOString();
    const { error } = await createCreneau(slotIso, lieu, postal);
    setLoader(btn, false, "Ajouter le créneau");

    if (error) { showToast("Erreur lors de l'ajout.", "error"); return; }

    showToast("Créneau ajouté !");
    closeModal("modalCreneau");
    e.target.reset();
    await fetchCreneaux();
  });

  // ── Formulaire preset ────────────────────────────────────────

  // Redéfinit l'action "Nouveau preset" pour réinitialiser le formulaire
  TAB_CONFIG.presets.action = () => {
    document.getElementById("formPreset").reset();
    document.getElementById("listeHoraires").innerHTML = "";
    ajouterInputHoraire(); // Au moins un horaire par défaut
    openModal("modalPreset");
  };

  document.getElementById("ajouterHoraire")
    ?.addEventListener("click", () => ajouterInputHoraire());

  document.getElementById("formPreset")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn    = document.getElementById("presetSubmitBtn");
    const nom    = document.getElementById("presetNom").value.trim();
    const inputs = document.querySelectorAll("#listeHoraires input[type=time]");
    const heures = Array.from(inputs).map((i) => i.value).filter(Boolean);

    if (!nom || !heures.length) {
      showToast("Nom et au moins un horaire requis.", "error");
      return;
    }

    setLoader(btn, true, "Enregistrer le preset");
    const { error } = await createPreset(nom, heures);
    setLoader(btn, false, "Enregistrer le preset");

    if (error) { showToast("Erreur lors de l'ajout.", "error"); return; }

    showToast(`Preset "${nom}" enregistré !`);
    closeModal("modalPreset");
    await fetchPresets();
  });

  // ── Application d'un preset ──────────────────────────────────
  document.getElementById("applyPresetConfirmBtn")?.addEventListener("click", async () => {
    const dateStr = document.getElementById("applyDate").value;
    const lieu    = document.getElementById("applyLieu").value.trim();
    const postal  = document.getElementById("applyPostal").value.trim();

    if (!dateStr || !lieu || !postal) {
      showToast("Remplissez tous les champs.", "error");
      return;
    }

    if (!pendingPresetHoraires?.length) {
      showToast("Aucun horaire à appliquer.", "error");
      return;
    }

    const slots = pendingPresetHoraires.map((h) => ({
      slot:   new Date(`${dateStr}T${h}:00`).toISOString(),
      lieu,
      postal,
    }));

    const { error } = await createCreneaux(slots);
    if (error) { showToast("Erreur lors de l'application.", "error"); return; }

    showToast(`${slots.length} créneau(x) créé(s) !`);
    closeModal("modalApplyPreset");
    pendingPresetHoraires = null;
    await fetchCreneaux();
    activateTab("creneaux");
  });

  // ── Lancement de l'authentification ─────────────────────────
  initAuth();
});
