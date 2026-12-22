/* Ponte entre o Estúdio (vindo do Noden) e o Incursion.
   Roda antes do Estúdio, dentro do iframe da área Arte. Entrega ao Estúdio o que ele espera
   (banco, fotos, download e IA) usando o que é do Incursion, e mantém tudo separado do Noden,
   que mora no mesmo endereço. */
(function () {
  'use strict'
  // ---- 1. guarda própria: nada aqui lê ou escreve nos dados do Noden ----
  var P = 'incursion-arte:', S = Storage.prototype, g = S.getItem, s = S.setItem, r = S.removeItem
  S.getItem = function (k) { return g.call(this, P + k) }
  S.setItem = function (k, v) { return s.call(this, P + k, v) }
  S.removeItem = function (k) { return r.call(this, P + k) }
  var abrirBanco = IDBFactory.prototype.open
  IDBFactory.prototype.open = function (n, v) { return v === undefined ? abrirBanco.call(this, P + n) : abrirBanco.call(this, P + n, v) }

  var pai = null
  try { pai = window.parent !== window && window.parent.__incursionArte || null } catch (e) { /* outro endereço */ }

  // ---- 2. cores do tema do Incursion ----
  function hexLum(h) { var m = /^#([0-9a-f]{6})$/i.exec(h || ''); if (!m) return 0; var v = parseInt(m[1], 16); return (.2126 * (v >> 16 & 255) + .7152 * (v >> 8 & 255) + .0722 * (v & 255)) / 255 }
  function pintar(t) {
    if (!t) return
    try { localStorage.setItem('noden-cfg', JSON.stringify({ v: 3, mode: 'custom', cbg: t.fundo, acc: 'custom', accC: t.destaque, splash: 'off', fs: 'normal' })) } catch (e) { /* cheio */ }
    var el = document.getElementById('inc-tema')
    if (!el) { el = document.createElement('style'); el.id = 'inc-tema'; document.head.appendChild(el) }
    var on = hexLum(t.destaque) > .5 ? '#111111' : '#ffffff'
    el.textContent = ':root{--bg:' + t.fundo + '!important;--side:' + t.lado + '!important;--line:' + t.linha + '!important;--ink:' + t.texto + '!important;--mute:' + t.apagado + '!important;--acc:' + t.destaque + '!important;--on:' + on + '!important}'
      + 'body.stapp #studio .st-exit,#studio .n80-back,.st-sair{display:none!important}'
      // mesma letra e mesmo acabamento das outras páginas: vermelho só no botão principal
      + (t.letra ? '@font-face{font-family:"Mona Sans";src:url("' + t.letra + '") format("woff2");font-weight:200 900;font-display:swap}:root{--st-font-ui:"Mona Sans",system-ui,sans-serif!important}' : '')
      + '.n80{--n80-ac:var(--ink)!important;--n80-font:"Mona Sans",system-ui,sans-serif!important;font-family:"Mona Sans",system-ui,sans-serif}'
      + '.n80-brand{font-weight:600!important;font-size:17px!important;letter-spacing:-.015em!important}.n80-brand svg{display:none!important}.n80-brand span{color:var(--mute)!important}'
      + '.n80-head h1{font-weight:600!important;font-size:clamp(22px,2vw,28px)!important;letter-spacing:-.02em!important}.n80-row h2{font-weight:600!important;font-size:18px!important;letter-spacing:-.015em!important}'
      + '.n80 .n80-more{color:var(--mute)!important;font-weight:500!important}.n80 .n80-formats button span{color:var(--ink)!important;background:var(--side)!important;border:0!important}.n80 .n80-formats button svg{color:var(--ink)!important}'
      + '.n80-sidebar,.n80-sidebar *{font-family:"Mona Sans",system-ui,sans-serif!important}.n80-sidebar button.n80-primary{border-radius:8px!important;font-weight:600!important}.n80 [data-nav80][aria-current]{background:var(--hov)!important}'
    document.documentElement.dataset.mode = t.claro ? 'light' : 'dark'
  }
  window.__incTema = function () { if (pai) pintar(pai.tema()) }
  window.__incTema()

  // abre sempre no Estúdio (nunca na tela de notas)
  try { var L = JSON.parse(localStorage.getItem('noden-loc') || 'null'); if (!L || !L.st) localStorage.setItem('noden-loc', JSON.stringify({ p: '', st: true })) } catch (e) { localStorage.setItem('noden-loc', '{"p":"","st":true}') }

  // ---- 3. fotos: cada uma vira um endereço temporário, pronto antes de o design aparecer ----
  var urls = {}, pedindo = {}
  function puxar(id) {
    if (urls[id] || !pai) return Promise.resolve(urls[id] || null)
    return pedindo[id] || (pedindo[id] = pai.lerFoto(id).then(function (b) { if (b) { urls[id] = URL.createObjectURL(b); trocar(id) } delete pedindo[id]; return urls[id] || null }).catch(function () { delete pedindo[id]; return null }))
  }
  // troca nas imagens que já estavam na tela esperando
  function trocar(id) {
    var velho = '/_blob/' + id
    document.querySelectorAll('img[src="' + velho + '"]').forEach(function (i) { i.src = urls[id] })
    document.querySelectorAll('[style*="' + velho + '"]').forEach(function (e) { e.setAttribute('style', e.getAttribute('style').split(velho).join(urls[id])) })
  }
  window.__foto = function (id) { if (urls[id]) return urls[id]; puxar(id); return '/_blob/' + id }

  window.NodenRT = {
    cfg: { version: 'incursion' }, mode: function () { return 'local' },
    mod: function () { return false }, user: function () { return null },
    settingsHTML: function () { return '' }, blobURL: puxar,
    aiReady: function () { return !!(pai && pai.iaPronta()) },
  }
  if (!pai) return // aberto sozinho: guarda só neste navegador

  // ---- 4. banco: os designs moram no Incursion e sincronizam com ele ----
  function doc(id, v) { return { id: id, exists: v != null, data: function () { return v } } }
  function colecao(nome) {
    var meu = nome === 'items'
    return {
      doc: function (id) {
        return {
          set: function (v) { if (meu) pai.gravar(id, JSON.parse(JSON.stringify(v))); return Promise.resolve() },
          delete: function () { if (meu) pai.apagar(id); return Promise.resolve() },
          get: function () { return Promise.resolve(doc(id, meu ? pai.ler()[id] : null)) },
        }
      },
      onSnapshot: function (cb) {
        var manda = function () {
          var o = meu ? pai.ler() : {}
          Object.keys(o).forEach(function (k) { (JSON.stringify(o[k]).match(/asset:[\w-]+/g) || []).forEach(function (a) { puxar(a.slice(6)) }) })
          cb({ docs: Object.keys(o).map(function (k) { return doc(k, JSON.parse(JSON.stringify(o[k]))) }), metadata: { fromCache: false } })
        }
        setTimeout(manda, 0)
        return meu ? pai.ouvir(manda) : function () {}
      },
    }
  }
  var caps = {
    db: function () { return Promise.resolve({ collection: colecao }) },
    assets: function () {
      return Promise.resolve({
        upload: function (b) { return pai.guardarFoto(b).then(function (id) { urls[id] = URL.createObjectURL(b); return { id: id, url: urls[id] } }) },
        url: function (id) { return window.__foto(id) },
      })
    },
    downloads: function () {
      return Promise.resolve({
        save: function (o) {
          var d = o.data, b = d instanceof Blob ? d : new Blob([d], { type: o.mimeType || 'application/octet-stream' })
          pai.baixar(b, o.filename || 'design'); return Promise.resolve()
        },
      })
    },
    sample: function () { return Promise.resolve(pai.ia) },
  }
  window.claude = { use: function (n) { return caps[n] ? caps[n]() : Promise.resolve(null) } }
  addEventListener('pagehide', function () { Object.keys(urls).forEach(function (k) { URL.revokeObjectURL(urls[k]) }) })
})()
