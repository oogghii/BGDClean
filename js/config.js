/**
 * config.js — Configuration globale BGD.CLEAN
 * ─────────────────────────────────────────────
 * Charger ce fichier EN PREMIER dans chaque page qui utilise Supabase,
 * juste après le CDN @supabase/supabase-js.
 *
 * Toutes les autres pages (index, forfaits, portfolio) peuvent l'ignorer.
 */

window.BGD_CONFIG = {
  /** URL du projet Supabase */
  SUPABASE_URL: "https://lrxvahebvwenhenowpoi.supabase.co",

  /**
   * Clé publique anonyme (anon key).
   * Cette clé est safe côté client — elle ne donne accès qu'aux
   * données autorisées par les règles RLS de Supabase.
   */
  SUPABASE_KEY:
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxyeHZhaGVidndlbmhlbm93cG9pIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM4ODkyMTIsImV4cCI6MjA4OTQ2NTIxMn0.9HKAaym5VeKRxQR18NvC0EM8iBk7FfDIYLAWHE68ecc",

  /**
   * Clé localStorage pour persister la réservation en cours du visiteur.
   * Préfixée "bgdclean_" pour éviter les collisions avec d'autres scripts.
   */
  STORAGE_KEY: "bgdclean_reservation",

  /**
   * Email du compte administrateur Supabase Auth.
   * Ne pas changer sans mettre à jour Supabase Auth en parallèle.
   */
  ADMIN_EMAIL: "admin@admin.com",
};
