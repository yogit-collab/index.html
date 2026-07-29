/* ==========================================================================
   MAIN — Détails d'interface
   1. Fondu des images au chargement (+ repli si une image ne charge pas)
   2. Formulaire newsletter (validation côté client, sans back-end)
   3. Année courante dans le footer
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------
     1. IMAGES
     Chaque image arrive en fondu une fois décodée : plus de « pop » brutal.
     Si l'URL distante échoue, on conserve le rectangle gris — dans un design
     aussi épuré, le vide passe pour un choix, pas pour une erreur.
     ------------------------------------------------------------------ */
  var images = document.querySelectorAll('img[data-fade]');

  function markLoaded(img) {
    img.classList.add('is-loaded');
  }

  function markError(img) {
    var frame = img.closest('.media') || img.parentElement;
    if (frame) frame.classList.add('is-error');
  }

  Array.prototype.forEach.call(images, function (img) {
    if (img.complete) {
      // Image déjà en cache : naturalWidth === 0 signale un échec de chargement
      if (img.naturalWidth > 0) markLoaded(img);
      else markError(img);
      return;
    }
    img.addEventListener('load', function () { markLoaded(img); });
    img.addEventListener('error', function () { markError(img); });
  });

  /* ------------------------------------------------------------------
     2. NEWSLETTER
     Démonstration : rien n'est envoyé. Brancher ici l'appel à votre
     service d'e-mailing (fetch vers votre endpoint).
     ------------------------------------------------------------------ */
  var form = document.querySelector('[data-newsletter]');

  if (form) {
    var field = form.querySelector('.field');
    var input = form.querySelector('input[type="email"]');
    var msg = form.querySelector('[data-newsletter-msg]');
    var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    function say(text, state) {
      if (!msg) return;
      msg.textContent = text;
      msg.setAttribute('data-state', state);
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var value = input.value.trim();

      if (!EMAIL.test(value)) {
        field.classList.add('is-invalid');
        say('Veuillez saisir une adresse e-mail valide.', 'error');
        input.focus();
        return;
      }

      field.classList.remove('is-invalid');
      say('Merci. Votre inscription est enregistrée.', 'ok');
      form.reset();
    });

    // Le message d'erreur disparaît dès que l'utilisateur corrige
    input.addEventListener('input', function () {
      if (!field.classList.contains('is-invalid')) return;
      field.classList.remove('is-invalid');
      say('', 'ok');
    });
  }

  /* ------------------------------------------------------------------
     3. ANNÉE COURANTE
     ------------------------------------------------------------------ */
  var year = document.querySelector('[data-year]');
  if (year) year.textContent = String(new Date().getFullYear());
})();
