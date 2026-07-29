/* ==========================================================================
   REVEAL — apparition en fondu au défilement
   --------------------------------------------------------------------------
   Tout élément portant la classe `.reveal` se révèle une fois entré dans le
   champ de vision. Dans un conteneur `[data-reveal-group]`, les enfants
   `.reveal` s'enchaînent avec un léger décalage (effet « cascade »).
   ========================================================================== */

(function () {
  'use strict';

  var STAGGER = 80;   // ms entre deux éléments d'un même groupe
  var MAX_DELAY = 400; // plafond, pour ne jamais faire attendre l'utilisateur

  var items = document.querySelectorAll('.reveal');
  if (!items.length) return;

  function showAll() {
    for (var i = 0; i < items.length; i++) items[i].classList.add('is-visible');
  }

  // Respect du réglage système « réduire les animations »
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Repli si IntersectionObserver n'est pas supporté : tout est visible
  if (reduced || !('IntersectionObserver' in window)) {
    showAll();
    return;
  }

  /* --- Décalage en cascade au sein de chaque groupe --- */
  var groups = document.querySelectorAll('[data-reveal-group]');
  for (var g = 0; g < groups.length; g++) {
    var children = groups[g].querySelectorAll('.reveal');
    for (var c = 0; c < children.length; c++) {
      children[c].style.setProperty(
        '--reveal-delay',
        Math.min(c * STAGGER, MAX_DELAY) + 'ms'
      );
    }
  }

  /* --- Observation --- */
  var pending = Array.prototype.slice.call(items); // éléments pas encore révélés

  function show(el) {
    el.classList.add('is-visible');
    observer.unobserve(el); // une seule fois : pas d'aller-retour au scroll
    var at = pending.indexOf(el);
    if (at > -1) pending.splice(at, 1);
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) show(entry.target);
    });
  }, {
    // Se déclenche quand l'élément est entré d'environ 12 % dans l'écran
    rootMargin: '0px 0px -12% 0px',
    threshold: 0.05
  });

  for (var i = 0; i < items.length; i++) observer.observe(items[i]);

  /* --- Filet de sécurité ---
     IntersectionObserver ne recalcule qu'à intervalles : lors d'un défilement
     très rapide (molette lancée), un élément peut traverser le seuil entre deux
     calculs et ne jamais être notifié. On révèle donc au passage tout élément
     déjà dépassé, pour ne jamais laisser un bloc invisible derrière soi. */
  var sweeping = false;

  function sweep() {
    sweeping = false;
    var line = window.innerHeight * 0.88;
    for (var i = pending.length - 1; i >= 0; i--) {
      if (pending[i].getBoundingClientRect().top < line) show(pending[i]);
    }
    if (!pending.length) window.removeEventListener('scroll', onScroll);
  }

  function onScroll() {
    if (sweeping) return;
    sweeping = true;
    window.requestAnimationFrame(sweep);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
})();
