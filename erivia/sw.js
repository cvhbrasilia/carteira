// Painel Erívia · service worker: só notificações (não guarda páginas em cache, para nunca mostrar versão velha)
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('push', (e) => {
  let m = {}; try { m = e.data ? e.data.json() : {}; } catch (_) { m = { titulo: 'Erívia', corpo: e.data ? e.data.text() : '' }; }
  const crit = m.nivel === 'critico';
  e.waitUntil((async () => {
    const abertos = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    abertos.forEach((c) => c.postMessage({ tipo: 'cvh-notificacao', m }));
    const ic = /fiorino/.test(m.url || '') ? 'fiorino-192.png' : /motoboy/.test(m.url || '') ? 'motoboy-192.png' : /intensivet/.test(m.url || '') ? 'estacao-recepcao-192.png' : /^\/?(index\.html)?([?#]|$)/.test(m.url || 'painel') ? 'icone-192.png' : 'painel-192.png';
    await self.registration.showNotification((crit ? 'URGENTE · ' : '') + (m.titulo || 'CVH'), {
      body: m.corpo || '', icon: ic, badge: ic, tag: 'cvh-' + (m.id || Date.now()), renotify: true,
      requireInteraction: crit, vibrate: crit ? [600, 200, 600, 200, 600, 200, 900] : [120, 80, 120], data: { url: m.url || 'painel.html' },
    });
    await marcarIcone();
  })());
});
// número vermelho no ícone do app: quantos avisos ainda estão na central de notificações
async function marcarIcone() {
  try { const n = (await self.registration.getNotifications()).length; if (self.navigator.setAppBadge) { if (n) await self.navigator.setAppBadge(n); else await self.navigator.clearAppBadge(); } } catch (_) { try { await self.navigator.setAppBadge(); } catch (__) {} }
}
self.addEventListener('notificationclose', (e) => e.waitUntil(marcarIcone()));
let pend = null;
self.addEventListener('message', (e) => {
  const d = e.data || {};
  if (d.tipo === 'cvh-abrir-ok') pend = null;
  if (d.tipo === 'cvh-pendente' && pend && Date.now() - pend.t < 60000 && e.source) { e.source.postMessage({ tipo: 'cvh-abrir', url: pend.url }); pend = null; }
});
// diário do toque no aviso (administrador, 22/12/2026): o que o iPhone fez em cada passo; a página manda para a auditoria quando abre
let passos = [];
async function rastro(p) { passos.push(p); try { const c = await caches.open('cvh-rastro'); await c.put('/toque', new Response(JSON.stringify({ t: Date.now(), p: passos }))); } catch (_) {} }
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil((async () => {
    marcarIcone();   // sem esperar: nada pode atrasar a abertura do aviso
    const abertos = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    // abre o assunto do aviso: com o app já aberto, pede para ele ir até lá; fechado, abre direto no módulo
    const url = new URL((e.notification.data || {}).url || 'painel.html', self.registration.scope).href, pag = url.replace(/[?#].*$/, '');
    // no iPhone a página parada às vezes perde a mensagem: o destino fica guardado e a página pede de novo quando volta (administrador, 11/12/2026)
    // o destino também fica no Cache Storage: no iPhone o service worker é encerrado logo depois do toque e a variável se perde;
    // a página lê dali quando volta a ficar visível (administrador, 15/12/2026: tocar no aviso não abria nada)
    // o destino fica guardado sempre, antes de tudo; qualquer janela do painel serve (no iPhone o app pode estar em outro endereço do mesmo site)
    pend = { url, t: Date.now() };
    try { const cc = await caches.open('cvh-abrir'); await cc.put('/pendente', new Response(JSON.stringify({ url, t: Date.now() }))); } catch (_) {}
    const mesma = abertos.find((c) => c.url.replace(/[?#].*$/, '') === pag) || abertos.find((c) => new URL(c.url).origin === new URL(url).origin && !/\/(motoboy|fiorino|coleta|carteira|orcamento|acompanhar)\b/i.test(c.url));
    passos = []; await rastro(url.replace(/^.*\?/, '').slice(0, 60) + ' janelas=' + abertos.length + (mesma ? ' visível=' + mesma.visibilityState : ''));
    if (mesma) { try { mesma.postMessage({ tipo: 'cvh-abrir', url }); } catch (_) {} 
      // no iPhone o focus às vezes não traz o app para a frente e o toque não faz nada (administrador, 22/12/2026): confere e, se ele continuar escondido, abre pelo endereço
      try { await mesma.focus(); for (let i = 0; i < 6; i++) { const c = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).find((x) => x.id === mesma.id); if (c && c.visibilityState === 'visible') { await rastro('veio para a frente'); return; } await new Promise((r) => setTimeout(r, 200)); } await rastro('continuou escondido'); } catch (x) { await rastro('focus falhou: ' + (x && x.message)); } }
    // sem janela aberta, ou o iPhone não deixou trazer a janela para a frente: abre pelo endereço do aviso
    try { const w = await self.clients.openWindow(url); await rastro('abriu pelo endereço' + (w ? '' : ' (sem janela)')); } catch (x) { await rastro('não abriu: ' + (x && x.message)); }
  })());
});

// Compartilhar do Android (painel instalado pelo Chrome): o PDF ou a foto do WhatsApp chega aqui, fica guardado no aparelho
// e o painel abre e manda para a caixa "Enviar à Erívia" da pessoa, a mesma do Atalho do iPhone
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'POST' || !/\/compartilhar$/.test(u.pathname)) return;
  e.respondWith((async () => {
    try {
      const f = await e.request.formData(), arqs = f.getAll('arquivo').filter((x) => x && typeof x === 'object' && x.size);
      const c = await caches.open('cvh-compartilhar');
      for (let i = 0; i < arqs.length; i++) {
        const a = arqs[i];
        await c.put('/compartilhado/' + Date.now() + '-' + i, new Response(a, { headers: { 'content-type': a.type || 'application/octet-stream', 'x-nome': encodeURIComponent(a.name || 'Exame') } }));
      }
    } catch (_) { /* segue para o painel, que avisa se nada chegou */ }
    return Response.redirect(new URL((u.searchParams.get('app') === 'dea' ? 'painel-dea.html' : 'painel.html') + '?compartilhado=1', self.registration.scope).href, 303);
  })());
});
