/* Boutique CA Technology — rendu depuis window.SHOP_DATA (produits-data.js).
   Une seule source de verite : la page d'edition ecrit ce fichier,
   la boutique l'affiche. Ne pas dupliquer les donnees ailleurs. */
(function(){
  var WA = '2290167463864';

  function esc(s){
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function waLink(txt){
    return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(txt);
  }

  window.shopHTML = function(){
    var DATA = (window.SHOP_DATA && window.SHOP_DATA.products) || [];
    var UPDATED = (window.SHOP_DATA && window.SHOP_DATA.updated) || '';
    var N = DATA.length, M = 0, i, p;
    for(i = 0; i < N; i++) M += DATA[i].photos.length;

    /* pastilles par categorie, ordre d'apparition */
    var chips = '<button class="pr-chip is-active" type="button" data-filter="all">Tous les produits<span>' + N + '</span></button>';
    var ids = [], id;
    for(i = 0; i < N; i++){ id = DATA[i].id; if(ids.indexOf(id) === -1) ids.push(id); }
    /* titre de categorie = champ cat du premier produit */
    function dateFr(s){
      var m = /^(\d{4})-(\d{2})-(\d{2})[ ](\d{2}):(\d{2})/.exec(s || '');
      if(!m) return '';
      return m[3] + '/' + m[2] + '/' + m[1] + ' à ' + m[4] + 'h' + m[5];
    }
    var dateLine = dateFr(UPDATED) ?
      '<p style="font-size:.75rem;color:var(--muted);margin-top:6px">Catalogue du ' + esc(dateFr(UPDATED)) + '</p>' : '';
    function catTitle(id){
      for(var k = 0; k < N; k++) if(DATA[k].id === id) return DATA[k].cat;
      return id;
    }
    function catCount(id){
      var n = 0;
      for(var k = 0; k < N; k++) if(DATA[k].id === id) n++;
      return n;
    }
    for(i = 0; i < ids.length; i++){
      chips += '<button class="pr-chip" type="button" data-filter="' + esc(ids[i]) + '">' +
        esc(catTitle(ids[i])) + '<span>' + catCount(ids[i]) + '</span></button>';
    }

    var cards = '';
    for(i = 0; i < N; i++){
      p = DATA[i];
      var name = (p.name && String(p.name).trim()) ? p.name : p.cat;
      var nph = p.photos.length;
      var badge = nph > 1 ? '<span class="pr-card-badge">' + nph + ' photo' + (nph > 1 ? 's' : '') + '</span>' : '';
      var label = 'Agrandir : ' + name + ' (' + nph + ' photo' + (nph > 1 ? 's' : '') + ')';
      cards += '<article class="pr-card" data-cat="' + esc(p.id) + '" data-name="' +
        esc((p.cat + ' ' + name + ' ' + p.desc).toLowerCase()) + '">' +
        '<button class="pr-card-media" type="button" data-p="' + esc(p.id) + '|' + p.n + '" aria-label="' + esc(label) + '">' +
        '<img src="' + esc(p.photos[0]) + '" alt="' + esc(name) + '" width="900" height="900" loading="lazy" decoding="async">' + badge +
        '</button>' +
        '<div class="pr-card-body">' +
        '<span class="pr-card-cat">' + esc(p.cat) + '</span>' +
        '<h3 class="pr-card-name">' + esc(name) + '</h3>' +
        '<p class="pr-card-desc">' + esc(p.desc) + '</p>' +
        '<div class="pr-card-foot"><span class="pr-card-price">' + esc(p.price) + '</span>' +
        '<button class="pr-card-ask" type="button" data-p="' + esc(p.id) + '|' + p.n + '">Demander</button></div>' +
        '</div></article>';
    }

    return '' +
    '<div class="pr-shop" id="boutique">' +
      '<div class="pr-shop-head"><div>' +
        '<p class="pr-shop-eyebrow">Boutique en stock</p>' +
        '<h2 class="pr-shop-title">' + N + ' produits · ' + M + ' photos</h2>' +
        '<p class="pr-shop-sub">Une seule fiche par produit : la photo en haut, les détails et le prix indicatif en bas. ' +
        'Cliquez sur l\u2019image pour l\u2019agrandir et faire défiler les autres photos du même produit avec les flèches. ' +
        'Prix indicatifs, confirmés après vérification du stock.</p>' + dateLine +
      '</div>' +
      '<a class="pr-shop-wa" href="' + waLink('Bonjour CA Technology, je cherche un produit pour mon ordinateur.') + '" target="_blank" rel="noopener">Demander un prix</a></div>' +
      '<div class="pr-tools"><div class="pr-search">' +
        '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/></svg>' +
        '<input id="prSearch" type="search" placeholder="Rechercher : disque, RAM, RJ45, souris..." aria-label="Rechercher un produit" autocomplete="off">' +
      '</div><div class="pr-chips" id="prChips">' + chips + '</div></div>' +
      '<div class="pr-toolbar"><p class="pr-result" id="prResult" role="status">' + N + ' produits</p>' +
      '<button class="pr-toggle-all" id="prToggleAll" type="button">Réduire &#9650;</button></div>' +
      '<div class="pr-cards" id="prCards">' + cards + '</div>' +
      '<p class="pr-empty" id="prEmpty" hidden>Aucun produit ne correspond. Écrivez-nous sur WhatsApp, nous avons peut-être ce qu\u2019il vous faut en stock.</p>' +
      '<div class="pr-toast" id="prToast" role="status" aria-live="polite"></div>' +
    '</div>';
  };
})();
