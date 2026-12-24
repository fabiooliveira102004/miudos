// Autor: Fábio Daniel Araújo Oliveira
// Guarda a app para abrir sem internet. Os movimentos não passam por aqui.
const VERSAO = 'miudos-a2853244c6';
const FICHEIROS = ["./","app.webmanifest","icone.svg","icone-180.png","assets/index-r3t8Hl7s.js","assets/index-Da9UlU9p.css","assets/schibsted-grotesk-latin-ext-wght-normal-hsMS0n0O.woff2","assets/schibsted-grotesk-latin-wght-normal-Bb8VGrTG.woff2"];
async function guardar() {
  const c = await caches.open(VERSAO);
  await c.addAll(FICHEIROS.map((f) => new Request(f, { cache: 'reload' })));
  // O site pode entregar a página antiga com os ficheiros novos durante uns minutos. Nesse caso fica a versão que já cá está.
  const pagina = await (await c.match('./')).text();
  if (FICHEIROS.some((f) => /index-.*\.(js|css)$/.test(f) && !pagina.includes(f))) { await caches.delete(VERSAO); throw new Error('Versão a meio.'); }
  await self.skipWaiting();
}
self.addEventListener('install', (e) => e.waitUntil(guardar()));
// Só apaga as versões antigas desta app, porque o endereço pode ser partilhado com outras páginas.
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('miudos-') && k !== VERSAO).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const pedido = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(caches.open(VERSAO).then((c) => c.match(pedido, { ignoreSearch: true })).then((r) => r ?? fetch(e.request)));
});
