/* CA Technology — animations inspirées d'Animate UI, en vanilla JS.
   Aucune dépendance, ~3 Ko. Pour retirer : supprimer ce fichier,
   animations.css et les 2 lignes qui les chargent dans les pages. */
(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. Cascade : décalage d'apparition des cartes d'une même grille */
  document.querySelectorAll(
    ".service-grid,.pr-cards,.faq-list,.hero-stats-bar,.trust-strip"
  ).forEach(function (grid) {
    Array.prototype.forEach.call(grid.children, function (el, i) {
      el.style.setProperty("--ca-i", Math.min(i, 8));
    });
  });

  /* 2. Ripple sur les boutons (esprit Animate UI / Motion) */
  if (!reduced) {
    document.addEventListener("pointerdown", function (e) {
      var btn = e.target.closest(
        ".button,.nav-cta,.service-cta,.service-catalog-btn,button[type='submit']"
      );
      if (!btn) return;
      var r = btn.getBoundingClientRect(), d = Math.max(r.width, r.height);
      var s = document.createElement("span");
      s.className = "ca-ripple";
      s.style.width = s.style.height = d + "px";
      s.style.left = e.clientX - r.left - d / 2 + "px";
      s.style.top = e.clientY - r.top - d / 2 + "px";
      btn.appendChild(s);
      setTimeout(function () { s.remove(); }, 650);
    });
  }

  /* 3. Compteurs glissants : chiffres des stats/trust, une seule fois */
  function animateCount(el) {
    var raw = el.textContent.trim();
    var m = raw.match(/^([^\d]*)([\d\s.,]+)(.*)$/);
    if (!m) return;
    var target = parseFloat(m[2].replace(/[\s.]/g, "").replace(",", "."));
    if (!isFinite(target) || target === 0) return;
    var decimals = (m[2].split(",")[1] || "").length;
    var t0 = null, dur = 1200;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      var val = (target * eased).toFixed(decimals).replace(".", ",");
      el.textContent = m[1] + val + m[3];
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = raw;
    }
    requestAnimationFrame(step);
  }
  if (!reduced && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { animateCount(en.target); io.unobserve(en.target); }
      });
    }, { threshold: 0.4 });
    document.querySelectorAll(
      ".hero-stats-bar strong,.hero-stats-bar b,.hsb-item strong,.trust-item strong,[data-count]"
    ).forEach(function (el) { el.classList.add("ca-count"); io.observe(el); });
  }

  /* 4. FAQ fluide : hauteur animée sur details/summary */
  document.querySelectorAll(".faq details,.faq-list details").forEach(function (det) {
    var summary = det.querySelector("summary");
    if (!summary) return;
    var chev = document.createElement("span");
    chev.className = "ca-chev"; chev.textContent = "▾"; chev.setAttribute("aria-hidden", "true");
    summary.appendChild(chev);
    var body = document.createElement("div");
    body.className = "ca-faq-body";
    Array.prototype.slice.call(det.childNodes).forEach(function (n) {
      if (n !== summary) body.appendChild(n);
    });
    det.appendChild(body);
    if (!det.open) body.style.height = "0px";
    summary.addEventListener("click", function (e) {
      if (reduced) return;
      e.preventDefault();
      if (det.open) {
        body.style.height = body.scrollHeight + "px";
        requestAnimationFrame(function () { body.style.height = "0px"; });
        setTimeout(function () { det.open = false; }, 450);
      } else {
        det.open = true;
        body.style.height = "0px";
        requestAnimationFrame(function () {
          body.style.height = body.scrollHeight + "px";
          setTimeout(function () { body.style.height = ""; }, 470);
        });
      }
    });
  });

  /* 5. Toast de confirmation (panier, formulaire…) : window.caToast("…") */
  var toast;
  window.caToast = function (msg) {
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "ca-toast";
      toast.setAttribute("role", "status");
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { toast.classList.remove("show"); }, 3200);
  };
})();
