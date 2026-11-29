// Site do CVH: menu do celular e carrossel de fotos
(function () {
  // tubo ao lado do título: a ponta do tubo fica na altura do meio do título
  var titulos = document.querySelectorAll('.tit[data-y]');
  var alinhar = function () { titulos.forEach(function (t) {
    var h = t.querySelector('h2'), im = t.querySelector('.mg img'); if (!im || !im.offsetHeight) return;
    var y = parseFloat(t.dataset.y) * im.offsetHeight, m = h.offsetHeight / 2;
    t.style.alignItems = 'flex-start'; h.style.marginTop = Math.max(0, y - m) + 'px'; im.style.marginTop = Math.max(0, m - y) + 'px';
  }); };
  titulos.forEach(function (t) { var im = t.querySelector('.mg img'); if (im && !im.complete) im.addEventListener('load', alinhar); });
  alinhar(); window.addEventListener('resize', alinhar);
  var bt = document.querySelector('.bt-menu'), menu = document.querySelector('.menu');
  if (bt && menu) bt.addEventListener('click', function () {
    var ab = menu.classList.toggle('aberto'); bt.classList.toggle('x', ab); bt.setAttribute('aria-expanded', ab ? 'true' : 'false');
    document.body.style.overflow = ab ? 'hidden' : '';
  });
  if (menu) menu.addEventListener('click', function (e) { if (e.target.closest('a') && menu.classList.contains('aberto')) { menu.classList.remove('aberto'); bt.classList.remove('x'); document.body.style.overflow = ''; } });
  document.querySelectorAll('.carrossel').forEach(function (c) {
    var t = c.querySelector('.trilho'), passo = function (d) { var f = t.querySelector('figure'); t.scrollBy({ left: d * (f ? f.getBoundingClientRect().width + 18 : 300), behavior: 'smooth' }); };
    var ant = c.querySelector('[data-car="ant"]'), prox = c.querySelector('[data-car="prox"]');
    if (ant) ant.onclick = function () { passo(-1); };
    if (prox) prox.onclick = function () { passo(1); };
    var parado = false; t.addEventListener('pointerdown', function () { parado = true; });
    setInterval(function () { if (parado || document.hidden) return; if (t.scrollLeft + t.clientWidth >= t.scrollWidth - 8) t.scrollTo({ left: 0, behavior: 'smooth' }); else passo(1); }, 5000);
  });
  // carteirinha do doador: vira ao tocar ou arrastar, com a espessura de um cartão; gira sozinha até a pessoa mexer
  document.querySelectorAll('.cartao-vira').forEach(function (v) {
    var g = v.querySelector('.giro'), fr = g.querySelector('.fr'), vs = g.querySelector('.vs'), ang = 0, x0 = null, a0 = 0, mexeu = false, mexido = false;
    var esp = Math.max(4, Math.round((v.offsetWidth || 400) * 0.014));
    fr.style.transform = 'translateZ(' + esp / 2 + 'px)'; vs.style.transform = 'rotateY(180deg) translateZ(' + esp / 2 + 'px)';
    for (var i = 0; i < esp; i++) { var c = document.createElement('i'), m = Math.abs(i - (esp - 1) / 2) / (esp / 2); c.className = 'cam'; c.style.transform = 'translateZ(' + (i - (esp - 1) / 2) + 'px)'; c.style.background = 'rgb(' + Math.round(150 + 60 * m) + ',' + Math.round(118 + 55 * m) + ',' + Math.round(100 + 50 * m) + ')'; g.insertBefore(c, fr); }
    var por = function (a, anim) { g.style.transition = anim ? '' : 'none'; g.style.transform = 'rotateY(' + a + 'deg)'; };
    var virar = function () { ang = Math.round(ang / 180) * 180 + 180; por(ang, 1); };
    v.addEventListener('pointerdown', function (e) { mexido = true; x0 = e.clientX; a0 = ang; mexeu = false; });
    v.addEventListener('pointermove', function (e) { if (x0 == null) return; var dx = e.clientX - x0; if (Math.abs(dx) > 6) mexeu = true; if (mexeu) por(a0 + dx / v.offsetWidth * 180, 0); });
    var solta = function (e) { if (x0 == null) return; var dx = e.clientX - x0; x0 = null; if (!mexeu) return; ang = Math.abs(dx) > v.offsetWidth * 0.18 ? a0 + (dx < 0 ? -180 : 180) : a0; por(ang, 1); };
    v.addEventListener('pointerup', solta); v.addEventListener('pointercancel', solta);
    v.addEventListener('click', function () { if (mexeu) { mexeu = false; return; } virar(); });
    v.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); mexido = true; virar(); } });
    setInterval(function () { if (!mexido && !document.hidden) virar(); }, 4000);
  });
  // abre o item da lista (teste ou pergunta) indicado no endereço, ex.: servicos.html#teste-dal
  var h = location.hash && document.getElementById(location.hash.slice(1));
  if (h && h.tagName === 'DETAILS') h.open = true;
})();
