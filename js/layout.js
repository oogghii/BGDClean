/**
 * layout.js — Injection du header et du footer communs BGD.CLEAN
 * ──────────────────────────────────────────────────────────────────
 * Ce script s'exécute de façon synchrone en fin de <body>.
 * Il injecte le HTML dans #header-root et #footer-root avant que
 * le navigateur ne termine le rendu, évitant tout flash.
 *
 * header.js doit être chargé APRÈS ce fichier pour trouver les
 * éléments du menu mobile déjà présents dans le DOM.
 */

(function injectLayout() {

  // ── Header ────────────────────────────────────────────────────────
  const HEADER_HTML = `
    <div id="menu-overlay" class="fixed inset-0 bg-slate-900/10 backdrop-blur-[2px] z-40 hidden opacity-0 transition-opacity duration-300"></div>

    <header class="fixed w-full top-0 z-50 bg-white/95 backdrop-blur-xl border-b border-slate-100 transition-all duration-300 py-2" id="navbar">
      <div class="max-w-[1400px] mx-auto px-6 lg:px-12 flex justify-between items-center relative z-50">

        <a href="index.html" class="relative z-50 flex items-center group">
          <img
            src="images/logo-landscape-bg.png"
            alt="BGD Clean Logo"
            class="h-20 md:h-28 w-auto object-contain -my-3 md:-my-5 group-hover:scale-105 transition-transform duration-300"
          >
        </a>

        <nav class="hidden md:flex items-center space-x-10 text-[11px] font-bold tracking-[0.2em] uppercase text-slate-500">
          <a href="index.html"     class="nav-link transition-colors duration-300 hover:text-bgd-blue">Prestations</a>
          <a href="forfaits.html"  class="nav-link transition-colors duration-300 hover:text-bgd-blue">Forfaits</a>
          <a href="portfolio.html" class="nav-link transition-colors duration-300 hover:text-bgd-blue">Galerie</a>
          <a href="admin.html"     class="nav-link transition-colors duration-300 hover:text-bgd-blue">Admin</a>
          <a href="forfaits.html#reservation"
            class="px-8 py-3 bg-bgd-blue text-white hover:bg-bgd-cyan shadow-lg shadow-blue-200/50 hover:shadow-cyan-200/50 transition-all duration-300 rounded-sm">
            Réserver
          </a>
        </nav>

        <button id="mobile-menu-btn" class="md:hidden relative z-50 w-10 h-10 flex items-center justify-center text-slate-900 focus:outline-none">
          <div class="relative w-6 h-5">
            <span class="absolute top-0 left-0 w-full h-0.5 bg-current transition-all duration-300 origin-center" id="bar1"></span>
            <span class="absolute top-1/2 -translate-y-1/2 left-0 w-full h-0.5 bg-current transition-all duration-300" id="bar2"></span>
            <span class="absolute bottom-0 right-0 w-3 h-0.5 bg-current transition-all duration-300" id="bar3"></span>
          </div>
        </button>
      </div>

      <div id="mobile-menu" class="absolute top-[85px] left-0 w-full px-4 z-40 transform transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] opacity-0 translate-y-[-10px] pointer-events-none">
        <div class="bg-white rounded-2xl shadow-2xl shadow-blue-900/10 border border-slate-100 overflow-hidden">
          <nav class="flex flex-col py-6">
            <a href="index.html"     class="mobile-link block px-8 py-3 text-lg font-display font-bold text-slate-700 hover:text-bgd-blue hover:bg-slate-50 transition-colors">Prestations</a>
            <a href="forfaits.html"  class="mobile-link block px-8 py-3 text-lg font-display font-bold text-slate-700 hover:text-bgd-blue hover:bg-slate-50 transition-colors">Forfaits</a>
            <a href="portfolio.html" class="mobile-link block px-8 py-3 text-lg font-display font-bold text-slate-700 hover:text-bgd-blue hover:bg-slate-50 transition-colors">Galerie</a>
            <a href="admin.html"     class="mobile-link block px-8 py-3 text-lg font-display font-bold text-slate-700 hover:text-bgd-blue hover:bg-slate-50 transition-colors">Admin</a>
            <div class="px-8 mt-4 pt-4 border-t border-slate-100">
              <a href="forfaits.html#reservation"
                class="flex items-center justify-center w-full py-3 text-sm font-bold uppercase tracking-widest bg-bgd-blue text-white rounded-lg shadow-lg shadow-blue-200 hover:bg-bgd-cyan transition-colors">
                Réserver un créneau
              </a>
            </div>
          </nav>
        </div>
      </div>
    </header>
  `;

  // ── Footer ────────────────────────────────────────────────────────
  const FOOTER_HTML = `
    <footer class="bg-white py-16">
      <div class="max-w-[1400px] mx-auto px-6 lg:px-12 flex flex-col md:flex-row justify-between items-center gap-10 border-t border-slate-100 pt-16">
        <a href="index.html" class="opacity-80 hover:opacity-100 transition-opacity">
          <img src="images/logo-landscape-bg.png" alt="BGD Clean Logo" class="h-14 md:h-20 w-auto object-contain">
        </a>
        <p class="text-[9px] uppercase tracking-[0.4em] text-slate-400 font-bold text-center md:text-right">
          Est. 2026 • Caen Normandie • Expertise Detailing
        </p>
      </div>
    </footer>
  `;

  // ── Injection ─────────────────────────────────────────────────────
  const headerRoot = document.getElementById("header-root");
  const footerRoot = document.getElementById("footer-root");

  if (headerRoot) headerRoot.innerHTML = HEADER_HTML;
  if (footerRoot) footerRoot.innerHTML = FOOTER_HTML;

})();
