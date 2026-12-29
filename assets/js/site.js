(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isHome = document.body.classList.contains('is-home');

  // Menü: kaydırınca sabit kalır; anasayfada üst şerit gizlenir, menü koyu yeşile döner
  var chrome = $('.bc-chrome'), head = $('.bc-head'), top = $('.bc-top');
  function onScroll() {
    var y = window.scrollY > 30;
    if (head) head.classList.toggle('stuck', y);
    if (isHome && chrome) {
      chrome.classList.toggle('scrolled', y);
      chrome.style.transform = y && top ? 'translateY(-' + top.offsetHeight + 'px)' : '';
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  // Telefon menüsü
  var burger = $('.bc-burger'), menu = $('.bc-menu');
  function closeMenu() { menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); if (head) head.classList.remove('open'); }
  if (burger && menu) {
    burger.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (head) head.classList.toggle('open', open);
    });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', closeMenu); });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && menu.classList.contains('open')) { closeMenu(); burger.focus(); } });
  }

  // Açılış galerisi
  var imgs = $$('.hero-img'), dots = $$('[data-dot]'), num = $('#hero-num'), i = 0, ht;
  function load(k) {
    var im = imgs[k]; if (!im || !im.dataset.src) return;
    [].forEach.call(im.parentNode.querySelectorAll('source[data-srcset]'), function (so) { so.srcset = so.dataset.srcset; so.removeAttribute('data-srcset'); });
    if (im.dataset.srcset) { im.srcset = im.dataset.srcset; im.removeAttribute('data-srcset'); }
    im.src = im.dataset.src; im.removeAttribute('data-src');
  }
  function show(n) {
    if (!imgs.length) return;
    i = (n + imgs.length) % imgs.length;
    load(i); load((i + 1) % imgs.length);
    imgs.forEach(function (im, k) { im.classList.toggle('on', k === i); });
    dots.forEach(function (d, k) { d.setAttribute('aria-current', k === i ? 'true' : 'false'); });
    if (num) num.textContent = String(i + 1).padStart(2, '0');
  }
  function startHero() { clearInterval(ht); if (!reduce) ht = setInterval(function () { show(i + 1); }, 4500); }
  if (imgs.length) { show(0); startHero(); }
  dots.forEach(function (d) { d.addEventListener('click', function () { show(+d.getAttribute('data-dot')); startHero(); }); });

  // Çalışma alanları: kesintisiz dönen şerit (üzerine gelince durur, sürüklenebilir, oklarla kaydırılır)
  var mq = $('[data-marquee]'), nudge = function () {};
  if (mq) {
    var tk = mq.firstElementChild, cards = tk.children, n = cards.length / 2, x = 0, half = 1, step = 1,
        paused = false, drag = null, moved = false, anim = null, last = 0;
    var measure = function () { half = Math.abs(cards[n].offsetLeft - cards[0].offsetLeft) || 1; step = Math.abs(cards[1].offsetLeft - cards[0].offsetLeft) || 1; };
    var wrap = function () { while (x <= -half) x += half; while (x > 0) x -= half; };
    measure(); window.addEventListener('resize', measure);
    window.addEventListener('load', measure);
    nudge = function (dir) {
      wrap();
      if (dir > 0 && x + step > 0) x -= half;
      if (dir < 0 && x - step <= -half) x += half;
      anim = { from: x, to: x + dir * step, t0: performance.now() };
    };
    var frame = function (t) {
      var dt = last ? Math.min(t - last, 50) : 16; last = t;
      if (anim) {
        var p = Math.min((t - anim.t0) / 650, 1), ez = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        x = anim.from + (anim.to - anim.from) * ez;
        if (p >= 1) anim = null;
      } else {
        if (!paused && !drag && !reduce) x -= dt * 0.05;
        wrap();
      }
      tk.style.transform = 'translate3d(' + x + 'px,0,0)';
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    mq.addEventListener('mouseenter', function () { paused = true; });
    mq.addEventListener('mouseleave', function () { paused = false; });
    mq.addEventListener('focusin', function () { paused = true; });
    mq.addEventListener('focusout', function () { paused = false; });
    mq.addEventListener('pointerdown', function (ev) {
      if (ev.button !== 0) return;
      anim = null; drag = { x0: ev.clientX, xs: x }; moved = false;
    });
    window.addEventListener('pointermove', function (ev) {
      if (!drag) return;
      var dx = ev.clientX - drag.x0;
      if (Math.abs(dx) > 6) { moved = true; mq.classList.add('drag'); }
      if (moved) { x = drag.xs + dx; }
    });
    var end = function () { if (drag) { drag = null; mq.classList.remove('drag'); wrap(); } };
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    mq.addEventListener('click', function (ev) { if (moved) { ev.preventDefault(); ev.stopPropagation(); moved = false; } }, true);
    mq.addEventListener('dragstart', function (ev) { ev.preventDefault(); });
  }

  // Odak alanları sekmeleri
  function setTab(t) {
    $$('[data-if]').forEach(function (el) {
      el.style.display = el.getAttribute('data-if') === (t === 0 ? 'isDeniz' : 'isTasima') ? 'contents' : 'none';
    });
  }
  if (location.hash === '#tasima') setTab(1);
  window.addEventListener('hashchange', function () { if (location.hash === '#tasima') setTab(1); if (location.hash === '#deniz') setTab(0); });

  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-act]');
    if (!b) return;
    var a = b.getAttribute('data-act');
    if (a === 'heroPrev') { show(i - 1); startHero(); }
    if (a === 'heroNext') { show(i + 1); startHero(); }
    if (a === 'sPrev') nudge(1);
    if (a === 'sNext') nudge(-1);
    if (a === 'tabDeniz') setTab(0);
    if (a === 'tabTasima') setTab(1);
  });

  // Formlar: gönderim sonrası dönülecek sayfa ve doğrulama
  $$('form.bc-form').forEach(function (f) {
    var nx = f.querySelector('input[name="_next"]');
    if (nx && f.getAttribute('data-next')) nx.value = new URL(f.getAttribute('data-next'), location.href).href;
    f.addEventListener('invalid', function () { f.classList.add('tried'); }, true);
    f.addEventListener('submit', function (ev) {
      if (!f.checkValidity()) { ev.preventDefault(); f.classList.add('tried'); f.reportValidity(); return; }
      var btn = f.querySelector('button[type="submit"]');
      if (btn) { btn.disabled = true; btn.setAttribute('aria-busy', 'true'); }
    });
  });
})();
