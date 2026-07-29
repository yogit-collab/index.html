/* ==========================================================================
   HEADER
   1. Transparent au-dessus du hero → blanc dès qu'on le dépasse
   2. Menu mobile plein écran
   3. Recherche plein écran
   ========================================================================== */

(function () {
  'use strict';

  var header = document.querySelector('[data-header]');
  if (!header) return;

  /* ------------------------------------------------------------------
     1. ÉTAT AU SCROLL
     Le header reste transparent tant que le hero occupe l'écran ; passé
     ce point, il devient blanc. Sans hero, il bascule dès les 1ers pixels.
     ------------------------------------------------------------------ */
  var hero = document.querySelector('[data-hero]');
  var threshold = 8;
  var ticking = false;

  function measure() {
    // On bascule un peu avant la fin du hero pour éviter le texte blanc
    // sur fond blanc pendant la transition.
    threshold = hero ? Math.max(hero.offsetHeight - header.offsetHeight, 8) : 8;
  }

  function applyScrollState() {
    header.classList.toggle('is-scrolled', window.scrollY > threshold);
    ticking = false;
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(applyScrollState);
  }

  measure();
  applyScrollState();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () {
    measure();
    applyScrollState();
  });

  /* ------------------------------------------------------------------
     2. OUTILS PARTAGÉS PAR LES DEUX PANNEAUX
     ------------------------------------------------------------------ */
  var openPanel = null; // panneau actuellement ouvert
  var lastFocused = null;

  function lockScroll(locked) {
    document.body.classList.toggle('is-locked', locked);
  }

  function closeAll() {
    if (!openPanel) return;

    openPanel.el.classList.remove('is-open');
    openPanel.el.setAttribute('aria-hidden', 'true');
    if (openPanel.toggle) openPanel.toggle.setAttribute('aria-expanded', 'false');
    if (openPanel.solid) header.classList.remove('is-panel-open');

    openPanel = null;
    lockScroll(false);

    // On rend le focus au bouton qui avait ouvert le panneau
    if (lastFocused) {
      lastFocused.focus();
      lastFocused = null;
    }
  }

  function open(panel) {
    if (openPanel) closeAll();

    lastFocused = document.activeElement;
    panel.el.classList.add('is-open');
    panel.el.setAttribute('aria-hidden', 'false');
    if (panel.toggle) panel.toggle.setAttribute('aria-expanded', 'true');
    if (panel.solid) header.classList.add('is-panel-open');

    openPanel = panel;
    lockScroll(true);

    if (panel.focus) {
      // Laisse la transition démarrer avant de déplacer le focus
      window.setTimeout(function () { panel.focus.focus(); }, 60);
    }
  }

  // Échap ferme n'importe quel panneau
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' || e.key === 'Esc') closeAll();
  });

  /* ------------------------------------------------------------------
     3. MENU MOBILE
     ------------------------------------------------------------------ */
  var menuEl = document.querySelector('[data-mobile-nav]');
  var menuToggle = document.querySelector('[data-menu-toggle]');

  if (menuEl && menuToggle) {
    var menuPanel = { el: menuEl, toggle: menuToggle, solid: true };

    menuToggle.addEventListener('click', function () {
      if (openPanel === menuPanel) closeAll();
      else open(menuPanel);
    });

    // Un clic sur un lien du menu referme le panneau (ancres internes)
    menuEl.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeAll();
    });
  }

  /* ------------------------------------------------------------------
     4. RECHERCHE
     ------------------------------------------------------------------ */
  var searchEl = document.querySelector('[data-search]');
  var searchOpen = document.querySelector('[data-search-open]');
  var searchClose = document.querySelector('[data-search-close]');
  var searchInput = searchEl ? searchEl.querySelector('input') : null;

  if (searchEl && searchOpen) {
    var searchPanel = {
      el: searchEl,
      toggle: searchOpen,
      solid: false,
      focus: searchInput
    };

    searchOpen.addEventListener('click', function () {
      if (openPanel === searchPanel) closeAll();
      else open(searchPanel);
    });

    if (searchClose) searchClose.addEventListener('click', closeAll);

    // Démo : aucune recherche réelle côté serveur
    var searchForm = searchEl.querySelector('form');
    if (searchForm) {
      searchForm.addEventListener('submit', function (e) {
        e.preventDefault();
        closeAll();
      });
    }
  }

  // La navigation vers une ancre ferme tout panneau resté ouvert
  window.addEventListener('hashchange', closeAll);
})();
