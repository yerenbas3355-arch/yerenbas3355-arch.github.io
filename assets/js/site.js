(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };

  // Telefon menüsü
  var burger = $('.bc-burger'), menu = $('.bc-menu');
  if (burger && menu) {
    burger.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    $$('a', menu).forEach(function (a) {
      a.addEventListener('click', function () { menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); });
    });
  }

  // Açılış galerisi
  var imgs = $$('.hero-img'), dots = $$('[data-dot]'), num = $('#hero-num'), i = 0, ht;
  function show(n) {
    if (!imgs.length) return;
    i = (n + imgs.length) % imgs.length;
    imgs.forEach(function (im, k) { im.style.opacity = k === i ? 1 : 0; im.style.transform = 'scale(' + (k === i ? 1.06 : 1) + ')'; });
    dots.forEach(function (d, k) { var b = d.firstElementChild; if (!b) return; b.style.width = (k === i ? 18 : 8) + 'px'; b.style.background = k === i ? '#C9A45C' : 'rgba(247,244,238,0.6)'; d.setAttribute('aria-current', k === i ? 'true' : 'false'); });
    if (num) num.textContent = String(i + 1).padStart(2, '0');
  }
  function startHero() { clearInterval(ht); ht = setInterval(function () { show(i + 1); }, 3000); }
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (imgs.length) { show(0); if (!reduce) startHero(); }
  dots.forEach(function (d) { d.addEventListener('click', function () { show(+d.getAttribute('data-dot')); startHero(); }); });

  // Çalışma alanları kaydırıcısı: üçer üçer
  var track = $('#sl-track'), sNum = $('#sl-num'), starts = [0, 3, 6, 9, 12, 13], s = 0, st;
  function slide(n) {
    s = (n + starts.length) % starts.length;
    if (track && window.innerWidth > 760) track.style.transform = 'translateX(calc((100% + 32px) / 3 * ' + (-starts[s]) + '))';
    if (sNum) sNum.textContent = String(s + 1).padStart(2, '0');
  }
  function startSlider() { clearInterval(st); if (!reduce) st = setInterval(function () { slide(s + 1); }, 5000); }
  if (track) startSlider();

  // Odak alanları sekmeleri
  function setTab(t) {
    $$('[data-if]').forEach(function (el) {
      el.style.display = el.getAttribute('data-if') === (t === 0 ? 'isDeniz' : 'isTasima') ? 'contents' : 'none';
    });
  }
  if (location.hash === '#tasima') setTab(1);
  window.addEventListener('hashchange', function () { if (location.hash === '#tasima') setTab(1); if (location.hash === '#deniz') setTab(0); });

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-act]');
    if (!b) return;
    var a = b.getAttribute('data-act');
    if (a === 'heroPrev') { show(i - 1); startHero(); }
    if (a === 'heroNext') { show(i + 1); startHero(); }
    if (a === 'sPrev') { slide(s - 1); startSlider(); }
    if (a === 'sNext') { slide(s + 1); startSlider(); }
    if (a === 'tabDeniz') setTab(0);
    if (a === 'tabTasima') setTab(1);
  });

  // Biz Kimiz: görünür olunca beliren metin
  var about = document.getElementById('hakkimizda');
  function reveal() {
    $$('[data-reveal]').forEach(function (el) {
      el.style.opacity = 1;
      var r = el.getAttribute('data-reveal');
      if (r === 'y') el.style.transform = 'translateY(0px)';
      if (r === 'x') el.style.transform = 'scaleX(1)';
    });
  }
  if (about && 'IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) { if (es.some(function (x) { return x.isIntersecting; })) { reveal(); io.disconnect(); } }, { threshold: 0.2 });
    io.observe(about);
    setTimeout(reveal, 6000);
  } else { reveal(); }

  // Formlar: gönderim sonrası dönülecek sayfa ve doğrulama
  $$('form.bc-form').forEach(function (f) {
    var nx = f.querySelector('input[name="_next"]');
    if (nx && f.getAttribute('data-next')) nx.value = new URL(f.getAttribute('data-next'), location.href).href;
    f.addEventListener('invalid', function () { f.classList.add('tried'); }, true);
    f.addEventListener('submit', function (e) {
      if (!f.checkValidity()) { e.preventDefault(); f.classList.add('tried'); f.reportValidity(); return; }
      var btn = f.querySelector('button[type="submit"]');
      if (btn) { btn.disabled = true; btn.setAttribute('aria-busy', 'true'); }
    });
  });
})();
