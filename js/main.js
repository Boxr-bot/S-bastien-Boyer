// ===== Annonce en pop-up =====
// Aucune annonce en cours : ANNONCE = null.
// Pour en afficher une, remplacer null par un objet comme celui-ci :
// {
//   id: 'fermeture-AAAA-MM-JJ',      // identifiant unique de l'annonce
//   debut: 'AAAA-MM-JJ',             // premier jour d'affichage
//   fin: 'AAAA-MM-JJ',               // dernier jour d'affichage (disparaît ensuite tout seul)
//   titre: 'Fermeture exceptionnelle',
//   date: 'Samedi 12 décembre',
//   texte: 'La ferme sera exceptionnellement fermée le …'
// }
var ANNONCE = null;

(function () {
  if (!ANNONCE) return;
  var now = new Date();
  var start = new Date(ANNONCE.debut + 'T00:00:00');
  var end = new Date(ANNONCE.fin + 'T23:59:59');
  if (now < start || now > end) return;
  try { if (sessionStorage.getItem('annonce-vue') === ANNONCE.id) return; } catch (e) {}

  var box = document.createElement('div');
  box.className = 'popup';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-labelledby', 'popup-titre');
  box.innerHTML =
    '<div class="popup-card">' +
      '<button class="popup-close" aria-label="Fermer">×</button>' +
      '<div class="popup-icon" aria-hidden="true">⚠️</div>' +
      '<p><strong>' + ANNONCE.date + '</strong></p>' +
      '<h2 id="popup-titre">' + ANNONCE.titre + '</h2>' +
      '<p>' + ANNONCE.texte + '</p>' +
      '<div class="actions">' +
        '<button class="btn btn-primary popup-ok">J\'ai compris</button>' +
        '<a class="btn btn-outline" href="tel:+33650515836">📞 Appelez-moi</a>' +
      '</div>' +
    '</div>';

  function close() {
    box.remove();
    document.removeEventListener('keydown', onKey);
    try { sessionStorage.setItem('annonce-vue', ANNONCE.id); } catch (e) {}
  }
  function onKey(e) { if (e.key === 'Escape') close(); }

  box.addEventListener('click', function (e) {
    if (e.target === box || e.target.closest('.popup-close, .popup-ok')) close();
  });
  document.addEventListener('keydown', onKey);
  document.body.appendChild(box);
  box.querySelector('.popup-ok').focus();
})();

// Blocs datés : visibles seulement entre data-debut et data-fin (AAAA-MM-JJ, les deux facultatifs)
(function () {
  var now = new Date();
  document.querySelectorAll('[data-debut], [data-fin]').forEach(function (el) {
    var d = el.dataset.debut, f = el.dataset.fin;
    el.hidden = !!((d && now < new Date(d + 'T00:00:00')) || (f && now > new Date(f + 'T23:59:59')));
  });
})();

// Menu mobile + lien actif + année du pied de page
(function () {
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.querySelector('.main-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // Cloudflare affiche les adresses sans « .html » : on compare donc sans l'extension
  var nom = function (p) { return p.split('/').pop().replace(/\.html$/, '') || 'index'; };
  var page = nom(location.pathname);
  document.querySelectorAll('.main-nav a[href]').forEach(function (a) {
    if (nom(a.getAttribute('href')) === page) a.setAttribute('aria-current', 'page');
  });

  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  // Filtres génériques : <div class="filters" data-target="#liste"> + <button data-filter="x">
  // Les éléments filtrés portent data-cat="x y".
  document.querySelectorAll('.filters').forEach(function (bar) {
    var target = document.querySelector(bar.getAttribute('data-target'));
    if (!target) return;
    bar.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-filter]');
      if (!btn) return;
      bar.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
      var f = btn.getAttribute('data-filter');
      target.querySelectorAll('[data-cat]').forEach(function (el) {
        el.hidden = !(f === 'tout' || el.getAttribute('data-cat').split(' ').indexOf(f) !== -1);
      });
    });
  });
})();
