/**
 * supabase.js — Couche API Supabase BGD.CLEAN
 * ─────────────────────────────────────────────
 * Centralise TOUS les appels Supabase. Les scripts de page n'écrivent
 * jamais de requêtes directes — ils appellent uniquement ces fonctions.
 *
 * Dépendances (chargées avant ce script) :
 *   - @supabase/supabase-js (CDN)
 *   - js/config.js  → window.BGD_CONFIG
 *
 * Ordre de chargement dans les pages :
 *   1. Supabase CDN
 *   2. config.js
 *   3. ui.js
 *   4. supabase.js  ← ce fichier
 *   5. [page].js
 */

const db = window.supabase.createClient(
  BGD_CONFIG.SUPABASE_URL,
  BGD_CONFIG.SUPABASE_KEY
);


// ── Auth ──────────────────────────────────────────────────────────────

/** Récupère la session active (null si non connecté). */
async function dbGetSession() {
  return db.auth.getSession();
}

/** Connexion avec le mot de passe admin. */
async function dbSignIn(password) {
  return db.auth.signInWithPassword({
    email:    BGD_CONFIG.ADMIN_EMAIL,
    password,
  });
}

/** Déconnexion. */
async function dbSignOut() {
  return db.auth.signOut();
}


// ── Créneaux ──────────────────────────────────────────────────────────

/** Récupère les créneaux pour la réservation publique (id, slot, lieu, postal). */
async function getCreneaux() {
  return db.from("creneaux").select("id, slot, lieu, postal");
}

/** Récupère tous les créneaux pour l'admin, triés par date croissante. */
async function getAllCreneaux() {
  return db.from("creneaux").select("*").order("slot", { ascending: true });
}

/**
 * Crée un créneau unique.
 * @param {string} slot   - ISO string UTC
 * @param {string} lieu
 * @param {string} postal
 */
async function createCreneau(slot, lieu, postal) {
  return db.from("creneaux").insert([{ slot, lieu, postal }]);
}

/**
 * Crée plusieurs créneaux en une seule requête (preset appliqué).
 * @param {{ slot: string, lieu: string, postal: string }[]} slots
 */
async function createCreneaux(slots) {
  return db.from("creneaux").insert(slots);
}

/** Supprime un créneau par son id. */
async function deleteCreneau(id) {
  return db.from("creneaux").delete().eq("id", id);
}


// ── Réservations ──────────────────────────────────────────────────────

/**
 * Récupère les slots déjà réservés via la vue publique.
 * La vue public_reservation_slots n'expose que la colonne slot — aucune
 * donnée personnelle n'est accessible au rôle anon via ce chemin.
 */
async function getReservationSlots() {
  return db.from("public_reservation_slots").select("slot");
}

/** Récupère toutes les réservations pour l'admin, triées par date. */
async function getAllReservations() {
  return db.from("reservations").select("*").order("slot", { ascending: true });
}

/**
 * Crée une réservation via la RPC sécurisée et retourne l'id généré.
 * Passe par create_reservation() (SECURITY DEFINER) au lieu d'un insert direct :
 * cela évite d'accorder une politique SELECT à l'anon sur la table reservations
 * pour récupérer la ligne insérée. Retourne { data: { id }, error }.
 * @param {{ slot, prenom, nom, contact, lieu, postal, secret_key, vehicule, forfait, options, total }} payload
 */
async function createReservation(payload) {
  return db.rpc("create_reservation", {
    p_slot:       payload.slot,
    p_prenom:     payload.prenom,
    p_nom:        payload.nom,
    p_contact:    payload.contact,
    p_lieu:       payload.lieu,
    p_postal:     payload.postal,
    p_secret_key: payload.secret_key,
    p_vehicule:   payload.vehicule,
    p_forfait:    payload.forfait,
    p_options:    payload.options,
    p_total:      payload.total,
  }).single();
}

/**
 * Annule une réservation via la RPC sécurisée (côté client).
 * La fonction Postgres vérifie que la secret_key correspond avant de supprimer.
 * @param {string} id
 * @param {string} secretKey
 */
async function cancelReservation(id, secretKey) {
  return db.rpc("cancel_reservation", { p_id: id, p_secret: secretKey });
}

/** Supprime une réservation directement par son id (admin uniquement). */
async function deleteReservation(id) {
  return db.from("reservations").delete().eq("id", id);
}


// ── Presets ───────────────────────────────────────────────────────────

/** Récupère tous les presets, triés par nom. */
async function getPresets() {
  return db.from("presets").select("*").order("name");
}

/**
 * Crée un preset (les horaires sont sérialisés en JSON dans la colonne "date").
 * @param {string}   name
 * @param {string[]} horaires - Tableau de "HH:MM"
 */
async function createPreset(name, horaires) {
  return db.from("presets").insert([{ name, date: JSON.stringify(horaires) }]);
}

/** Supprime un preset par son id. */
async function deletePreset(id) {
  return db.from("presets").delete().eq("id", id);
}


// ── Admin cleanup ─────────────────────────────────────────────────────

/**
 * Supprime les créneaux passés dans Supabase.
 * Appelé à chaque connexion admin pour garder la base propre.
 */
async function cleanPastData() {
  const now = new Date().toISOString();
  await db.from("creneaux").delete().lt("slot", now);
}
