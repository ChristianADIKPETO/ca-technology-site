/* ==========================================================================
   CA Technology - script commun aux 15 pages
   - menu mobile, apparitions au scroll (.reveal), lien actif
   - boutons "Demander ce service" -> formulaire de devis (ou page devis.html)
   - statut ouvert/fermé calculé sur l'heure de Cotonou (Africa/Porto-Novo)
   - formulaire de devis -> WhatsApp
   - thème clair/sombre persistant (localStorage)
   - modale aperçu service (catalogue + photo)
   - particules animées du hero (canvas #heroCanvas)
   ========================================================================== */
(function () {
  'use strict';

  var WA = '2290167463864'; /* WhatsApp Business : +229 01 67 46 38 64 */
  var REDUCED = window.matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* ── Année courante (footer) ── */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ── Menu mobile ── */
  var toggle = document.getElementById('menuToggle');
  var nav = document.getElementById('mobileNav') || document.querySelector('.mobile-nav');
  if (nav && !nav.id) nav.id = 'mobileNav';
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open);
      toggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
      document.body.classList.toggle('menu-open', open);
    });
    nav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('menu-open');
      });
    });
  }

  /* ── Apparition des blocs au scroll ── */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !REDUCED) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { observer.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('visible'); });
  }

  /* ── Lien de navigation actif (sections ancres) ── */
  var sections = Array.prototype.slice.call(document.querySelectorAll('main section[id]'));
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.desktop-nav a[href^="#"]'));
  if (sections.length && navLinks.length && 'IntersectionObserver' in window) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          navLinks.forEach(function (a) {
            a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id);
          });
        }
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    sections.forEach(function (s) { navObserver.observe(s); });
  }

  /* ── Préremplissage du formulaire via ?service= (depuis une autre page) ── */
  function prefillService(name) {
    var sel = document.getElementById('service');
    if (!sel || !name) return false;
    var found = false;
    Array.prototype.forEach.call(sel.options, function (o) {
      if (o.value === name || o.textContent === name) { sel.value = o.value; found = true; }
    });
    return found;
  }
  try {
    var qs = new URLSearchParams(location.search).get('service');
    if (qs) prefillService(qs);
  } catch (e) { /* URLSearchParams indisponible : sans objet */ }

  /* ── Boutons "Demander ce service" ── */
  document.querySelectorAll('[data-service]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var name = btn.getAttribute('data-service') || '';
      var demande = document.getElementById('demande');
      var sel = document.getElementById('service');
      if (demande) {
        prefillService(name);
        demande.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' });
        setTimeout(function () {
          var msg = document.getElementById('message');
          if (msg) msg.focus({ preventScroll: true });
        }, 650);
      } else {
        /* Page sans formulaire de devis : on y va, service prérempli */
        location.href = 'devis.html?service=' + encodeURIComponent(name);
      }
      if (sel && !demande) prefillService(name);
    });
  });

  /* ── Statut ouvert/fermé — heure de Cotonou (Africa/Porto-Novo) ── */
  (function updateOpenStatus() {
    try {
      var parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Africa/Porto-Novo', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false
      }).formatToParts(new Date());
      var wd = '', hh = 0, mm = 0;
      parts.forEach(function (p) {
        if (p.type === 'weekday') wd = p.value;
        if (p.type === 'hour') hh = parseInt(p.value, 10) % 24;
        if (p.type === 'minute') mm = parseInt(p.value, 10);
      });
      var days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      var day = days[wd];
      var minNow = hh * 60 + mm;
      var isOpen = ((day >= 1 && day <= 6) && (minNow >= 8 * 60) && (minNow < 19 * 60)) ||
                   (day === 0 && (minNow >= 10 * 60) && (minNow < 16 * 60));
      var badge = document.getElementById('openBadge');
      var label = document.getElementById('openLabel');
      if (badge && label) {
        badge.className = 'open-badge ' + (isOpen ? 'is-open' : 'is-closed');
        badge.style.display = 'inline-flex';
        badge.style.visibility = 'visible';
        badge.style.opacity = '1';
        label.textContent = isOpen ? 'Ouvert' : 'Fermé';
        badge.title = isOpen
          ? 'Ouvert maintenant — Lun–Sam 08h00–19h00, Dim 10h00–16h00 (heure de Cotonou)'
          : 'Fermé — Lun–Sam 08h00–19h00, Dim 10h00–16h00 (heure de Cotonou)';
      }
    } catch (e) { /* statut indisponible : on masque proprement le badge */ }
    setTimeout(updateOpenStatus, 60000);
  })();

  /* ── Formulaire de devis → WhatsApp ── */
  var qf = document.getElementById('quoteForm');
  if (qf) {
    qf.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!this.reportValidity()) return;
      var d = new FormData(this);
      var text = ['Bonjour CA Technology, ', '',
        "Je m'appelle " + d.get('name') + '.',
        'Telephone : ' + d.get('phone'),
        'Service : ' + d.get('service'), '',
        'Besoin : ' + d.get('message')].join('\n');
      var fs = document.getElementById('formStatus');
      if (fs) fs.style.display = 'block';
      window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
    });
  }

  /* ── Thème clair/sombre ── */
  var themeBtn = document.getElementById('themeBtn');
  if (themeBtn) {
    var root = document.documentElement;
    var metaTheme = document.querySelector('meta[name="theme-color"]');
    var ICON_MOON = '<svg class="icon" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
    var ICON_SUN = '<svg class="icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>';
    function applyTheme(t) {
      root.setAttribute('data-theme', t);
      try { localStorage.setItem('theme', t); } catch (e) { /* stockage indisponible */ }
      var isDark = t === 'dark';
      themeBtn.innerHTML = isDark ? ICON_SUN : ICON_MOON;
      themeBtn.setAttribute('aria-label', isDark ? 'Passer en mode clair' : 'Passer en mode sombre');
      themeBtn.title = isDark ? 'Mode clair' : 'Mode sombre';
      if (metaTheme) metaTheme.setAttribute('content', isDark ? '#0d1117' : '#0a2352');
    }
    function currentIsDark() {
      var a = root.getAttribute('data-theme');
      if (a === 'dark') return true;
      if (a === 'light') return false;
      return window.matchMedia('(prefers-color-scheme:dark)').matches;
    }
    var stored = null;
    try { stored = localStorage.getItem('theme'); } catch (e) { /* ignore */ }
    if (stored) applyTheme(stored);
    else themeBtn.innerHTML = currentIsDark() ? ICON_SUN : ICON_MOON;
    themeBtn.addEventListener('click', function () { applyTheme(currentIsDark() ? 'light' : 'dark'); });
  }

  /* ── Bouton Partager ── */
  var shareBtn = document.getElementById('shareBtn');
  if (shareBtn && navigator.share) {
    shareBtn.addEventListener('click', function () {
      navigator.share({
        title: 'CA Technology',
        text: 'Technicien informatique à Cotonou — maintenance, dépannage, solutions numériques.',
        url: location.href
      });
    });
  } else if (shareBtn) {
    shareBtn.style.display = 'none';
  }

  /* ── Modale aperçu service (catalogue + photo) ── */
  (function () {
    var modal = document.getElementById('svcModal');
    if (!modal) return;
    var mImg = modal.querySelector('.svc-modal-img');
    var mTitle = modal.querySelector('.svc-modal-body h2');
    var mDesc = modal.querySelector('.svc-modal-body p');
    var mPrice = modal.querySelector('.svc-modal-price');
    var catBox = modal.querySelector('.svc-modal-catalog');
    var closeBtn = modal.querySelector('.svc-modal-close');
    function openCatalog(card) {
      if (!card) return;
      if (mImg) mImg.src = card.getAttribute('data-img') || '';
      if (mTitle) mTitle.textContent = card.getAttribute('data-title') || '';
      if (mDesc) mDesc.textContent = card.getAttribute('data-desc') || '';
      if (mPrice) {
        mPrice.textContent = card.getAttribute('data-price') || '';
        mPrice.style.display = card.getAttribute('data-price') ? 'inline-block' : 'none';
      }
      if (catBox) {
        var hiddenCat = card.querySelector('.service-catalogue');
        catBox.innerHTML = hiddenCat
          ? '<h4 style="margin:16px 0 8px;font-family:Sora;font-size:.92rem;color:var(--navy)">Catalogue &amp; prix</h4>' + hiddenCat.innerHTML
          : '';
        catBox.style.display = 'block';
      }
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }
    function openImage(card) {
      if (!card) return;
      if (mImg) mImg.src = card.getAttribute('data-img') || '';
      if (mTitle) mTitle.textContent = card.getAttribute('data-title') || '';
      if (mDesc) mDesc.textContent = card.getAttribute('data-desc') || '';
      if (mPrice) mPrice.style.display = 'none';
      if (catBox) { catBox.style.display = 'none'; catBox.innerHTML = ''; }
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }
    function close() {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }
    function init() {
      document.querySelectorAll('[data-catalog-open]').forEach(function (btn) {
        btn.addEventListener('click', function (e) {
          e.preventDefault();
          e.stopPropagation();
          openCatalog(btn.closest('.service-card'));
        });
      });
      document.querySelectorAll('.service-img-wrap').forEach(function (w) {
        w.addEventListener('click', function () { openImage(w.closest('.service-card')); });
        w.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openImage(w.closest('.service-card')); }
        });
      });
      if (closeBtn) closeBtn.addEventListener('click', close);
      modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && modal.classList.contains('open')) close();
      });
      var cta = modal.querySelector('.svc-modal-cta');
      if (cta) cta.addEventListener('click', function () { close(); });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  })();

  /* ── Particules animées du hero (canvas) ── */
  (function () {
    var canvas = document.getElementById('heroCanvas');
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var host = canvas.parentElement; /* <section class="hero"> */
    if (!host) return;
    var W = 0, H = 0, parts = [], raf = 0, onScreen = true;
    var LINK = 120; /* distance maximale des traits */

    function seed() {
      var n = Math.round(Math.min(90, Math.max(28, (W * H) / 16000)));
      parts = [];
      for (var i = 0; i < n; i++) {
        parts.push({
          x: Math.random() * W,
          y: Math.random() * H,
          vx: (Math.random() - 0.5) * 0.28,
          vy: (Math.random() - 0.5) * 0.28,
          r: Math.random() * 1.5 + 0.7
        });
      }
    }
    function size() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = host.clientWidth;
      H = host.clientHeight;
      if (!W || !H) return;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = W + 'px';
      canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    }
    function paint(move) {
      ctx.clearRect(0, 0, W, H);
      var i, j, p, q, dx, dy, d, a;
      for (i = 0; i < parts.length; i++) {
        p = parts[i];
        if (move) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0) p.x = W; else if (p.x > W) p.x = 0;
          if (p.y < 0) p.y = H; else if (p.y > H) p.y = 0;
        }
        for (j = i + 1; j < parts.length; j++) {
          q = parts[j];
          dx = p.x - q.x;
          dy = p.y - q.y;
          d = Math.sqrt(dx * dx + dy * dy);
          if (d < LINK) {
            a = (1 - d / LINK) * 0.3;
            ctx.strokeStyle = 'rgba(123,200,255,' + a.toFixed(3) + ')';
            ctx.lineWidth = 0.7;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }
      }
      ctx.fillStyle = 'rgba(205,232,255,.8)';
      for (i = 0; i < parts.length; i++) {
        p = parts[i];
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, 6.2832);
        ctx.fill();
      }
    }
    function frame() {
      paint(true);
      raf = window.requestAnimationFrame(frame);
    }
    function start() {
      if (!raf && onScreen && !document.hidden && !REDUCED && W && H) {
        raf = window.requestAnimationFrame(frame);
      }
    }
    function stop() {
      if (raf) { window.cancelAnimationFrame(raf); raf = 0; }
    }

    size();
    if (W && H) {
      if (REDUCED) paint(false); /* image fixe si mouvement réduit */
      else start();
    }
    window.addEventListener('resize', function () {
      size();
      if (REDUCED && W && H) paint(false);
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        onScreen = entries[0].isIntersecting;
        if (onScreen) start(); else stop();
      }, { threshold: 0 }).observe(canvas);
    }
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop(); else start();
    });
  })();

  /* ── Animation d'ecriture (typewriter) des titres ── */
  function typeSplit(el) {
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    var chars = [];
    nodes.forEach(function (node) {
      var text = node.nodeValue;
      if (!text) return;
      var frag = document.createDocumentFragment();
      for (var i = 0; i < text.length; i++) {
        var span = document.createElement('span');
        span.className = 'type-ch type-hide';
        span.style.color = 'inherit';
        span.textContent = text.charAt(i);
        frag.appendChild(span);
        chars.push(span);
      }
      node.parentNode.replaceChild(frag, node);
    });
    return chars;
  }
  function typePrepare(el) {
    if (!el || el.getAttribute('data-typed')) return null;
    el.setAttribute('data-typed', '1');
    if (REDUCED) return null;
    var chars = typeSplit(el);
    return chars.length ? chars : null;
  }
  function typeRun(el, chars, speed, onDone) {
    if (!chars || !chars.length) { if (onDone) onDone(); return; }
    var cursor = document.createElement('span');
    cursor.className = 'type-cursor';
    cursor.setAttribute('aria-hidden', 'true');
    el.appendChild(cursor);
    var i = 0;
    var timer = setInterval(function () {
      if (i >= chars.length) {
        clearInterval(timer);
        if (cursor.parentNode) cursor.parentNode.removeChild(cursor);
        if (onDone) onDone();
        return;
      }
      chars[i].classList.remove('type-hide');
      i++;
    }, speed);
  }
  var heroH1 = document.querySelector('.hero h1');
  var heroLead = document.querySelector('.hero-lead');
  var h1Chars = typePrepare(heroH1);
  var leadChars = typePrepare(heroLead);
  if (h1Chars) {
    setTimeout(function () {
      typeRun(heroH1, h1Chars, 42, function () { typeRun(heroLead, leadChars, 8); });
    }, 400);
  } else if (leadChars) {
    typeRun(heroLead, leadChars, 8);
  }
  var secTitles = document.querySelectorAll('.section-title');
  if (secTitles.length && 'IntersectionObserver' in window) {
    var typeObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          typeObs.unobserve(en.target);
          var tChars = typePrepare(en.target);
          if (tChars) typeRun(en.target, tChars, 16);
        }
      });
    }, { threshold: 0.35 });
    secTitles.forEach(function (t) { typeObs.observe(t); });
  }

  /* ── Carte photo 3D : inclinaison au survol souris ── */
  var heroMedia = document.querySelector('.hero-media--ref');
  var heroTilt = heroMedia && heroMedia.querySelector('.hero-tilt');
  if (heroTilt && !REDUCED) {
    heroMedia.addEventListener('mousemove', function (e) {
      var r = heroMedia.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      heroTilt.style.transform = 'rotateX(' + (5 - py * 12).toFixed(2) + 'deg) rotateY(' + (-9 + px * 16).toFixed(2) + 'deg)';
    });
    heroMedia.addEventListener('mouseleave', function () {
      heroTilt.style.transform = '';
    });
  }

})();
