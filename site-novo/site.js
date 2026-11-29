// Site do CVH: menu do celular e carrossel de fotos
(function () {
  // tubo ao lado do título: começa encostado no fim do título e vai até a margem, na proporção do desenho.
  // Título em uma linha: a ponta do tubo fica na altura do meio do título.
  // Título que quebra em duas linhas: o tubo sai do fim da última linha; usa o desenho mais alto que couber.
  var titulos = document.querySelectorAll('.tit[data-y]');
  var ALTOS = [['d1', 1.8, .844, 1], ['d4', 1.37, .986, 1], ['d2', 1.36, .94, 1], ['w1', 3.76, .447, 0]];
  var linhas = function (h) {
    var r = document.createRange(); r.selectNodeContents(h); var ls = [];
    [].forEach.call(r.getClientRects(), function (q) { if (q.width < 2) return; var l = ls.filter(function (x) { return Math.abs(x.top - q.top) < q.height / 2; })[0];
      if (l) { l.left = Math.min(l.left, q.left); l.right = Math.max(l.right, q.right); l.bottom = Math.max(l.bottom, q.bottom); } else ls.push({ top: q.top, bottom: q.bottom, left: q.left, right: q.right }); });
    return ls.sort(function (a, b) { return a.top - b.top; });
  };
  var alinhar = function () { titulos.forEach(function (t) {
    var h = t.querySelector('h2'), mg = t.querySelector('.mg'), im = mg && mg.querySelector('img'); if (!im) return;
    if (!im.dataset.src) im.dataset.src = im.getAttribute('src'), im.dataset.tr = im.style.transform || '';
    t.classList.remove('quebra', 'esq'); h.style.maxWidth = h.style.marginTop = ''; mg.style.cssText = ''; im.style.marginTop = ''; im.style.transform = im.dataset.tr;
    if (im.getAttribute('src') !== im.dataset.src) im.setAttribute('src', im.dataset.src);
    var ls = linhas(h);
    if (ls.length < 2) {
      var y = parseFloat(t.dataset.y) * (mg.offsetWidth / parseFloat(t.dataset.r)), m = h.offsetHeight / 2;
      t.style.alignItems = 'flex-start'; h.style.marginTop = Math.max(0, y - m) + 'px'; im.style.marginTop = Math.max(0, m - y) + 'px'; return;
    }
    t.classList.add('esq'); h.style.maxWidth = h.getBoundingClientRect().width + 'px'; t.classList.add('quebra');
    ls = linhas(h); var tr = t.getBoundingClientRect(), ult = ls[ls.length - 1];
    var x0 = ult.right - tr.left + 8, w = tr.width - x0, ym = (ult.top + ult.bottom) / 2 - tr.top;
    var teto = -40; ls.slice(0, -1).forEach(function (l) { if (l.right > ult.right + 8) teto = Math.max(teto, l.bottom - tr.top + 4); });
    var sobe = ym - teto, desce = ult.bottom - tr.top + 18 - ym;
    var esc = ALTOS.concat([[t.dataset.t, parseFloat(t.dataset.r), parseFloat(t.dataset.y), 0]]).filter(function (c) { var H = w / c[1]; return H * c[2] <= sobe && H * (1 - c[2]) <= desce; })[0]
      || [t.dataset.t, parseFloat(t.dataset.r), parseFloat(t.dataset.y), 0];
    var H = w / esc[1];
    if (esc[0] !== t.dataset.t) im.setAttribute('src', 'img/tubos/' + esc[0] + '.png');
    im.style.transform = esc[3] ? 'scaleY(-1)' : '';
    mg.style.left = x0 + 'px'; mg.style.width = w + 'px'; mg.style.top = (ym - H * esc[2]) + 'px';
  }); };
  titulos.forEach(function (t) { var im = t.querySelector('.mg img'); if (im && !im.complete) im.addEventListener('load', function () { if (!t.classList.contains('quebra')) alinhar(); }); });
  alinhar(); window.addEventListener('resize', alinhar);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(alinhar);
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
