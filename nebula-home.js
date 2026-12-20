/* Nebula — carrusel destacado en la portada de Jellyfin.
   Se carga desde index.html (ver install/inject-docker.sh). Solo lee la API con la sesión del usuario.
   SOLO carrusel: el tema es CSS puro; aquí no se tocan menús, diálogos, panel ni ajustes del usuario. */
(function () {
  'use strict';
  /* La app de Jellyfin para iOS (WKWebView) puede entrar en un bucle de recargas con el carrusel: en iOS no se carga. */
  if (/iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)) return;
  /* Ajustes: se leen de variables CSS (ponlas en «CSS personalizado», ver README) o de window.NebulaHero.
     Ejemplo:  :root { --nb-hero-count: 10; --nb-hero-source: toprated; --nb-hero-library: "Películas"; } */
  var DEF = {
    count: 8,                 // títulos en el carrusel (0 = sin carrusel)
    interval: 8,              // segundos entre diapositivas (0 = sin autoavance)
    source: 'recent',         // recent | random | toprated | favorites
    types: 'Movie,Series',    // Movie, Series o ambos
    library: '',              // nombre(s) de biblioteca separados por coma; vacío = todas
    days: 120,                // solo añadidos en los últimos N días (source=recent); 0 = sin límite
    unwatched: 1,             // 1 = solo no vistos
    logo: 1,                  // 1 = solo títulos con logo; 0 = también sin logo (muestra el nombre)
    overview: 1, genres: 1, rating: 1,
    buttons: 1,               // botones «Ver ahora» / «Más info»
    play: 1,                  // 1 = «Ver ahora» reproduce directamente
    skip: ''                  // ids de usuario sin carrusel, separados por coma
  };
  var cache = null, cacheKey = null, cacheAt = 0;

  function cfg() {
    var c = {}, st = getComputedStyle(document.documentElement), ext = window.NebulaHero || {};
    Object.keys(DEF).forEach(function (k) {
      var v = ext[k] != null ? String(ext[k]) : st.getPropertyValue('--nb-hero-' + k).trim().replace(/^["']|["']$/g, '');
      if (v === '') { c[k] = DEF[k]; return; }
      c[k] = typeof DEF[k] === 'number' ? (parseFloat(v) || 0) : v;
    });
    return c;
  }

  function api() { return window.ApiClient; }
  // Sin carrusel: usuarios de --nb-hero-skip y quien desactivó el CSS del servidor en sus ajustes (saldría sin estilos)
  function excluido(c) {
    var uid = api().getCurrentUserId(), limpio = function (x) { return String(x).replace(/[-\s]/g, '').toLowerCase(); };
    try { if (localStorage.getItem(uid + '-disableCustomCss') === 'true') return true; } catch (e) {}
    return c.skip.split(',').map(limpio).indexOf(limpio(uid)) >= 0;
  }
  function enHome() { if (/[?&]tab=[1-9]/.test(location.hash)) return false; return /^#\/home(\.html)?(\?|$)/.test(location.hash) || location.hash === '' || location.hash === '#/'; }

  function img(id, tipo, extra) {
    return api().getUrl('Items/' + id + '/Images/' + tipo + (extra || ''), { quality: 90, maxWidth: tipo === 'Logo' ? 700 : (window.innerWidth <= 800 ? 1280 : 1920) });
  }

  function bibliotecas(c, uid) {
    if (!c.library) return Promise.resolve([null]);
    var want = c.library.split(',').map(function (x) { return x.trim().toLowerCase(); });
    return api().getJSON(api().getUrl('Users/' + uid + '/Views')).then(function (r) {
      var ids = (r.Items || []).filter(function (v) { return want.indexOf((v.Name || '').toLowerCase()) >= 0; }).map(function (v) { return v.Id; });
      if (!ids.length) console.warn('[NebulaHero] no encuentro la biblioteca', c.library);
      return ids.length ? ids : [null];
    });
  }

  // nota para «toprated»: media de público y crítica; sin nota de crítica (títulos con pocos votos) penaliza
  function nota(i) { var p = i.CommunityRating || 0; return i.CriticRating ? (p + i.CriticRating / 10) / 2 : p - 2; }

  function cargar(c) {
    var a = api(), uid = a.getCurrentUserId(), key = uid + JSON.stringify(c);
    if (cache && cacheKey === key && Date.now() - cacheAt < 10 * 60 * 1000) return Promise.resolve(cache);
    var orden = { recent: 'DateCreated', toprated: 'CommunityRating', random: 'Random', favorites: 'Random' }[c.source] || 'DateCreated';
    var desde = c.source === 'recent' && c.days > 0 ? Date.now() - c.days * 864e5 : 0;
    return bibliotecas(c, uid).then(function (libs) {
      return Promise.all(libs.map(function (lib) {
        var q = {
          Recursive: true, IncludeItemTypes: c.types, ImageTypes: c.logo ? 'Backdrop,Logo' : 'Backdrop',
          Fields: 'ProviderIds,Overview,Genres,ProductionYear,CommunityRating,CriticRating,OfficialRating,RunTimeTicks,DateCreated,ChildCount,ImageTags,BackdropImageTags,UserData',
          HasOverview: true, Limit: c.source === 'toprated' ? 150 : 60, SortBy: orden, SortOrder: 'Descending'
        };
        if (c.unwatched) q.IsPlayed = false;
        if (c.source === 'favorites') q.IsFavorite = true;
        if (lib) q.ParentId = lib;
        return a.getJSON(a.getUrl('Users/' + uid + '/Items', q)).then(function (r) { return r.Items || []; });
      }));
    }).then(function (listas) {
      var items = [].concat.apply([], listas).filter(function (i) {
        if (desde && i.DateCreated && Date.parse(i.DateCreated) < desde) return false;
        return i.BackdropImageTags && i.BackdropImageTags.length && (!c.logo || (i.ImageTags && i.ImageTags.Logo));
      });
      // recent: mezcla priorizando nota alta; toprated: por nota; random/favorites: al azar
      if (c.source === 'toprated') items.sort(function (x, y) { return nota(y) - nota(x); });
      else if (c.source === 'recent') { items.forEach(function (i) { i._p = (i.CommunityRating || 0) + Math.random() * 3; }); items.sort(function (x, y) { return y._p - x._p; }); }
      else items.sort(function () { return Math.random() - .5; });
      // el mismo título en dos bibliotecas (HD y 4K) sale una sola vez
      var vistos = {};
      items = items.filter(function (i) {
        var pid = i.ProviderIds || {}, k = i.Type + '|' + (pid.Tmdb || pid.tmdb || i.Name + '|' + i.ProductionYear);
        return vistos[k] ? false : (vistos[k] = true);
      });
      cache = items.slice(0, Math.max(1, c.count)); cacheKey = key; cacheAt = Date.now();
      return cache;
    });
  }

  function dur(t) { if (!t) return ''; var m = Math.round(t / 6e8); return m >= 60 ? Math.floor(m / 60) + ' h ' + (m % 60) + ' min' : m + ' min'; }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function construir(items, c) {
    var sid = api().serverId();
    var el = document.createElement('section');
    el.className = 'nbHero';
    el.innerHTML =
      '<div class="nbHero-slides">' + items.map(function (i, n) {
        var meta = [i.ProductionYear, i.Type === 'Series' ? (i.ChildCount ? i.ChildCount + (i.ChildCount === 1 ? ' temporada' : ' temporadas') : 'Serie') : dur(i.RunTimeTicks), i.OfficialRating]
          .filter(Boolean).map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('');
        if (c.rating && i.CommunityRating) meta += '<span class="nbHero-star">★ ' + i.CommunityRating.toFixed(1) + '</span>';
        var gen = (c.genres ? i.Genres || [] : []).slice(0, 3).map(function (g) { return '<span class="nbHero-chip">' + esc(g) + '</span>'; }).join('');
        var url = '#/details?id=' + i.Id + '&serverId=' + sid;
        return '<article class="nbHero-slide' + (n === 0 ? ' is-active' : '') + '" data-i="' + n + '">' +
          '<div class="nbHero-bg" data-bg="' + esc(img(i.Id, 'Backdrop', '/0')) + '"></div>' +
          '<div class="nbHero-shade"></div>' +
          '<div class="nbHero-body">' +
            (i.ImageTags && i.ImageTags.Logo ? '<img class="nbHero-logo" alt="' + esc(i.Name) + '" data-src="' + esc(img(i.Id, 'Logo')) + '">' : '<h2 class="nbHero-title">' + esc(i.Name) + '</h2>') +
            '<div class="nbHero-meta">' + meta + '</div>' +
            '<div class="nbHero-genres">' + gen + '</div>' +
            (c.overview ? '<p class="nbHero-overview">' + esc(i.Overview) + '</p>' : '') +
            (!c.buttons ? '' : '<div class="nbHero-actions">' +
              '<a class="nbHero-btn nbHero-btn--main" data-play="' + i.Id + '" href="' + url + '"><span class="material-icons">play_arrow</span>Ver ahora</a>' +
              '<a class="nbHero-btn" href="' + url + '"><span class="material-icons">info_outline</span>Más info</a>' +
            '</div>') +
          '</div></article>';
      }).join('') + '</div>' +
      '<button type="button" tabindex="-1" class="nbHero-nav nbHero-prev" aria-label="Anterior"><span class="material-icons">chevron_left</span></button>' +
      '<button type="button" tabindex="-1" class="nbHero-nav nbHero-next" aria-label="Siguiente"><span class="material-icons">chevron_right</span></button>' +
      '<div class="nbHero-dots">' + items.map(function (_, n) { return '<button type="button" tabindex="-1" class="nbHero-dot' + (n === 0 ? ' is-active' : '') + '" data-i="' + n + '" aria-label="Ir a ' + (n + 1) + '"><i></i></button>'; }).join('') + '</div>';

    var actual = 0, timer = null, slides = el.querySelectorAll('.nbHero-slide'), dots = el.querySelectorAll('.nbHero-dot');
    // las imágenes se piden al llegar a cada título (y la del siguiente), no todas de golpe
    function pedir(n) {
      var s = slides[(n + slides.length) % slides.length], bg = s.querySelector('[data-bg]'), lg = s.querySelector('[data-src]');
      if (bg) { bg.style.backgroundImage = 'url("' + bg.getAttribute('data-bg') + '")'; bg.removeAttribute('data-bg'); }
      if (lg) { lg.src = lg.getAttribute('data-src'); lg.removeAttribute('data-src'); }
    }
    function ir(n) {
      n = (n + slides.length) % slides.length;
      slides[actual].classList.remove('is-active'); dots[actual].classList.remove('is-active');
      actual = n; pedir(n); pedir(n + 1);
      slides[actual].classList.add('is-active');
      dots[actual].classList.remove('is-active'); void dots[actual].offsetWidth; dots[actual].classList.add('is-active');
    }
    var INTERVALO = c.interval * 1000;
    if (!INTERVALO) el.classList.add('is-static');
    function play() { stop(); if (!INTERVALO) return; timer = setInterval(function () { if (!document.body.contains(el)) stop(); else if (!document.hidden && el.offsetParent) ir(actual + 1); }, INTERVALO);
      el.classList.remove('is-paused'); dots[actual].classList.remove('is-active'); void dots[actual].offsetWidth; dots[actual].classList.add('is-active'); }
    function stop() { if (timer) clearInterval(timer); timer = null; }
    el.querySelector('.nbHero-prev').onclick = function () { ir(actual - 1); play(); };
    el.querySelector('.nbHero-next').onclick = function () { ir(actual + 1); play(); };
    dots.forEach(function (d) { d.onclick = function () { ir(+d.dataset.i); play(); }; });
    function pausa() { stop(); el.classList.add('is-paused'); }
    // en táctil el navegador simula «mouseenter» al tocar y el carrusel se quedaba parado: solo con ratón de verdad
    if (window.matchMedia && matchMedia('(hover: hover)').matches) { el.addEventListener('mouseenter', pausa); el.addEventListener('mouseleave', play); }
    // con mando o teclado no se cambia de título mientras el foco está en sus botones
    el.addEventListener('focusin', pausa); el.addEventListener('focusout', play);
    var x0 = null;
    el.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    el.addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) { ir(actual + (dx < 0 ? 1 : -1)); play(); } x0 = null; });
    if (c.play) el.querySelectorAll('[data-play]').forEach(function (b) { b.addEventListener('click', function () { try { sessionStorage.setItem('nbAutoplay', b.dataset.play); } catch (e) {} }); });
    el.style.setProperty('--nb-int', INTERVALO + 'ms');
    pedir(0); pedir(1);
    play();
    return el;
  }

  var montando = false, fuera = null;   // fuera: usuario ya comprobado como excluido
  function montar() {
    if (!enHome() || !api() || !api().getCurrentUserId || !api().getCurrentUserId()) return;
    var page = document.querySelector('.homePage:not(.hide)');
    var cont = page && page.querySelector('.homeSectionsContainer');
    if (!cont || page.querySelector('.nbHero') || montando || fuera === api().getCurrentUserId()) return;
    var c = cfg();
    if (c.count <= 0) return;
    if (excluido(c)) { fuera = api().getCurrentUserId(); return; }
    montando = true;
    cargar(c).then(function (items) {
      montando = false;
      if (!items.length || page.querySelector('.nbHero')) return;
      cont.parentNode.insertBefore(construir(items, c), cont);
    }).catch(function (e) { montando = false; console.warn('[NebulaHero]', e); });
  }

  // «Ver ahora»: al llegar a la ficha pulsa su botón de reproducir una sola vez
  function autoplay() {
    var id; try { id = sessionStorage.getItem('nbAutoplay'); } catch (e) { return; }
    if (!id || location.hash.indexOf('id=' + id) < 0) return;
    var b = document.querySelector('.itemDetailPage:not(.hide) .mainDetailButtons .btnPlay:not(.hide)');
    if (!b) return;
    try { sessionStorage.removeItem('nbAutoplay'); } catch (e) {}
    setTimeout(function () { b.click(); }, 350);
  }

  var pend = false;
  new MutationObserver(function () {
    if (pend) return; pend = true;
    // en segundo plano no hay fotogramas (rAF congelado): usamos un temporizador
    (document.hidden ? function (f) { setTimeout(f, 50); } : requestAnimationFrame)(function () { pend = false; if (enHome()) montar(); else autoplay(); });
  }).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener('hashchange', montar);
})();
