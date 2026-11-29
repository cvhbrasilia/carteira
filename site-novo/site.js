// Site do CVH: menu do celular e carrossel de fotos
(function () {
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
  // abre o item da lista (teste ou pergunta) indicado no endereço, ex.: servicos.html#teste-dal
  var h = location.hash && document.getElementById(location.hash.slice(1));
  if (h && h.tagName === 'DETAILS') h.open = true;
})();
