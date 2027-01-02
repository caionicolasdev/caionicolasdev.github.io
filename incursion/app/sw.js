// Guarda o app para abrir sem internet depois da primeira vez.
// Registrado como sw.js?v=VERSAO: versão nova, caixa nova (e a velha sai).
const V = new URL(self.location.href).searchParams.get('v') || '0'
const APP = 'incursion-app-' + V, FIXO = 'incursion-fixo-1'
const RAIZ = new URL('./', self.location.href)
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(APP).then(c => c.addAll(['./index.html', './caixa.html', './icone-192.png'].map(x => new Request(x, { cache: 'reload' })))).catch(() => {})) })
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('incursion-') && k !== APP && k !== FIXO) await caches.delete(k)
  await self.clients.claim()
})()))

// ignoreVary: com "Vary: Origin", o script da página não achava o arquivo que o próprio app guardou, e sem internet nada abria
const achar = x => caches.match(x, { ignoreVary: true })
const guardar = async (caixa, chave, res) => { if (res.status !== 200 || res.type === 'opaque') return; const cp = res.clone(); try { await (await caches.open(caixa)).put(chave, cp) } catch { /* sem espaço */ } }
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url)
  if (r.method !== 'GET' || u.origin !== RAIZ.origin || !u.pathname.startsWith(RAIZ.pathname) || r.headers.has('range')) return
  const cam = u.pathname.slice(RAIZ.pathname.length)
  if (cam === 'version.json' || cam === 'sw.js') return // sempre da rede
  if (cam.startsWith('motores/voz/')) return // 138 MB: o Editor guarda por conta própria (src/lib/voz/falar.ts)
  if (r.mode === 'navigate') {
    // página: rede primeiro, para pegar a versão nova; sem internet, a guardada. O Estúdio tem a página dele.
    const chave = new URL(cam === '' || cam === 'index.html' ? 'index.html' : cam, RAIZ).href
    const caixa = chave.endsWith('/estudio/index.html') ? FIXO : APP
    e.respondWith(fetch(r).then(res => { void guardar(caixa, chave, res); return res }).catch(async () => (await achar(chave)) || (caixa === APP && (await achar(new URL('index.html', RAIZ).href))) || Response.error()))
    return
  }
  // nome com código da versão: o que está guardado vale sempre
  if (cam.startsWith('assets/')) { e.respondWith(achar(r).then(h => h || fetch(r).then(res => { void guardar(APP, r, res); return res }))); return }
  // resto (Estúdio, fontes, motores): mostra o guardado na hora e atualiza por trás
  e.respondWith(achar(r).then(h => { const rede = fetch(r).then(res => { void guardar(FIXO, r, res); return res }); if (h) { rede.catch(() => {}); return h } return rede }))
})
