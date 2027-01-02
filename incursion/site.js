{
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)]
  const raiz = document.documentElement, { ic, TEMAS, BLOCOS, bloco } = window.Incursion
  const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches, cel = matchMedia('(max-width:820px)')
  const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k
  const suave = (a, b, x) => { x = lim((x - a) / (b - a)); return x * x * (3 - 2 * x) }
  const sai = (a, b, x) => 1 - (1 - lim((x - a) / (b - a))) ** 3            // chega rápido, pousa devagar
  const mola = getComputedStyle(raiz).getPropertyValue('--abre').trim() || 'ease-out'
  raiz.classList.add('js'); if (quieto) raiz.classList.add('parado')

  /* ================= abertura: o impacto solta os blocos, a rolagem encaixa ================= */
  const filme = $('#inicio'), palco = $('.palco', filme), topo = $('#topo'), marca = $('.marca img')
  const abre = $('.abre'), solto = $('.solto'), cena = $('.cena'), junto = $('.junto'), janela = $('.janela'), grade = $('#grade-filme'), reserva = $('.reserva')
  $('.trilho-app').innerHTML = ['inicio', 'notas', 'estudos', 'tarefas', 'calendario', 'financas', 'programacao', 'orbita', 'automacoes', 'arte'].map(n => `<span>${ic(n)}</span>`).join('')

  // onde cada bloco fica solto: x e y a partir do meio da tela, tamanho, giro
  const SOLTO = {
    pc: [['relogio', -.27, -.35, .5, -7], ['mes', .36, -.2, .62, 9], ['notas', .05, -.4, .74, 5], ['estudos', -.43, -.06, .9, -12], ['tarefas', .44, .2, .86, 14], ['financas', -.33, .31, .8, 8], ['metas', -.07, .4, .9, -9], ['orbita', .17, .37, .8, 12], ['automacoes', .33, .42, .66, -6]],
    cel: [['relogio', -.12, -.37, .62, -7], ['notas', .22, -.25, .6, 9], ['estudos', -.34, -.2, .7, -13], ['tarefas', .37, .16, .66, 12], ['financas', -.2, .25, .64, 7], ['calendario', .2, .34, .6, -8], ['metas', -.33, .39, .7, 10], ['orbita', .02, .2, .55, -10], ['automacoes', .05, .46, .55, 5]],
  }
  let pecas = []
  function monta() {
    const l = SOLTO[cel.matches ? 'cel' : 'pc']
    grade.innerHTML = l.map(x => bloco(x[0])).join('')
    if (!cel.matches) $$('.bl', grade).forEach(e => { const b = BLOCOS[e.dataset.id]; if (b.pc) e.dataset.w = b.pc })
    pecas = $$('.bl', grade).map((e, i) => ({ e, x: l[i][1], y: l[i][2], s: l[i][3], r: l[i][4], i }))
    mede()
  }
  let L = innerWidth, A = innerHeight, sobra = 0, logo = { x: 40, y: 34, r: 10 }, fim = 1
  const lugar = (e, ate) => { let x = 0, y = 0; for (; e && e !== ate; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop } return [x, y] }
  function mede() {
    L = palco.clientWidth; A = palco.clientHeight; fim = filme.offsetHeight - A
    for (const q of pecas) { const [x, y] = lugar(q.e, palco); q.cx = x + q.e.offsetWidth / 2; q.cy = y + q.e.offsetHeight / 2 }
    sobra = cel.matches ? Math.max(0, cena.offsetTop + cena.offsetHeight + 110 - A) : 0
    const [mx, my] = lugar(marca, topo); logo = { x: mx + 17, y: my + 17, r: 9.2 }
    orbe?.mede(); ultimo = -1
  }

  const orbe = quieto ? null : (() => { try { return window.criaOrbe?.($('#orbe')) } catch (e) { console.warn(e); return null } })()
  if (orbe) raiz.classList.add('gl')
  const CHEGA = 1.05
  let inicio = 0, bateu = false, visto = true, pedido = 0, ps = 0, antesT = 0, ultimo = -1, montado = false, somou = 0, quadros = 0

  // a onda do impacto passa pelas letras: cada uma é empurrada quando a onda chega nela
  const h1 = $('h1')
  $$('.li', h1).forEach(li => { li.setAttribute('aria-hidden', 'true'); li.innerHTML = [...li.textContent].map(c => c === ' ' ? ' ' : `<span class="l">${c}</span>`).join('') })
  const letras = $$('.l', h1)
  function onda(x, y) {
    for (const e of [...letras, $('.abre p'), ...$$('.abre .bt')]) {
      const r = e.getBoundingClientRect(), dx = r.left + r.width / 2 - x, dy = r.top + r.height / 2 - y, d = Math.hypot(dx, dy) || 1, f = e.className === 'l' ? 26 : 9
      e.animate([{ transform: 'none', offset: 0 }, { transform: `translate(${dx / d * f}px,${dy / d * f}px) rotate(${dx / d * f * .22}deg)`, ...(f > 10 ? { color: '#ff6a70' } : {}), offset: .16, easing: 'cubic-bezier(.3,1.5,.5,1)' }, { transform: 'none' }], { duration: 950, delay: d / 2.4, easing: 'cubic-bezier(.1,.8,.3,1)' })
    }
  }

  function pinta(ms) {
    pedido = 0
    const t = ms / 1000, dt = Math.min(.05, t - antesT || .016); antesT = t
    if (!inicio) inicio = t
    const alvo = lim(-filme.getBoundingClientRect().top / fim)
    ps = Math.abs(alvo - ps) < .0004 ? alvo : mix(ps, alvo, 1 - Math.exp(-dt * 13))   // a rolagem chega com inércia
    const p = ps, e = t - inicio, vem = Math.min(1, e / CHEGA), cai = vem ** 3, dep = Math.max(0, e - CHEGA), pq = cel.matches

    /* o símbolo */
    const ida = suave(.03, .2, p), volta = suave(.5, .77, p), some = suave(.74, .8, p)
    const base = pq ? Math.min(L * .36, A * .185) : Math.min(A * .36, L * .215)
    let x = mix(pq ? L * .53 : L * .72, L / 2, ida), y = mix(pq ? A * .275 : A * .47, A / 2, ida), r = base * mix(1, pq ? 1.25 : 1.15, ida)
    x = mix(x, logo.x, volta); y = mix(y, logo.y, volta ** 1.15); r = Math.exp(mix(Math.log(r), Math.log(logo.r), volta))
    const solta = lim((p - .16) / .1), pulso = solta > 0 ? Math.exp(-solta * 3.2) * suave(0, .12, solta) * (1 - suave(.3, .5, p)) : 0
    const clarao = Math.max(dep > 0 ? Math.exp(-dep * 2.4) * (1 - ida) : 0, pulso * .9)
    if (dep > 0 && !bateu) { bateu = true; if (p < .03 && abre.animate) onda(x - .105 * r, y + .085 * r) }
    const treme = clarao ** 2 * 7
    if (orbe) {
      orbe.pinta({ x: x + Math.sin(t * 71) * treme, y: y + Math.cos(t * 83) * treme, r, tempo: t, racha: 1 - Math.exp(-dep * 2.6), clarao,
        bate: [-.52 - (1 - cai) * 1.75 - clarao * .035 + Math.sin(t * .7) * .004, -.1 - (1 - cai) * .62], giro: [Math.sin(t * .31) * .07 + p * 1.1, Math.cos(t * .27) * .05],
        forca: mix(1, .24, suave(.24, .36, p)) + volta * .6, faisca: dep > 0 && p < .2 ? dep : -1 })
      $('#orbe').style.opacity = 1 - some
      if (quadros < 90 && dt > .001) { somou += dt; if (++quadros === 45 && somou / 45 > .024) { if (orbe.alivia()) { quadros = 0; somou = 0 } } }
    }

    else { const k = r / .376 / reserva.offsetWidth; reserva.style.cssText = `right:auto;left:0;top:0;transform-origin:0 0;transform:translate(${x - .508 * r / .376}px,${y - .516 * r / .376}px) scale(${k});opacity:${mix(1, .3, suave(.24, .36, p)) * (1 - some)}` }

    /* textos */
    const vai = suave(.02, .13, p), chega = suave(.27, .36, p), saiu = suave(.46, .53, p), b = suave(.6, .7, p)
    abre.style.opacity = 1 - vai; abre.style.transform = `translate3d(0,${-vai * 90}px,0)`; abre.style.visibility = vai > .99 ? 'hidden' : ''
    solto.style.opacity = chega * (1 - saiu); solto.style.transform = `scale(${mix(.9, 1, chega) + saiu * .1})`
    junto.style.opacity = b; junto.style.transform = `translate3d(0,${(1 - b) * 34}px,0)`
    janela.style.setProperty('--j', suave(.56, .72, p).toFixed(3))
    if (sobra) cena.style.transform = `translate3d(0,${-sobra * suave(.84, 1, p)}px,0)`

    /* os blocos */
    const ix = x - .105 * r, iy = y + .085 * r
    for (const q of pecas) {
      const sai1 = sai(.165 + q.i * .004, .35 + q.i * .006, p), v = suave(.5 + (q.i * 37 % 9) * .008, .7 + (q.i * 37 % 9) * .008, p)
      const fx = L / 2 + q.x * L, fy = A / 2 + q.y * A, bo = (1 - v) * sai1
      const px = mix(mix(ix, fx, sai1), q.cx, v) + Math.sin(t * .55 + q.i * 2.1) * 7 * bo, py = mix(mix(iy, fy, sai1), q.cy, v) + Math.cos(t * .47 + q.i * 1.7) * 9 * bo
      const s = mix(mix(.05, q.s, sai1), 1, v), g = 1 - v
      q.e.style.opacity = suave(.165 + q.i * .004, .2 + q.i * .004, p)
      q.e.style.transform = v > .999 ? 'none' : `translate3d(${px - q.cx}px,${py - q.cy}px,0) perspective(900px) rotateX(${q.r * 1.7 * g}deg) rotateY(${-q.r * 2 * g}deg) rotate(${(q.r + (1 - sai1) * q.r * 6) * g}deg) scale(${s})`
    }
    const pronto = p > .7; if (pronto !== montado) { montado = pronto; grade.classList.toggle('vivo', pronto) }
    ultimo = p
    // depois de montado, parado na tela, nada mais precisa ser desenhado
    if (visto && !document.hidden && (p < .8 || ps !== alvo)) pedido = requestAnimationFrame(pinta)
  }
  const segue = () => { if (!quieto && visto && !document.hidden && !pedido) { antesT = performance.now() / 1000; pedido = requestAnimationFrame(pinta) } }
  monta()
  if (quieto) grade.classList.add('vivo')
  else {
    new IntersectionObserver(l => { visto = l[0].isIntersecting; segue() }).observe(filme)
    document.addEventListener('visibilitychange', segue); addEventListener('scroll', segue, { passive: true })
    $('#orbe').addEventListener('click', () => { if (ps < .05) { inicio = performance.now() / 1000; bateu = false } })
    $('#orbe').addEventListener('webglcontextlost', () => { raiz.classList.remove('gl'); topo.classList.remove('sem-marca') })
    new ResizeObserver(() => { mede(); segue() }).observe(palco); document.fonts?.ready.then(() => { mede(); segue() })
    segue()
  }
  cel.addEventListener('change', () => { monta(); segue() })

  /* ================= uma coisa puxa a outra ================= */
  const puxa = $('#puxa'), cartao = $('#cartao'), passos = $$('.passos li'), pct = $('#pct'), carta = $('#carta')
  {
    // a próxima quarta, com pelo menos 3 dias de folga
    const d = new Date(); d.setDate(d.getDate() + 3); while (d.getDay() !== 3) d.setDate(d.getDate() + 1)
    const m = d.toLocaleDateString('pt-BR', { month: 'long' }); $('#mes-prova').textContent = m[0].toUpperCase() + m.slice(1)
    $('#dias-prova').innerHTML = Array.from({ length: 7 }, (_, i) => { const x = new Date(d); x.setDate(d.getDate() - 3 + i); return `<span class="${i === 3 ? 'hj' : ''}"><small>${x.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '')}</small>${x.getDate()}</span>` }).join('')
  }
  let passo = -1, conta = 0, relogios = []
  const daqui = (f, ms) => relogios.push(setTimeout(f, quieto ? 0 : ms))
  function numero(para) {
    const de = parseInt(pct.value), eu = ++conta, t0 = performance.now(); $('#feitas').textContent = `${para > 60 ? 4 : 3} de 5 tarefas feitas`
    const roda = t => { if (eu !== conta) return; const k = quieto ? 1 : 1 - (1 - lim((t - t0) / 900)) ** 3; pct.value = Math.round(mix(de, para, k)) + '%'; if (k < 1) requestAnimationFrame(roda) }
    requestAnimationFrame(roda)
  }
  function vaiPasso(n) {
    if (n === passo) return
    passo = n; relogios.forEach(clearTimeout); relogios = []
    cartao.dataset.passo = n; passos.forEach((l, i) => { l.classList.toggle('on', i === n); $('button', l).setAttribute('aria-current', i === n ? 'step' : 'false') })
    cartao.classList.toggle('feita', n > 1); carta.setAttribute('aria-pressed', 'false'); carta.tabIndex = n === 3 ? 0 : -1
    if (n === 1) daqui(() => cartao.classList.add('feita'), 1100)
    if (n === 2) daqui(() => numero(80), 420); else numero(n > 2 ? 80 : 60)
    if (n === 3) daqui(() => carta.setAttribute('aria-pressed', 'true'), 1900)
  }
  carta.addEventListener('click', () => { relogios.forEach(clearTimeout); carta.setAttribute('aria-pressed', carta.getAttribute('aria-pressed') !== 'true') })
  passos.forEach((l, i) => $('button', l).addEventListener('click', () => { const b = puxa.getBoundingClientRect(); scrollTo({ top: scrollY + b.top + (b.height - innerHeight) * ((i + .5) / 4), behavior: quieto ? 'auto' : 'smooth' }) }))
  vaiPasso(0)

  /* ================= fotos: tentam de novo se a rede falhar ================= */
  const tenta = (im, src) => new Promise(ok => { im.onload = () => ok(true); im.onerror = () => ok(false); im.src = src })
  async function carrega(im, src) {
    if (im.dataset.src === src) return
    im.dataset.src = src; im.classList.remove('ok')
    for (const ms of [0, 700, 2500, 6000]) { if (ms) await new Promise(r => setTimeout(r, ms)); if (im.dataset.src !== src) return; if (await tenta(im, src)) { im.classList.add('ok'); return } }
    im.dataset.src = ''
  }

  /* ================= áreas ================= */
  const AREAS = [
    ['notas', 'Notas', 'O texto se formata enquanto você escreve. Digite / e escolha: tabela que faz conta, cronômetro, foto, código. Tem ditado por voz.'],
    ['estudos', 'Estudos', 'Curso, disciplina e tópico. Cada tópico guarda materiais, flashcards com revisão espaçada e um mapa mental.'],
    ['tarefas', 'Tarefas', 'Escreva “pagar a luz amanhã 9h” e a data entra sozinha. O que tem dia também aparece no calendário.'],
    ['calendario', 'Calendário', 'Linha, dia, semana e mês. Arraste para criar e puxe a borda para mudar a duração.'],
    ['financas', 'Finanças', 'Quanto entrou, quanto saiu e para onde foi. Contas fixas, limites por categoria e o extrato do banco.'],
    ['programacao', 'Programação', 'Editor com 160 linguagens, terminal e botão Rodar. Cada versão fica guardada, e dá para voltar atrás.'],
    ['orbita', 'Órbita', 'Um mapa com o que está ligado: notas, metas, arquivos e compromissos. Puxe a bolinha de um cartão até outro para unir os dois.'],
    ['automacoes', 'Automações', 'Regras em frases, sem programar. Quando isto acontecer, faça aquilo.'],
    ['agentes', 'Agentes', 'Monte um time de IAs, dê uma função para cada uma e veja todas numa sala que você decora.'],
    ['arquivos', 'Arquivos', 'Documentos, fotos e áudios em pastas. O lugar onde a foto foi tirada sai antes de ela ser guardada.'],
    ['arte', 'Arte', 'Posts, apresentações e currículos, com 80 modelos para editar. Baixe em imagem, PDF ou vídeo.'],
    ['editor', 'Editor', 'Corte vídeos, coloque legenda, corrija a cor e limpe a voz. Tudo numa linha do tempo.'],
    ['metas', 'Metas e hábitos', 'O que fazer hoje, há quantos dias você não falha e quanto falta para cada meta.'],
  ]
  const guias = $('#guias'), trilho = $('#trilho'), legenda = $('#legenda'); let area = -1, indo = -1
  guias.innerHTML = AREAS.map(([id, n], i) => `<button type="button" role="tab" id="g-${id}" aria-controls="t-${id}" aria-label="${n}" data-i="${i}">${ic(id)}<span aria-hidden="true"><b>${n}</b></span></button>`).join('')
  trilho.innerHTML = AREAS.map(([id, n]) => `<div class="tela" role="tabpanel" id="t-${id}" aria-labelledby="g-${id}"><img width="1220" height="748" alt="Tela da área ${n} do Incursion" draggable="false"></div>`).join('')
  const abas = $$('button', guias), telas = $$('.tela', trilho), fotoDe = i => `img/${cel.matches ? 'c' : 'p'}-${AREAS[i][0]}.webp`
  const traz = i => { if (telas[i]) carrega($('img', telas[i]), fotoDe(i)) }
  // a aba escolhida abre enquanto a barra anda: segue o meio dela até terminar de abrir
  let segue1 = 0
  function centra(b, ja) {
    const eu = ++segue1, t0 = performance.now(), alvo = () => b.offsetLeft + b.offsetWidth / 2 - guias.clientWidth / 2
    if (ja) { guias.scrollLeft = alvo(); return }
    let x = guias.scrollLeft
    const anda = t => { if (eu !== segue1) return; x = mix(x, lim(alvo(), 0, guias.scrollWidth - guias.clientWidth), .2); guias.scrollLeft = x; if (t - t0 < 750) requestAnimationFrame(anda) }
    requestAnimationFrame(anda)
  }
  guias.addEventListener('pointerdown', () => { segue1++ }); guias.addEventListener('wheel', () => { segue1++ }, { passive: true })
  function marcaArea(i) {
    if (i === area) return
    const de = area; area = i
    abas.forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1 })
    const h = $('h3', legenda), p = $('p', legenda); h.textContent = AREAS[i][1]; p.textContent = AREAS[i][2]
    if (de >= 0 && !quieto) { const k = i > de ? 1 : -1; h.animate([{ transform: `translateX(${26 * k}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 480, easing: mola }); p.animate([{ transform: `translateX(${12 * k}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 520, delay: 50, fill: 'backwards', easing: mola }) }
    centra(abas[i], de < 0 || quieto)
    traz(i); traz(i + 1); traz(i - 1)
  }
  let pedeT = 0
  const passoT = () => telas[1].offsetLeft - telas[0].offsetLeft
  function rolaT() {
    pedeT = 0
    const u = passoT(), pos = trilho.scrollLeft / u
    if (!quieto) telas.forEach((e, i) => { const d = lim(Math.abs(i - pos)); if (Math.abs(i - pos) < 2.2) { e.style.transform = `scale(${1 - d * .07})`; e.style.opacity = 1 - d * .55 } })
    const n = lim(Math.round(pos), 0, telas.length - 1)
    if (indo >= 0) { if (n === indo) indo = -1 } else marcaArea(n)
  }
  trilho.addEventListener('scroll', () => { pedeT ||= requestAnimationFrame(rolaT) }, { passive: true })
  trilho.addEventListener('pointerdown', () => { indo = -1 })
  function vaiArea(i) {
    i = lim(i, 0, telas.length - 1); const u = passoT(), longe = i - Math.round(trilho.scrollLeft / u)
    indo = i; marcaArea(i)
    if (Math.abs(longe) > 1) { trilho.style.scrollSnapType = 'none'; trilho.scrollLeft = (i - Math.sign(longe)) * u }
    requestAnimationFrame(() => { trilho.scrollTo({ left: i * u, behavior: quieto ? 'auto' : 'smooth' }); setTimeout(() => { trilho.style.scrollSnapType = ''; indo = -1 }, 700) })
  }
  guias.addEventListener('click', e => { const b = e.target.closest('button'); if (b) vaiArea(+b.dataset.i) })
  const setas = e => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!k) return; e.preventDefault(); vaiArea(area + k); if (guias.contains(document.activeElement)) abas[lim(area, 0, abas.length - 1)].focus({ preventScroll: true }) }
  guias.addEventListener('keydown', setas); trilho.addEventListener('keydown', setas)
  telas.forEach((e, i) => e.addEventListener('click', () => { if (i !== area) vaiArea(i) }))
  new IntersectionObserver((l, o) => { if (l[0].isIntersecting) { o.disconnect(); marcaArea(area < 0 ? 0 : area); rolaT(); setTimeout(async () => { for (let i = 0; i < telas.length; i++) { traz(i); await new Promise(r => setTimeout(r, 250)) } }, 2500) } }, { rootMargin: '900px' }).observe($('#areas'))
  cel.addEventListener('change', () => telas.forEach((e, i) => { if ($('img', e).dataset.src) traz(i) }))
  new ResizeObserver(() => { trilho.scrollLeft = Math.max(0, area) * passoT(); rolaT() }).observe(trilho)

  /* ================= temas: o site inteiro troca ================= */
  const NOMES = { preto: 'Preto', branco: 'Branco', papel: 'Papel', oceano: 'Oceano', floresta: 'Floresta', vinho: 'Vinho', cafe: 'Café', lavanda: 'Lavanda' }
  const cores = $('#cores'), dock = $('#dock'), LUZ = ['branco', 'papel', 'lavanda']; let tema = 'preto', fecha = null
  cores.innerHTML = Object.entries(NOMES).map(([id, n]) => `<button type="button" data-t="${id}" aria-pressed="${id === tema}" style="--a:${TEMAS[id]['bg-1']};--b:${TEMAS[id]['ac-600']}"><i></i>${n}</button>`).join('')
  const veste = (e, id) => { for (const [k, v] of Object.entries(TEMAS[id])) e.style.setProperty('--' + k, v); e.style.colorScheme = LUZ.includes(id) ? 'light' : 'dark' }
  const marcaTema = (onde, id) => $$('.cores button', onde).forEach(b => b.setAttribute('aria-pressed', b.dataset.t === id))
  // as cores trocam de uma vez só, sem passar pelo cinza no caminho
  function aplica(id) {
    tema = id; raiz.classList.add('trocando'); veste(raiz, id); marcaTema(document, id); $('meta[name=theme-color]').content = TEMAS[id]['bg-0']
    void raiz.offsetWidth; requestAnimationFrame(() => requestAnimationFrame(() => raiz.classList.remove('trocando')))
  }
  // copia só as partes que estão na tela, já com as cores novas, e abre essa cópia num círculo que nasce na cor tocada
  function copia(id) {
    const capa = document.createElement('div'); capa.className = 'capa'; capa.inert = true; capa.setAttribute('aria-hidden', 'true'); veste(capa, id)
    const vistas = $$('main > section').filter(s => { const r = s.getBoundingClientRect(); return !s.classList.contains('noite') && r.bottom > 0 && r.top < innerHeight }); if (!vistas.length) return null
    const y0 = vistas[0].getBoundingClientRect().top + scrollY; capa.style.top = y0 + 'px'
    for (const s of vistas) {
      const r = s.getBoundingClientRect(), c = s.cloneNode(true); c.style.top = r.top + scrollY - y0 + 'px'; c.style.height = r.height + 'px'
      for (const e of [c, ...$$('[id],[name]', c)]) { e.removeAttribute('id'); e.removeAttribute('name') }
      capa.append(c)
    }
    capa.style.height = vistas.at(-1).getBoundingClientRect().bottom + scrollY - y0 + 'px'; marcaTema(capa, id); document.body.append(capa)
    const rola = ['.guias', '.trilho'], de = vistas.flatMap(s => rola.map(q => $(q, s))).filter(Boolean); $$(rola.join(), capa).forEach((e, i) => { e.style.scrollSnapType = 'none'; e.scrollLeft = de[i].scrollLeft })
    return { capa, y0 }
  }
  cores.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; fecha?.(); const id = b.dataset.t; if (id === tema) return
    const k = quieto ? null : copia(id); if (!k) return aplica(id)
    const r = $('i', b).getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 40, em = `at ${x}px ${y + scrollY - k.y0}px`
    const an = k.capa.animate({ clipPath: [`circle(${r.width / 2}px ${em})`, `circle(${R}px ${em})`] }, { duration: 720, easing: 'cubic-bezier(.45,0,.2,1)', fill: 'both' })
    const meio = setTimeout(() => veste(dock, id), 300)
    const pronto = fecha = () => { if (fecha !== pronto) return; fecha = null; clearTimeout(meio); clearTimeout(garante); aplica(id); dock.removeAttribute('style'); k.capa.remove(); an.cancel() }
    const garante = setTimeout(pronto, 1100); an.onfinish = pronto
  })

  /* ---------- blocos que se arrastam e mudam de tamanho, como no Início do app ---------- */
  const mexe = $('#grade-mexe'), ORDEM = ['relogio', 'mes', 'notas', 'financas', 'tarefas', 'metas', 'estudos', 'orbita', 'automacoes'], volta = $('#volta-grade')
  const dedo = matchMedia('(hover:none),(pointer:coarse)').matches
  function montaMexe() {
    mexe.innerHTML = ORDEM.map(bloco).join('')
    $$('.bl', mexe).forEach(e => { const n = BLOCOS[e.dataset.id].nome; e.tabIndex = 0; e.setAttribute('role', 'group'); e.setAttribute('aria-label', `Bloco ${n}. Setas mudam de lugar, mais e menos mudam a largura.`); e.insertAdjacentHTML('beforeend', `${dedo ? '' : '<span class="pontos"></span>'}<span class="canto"></span>`) })
    volta.hidden = true
  }
  montaMexe(); volta.addEventListener('click', () => { desliza(montaMexe, true); vigia() })
  // guarda onde cada bloco estava, muda a grade e leva todos do lugar antigo para o novo
  function desliza(muda, todos) {
    const antes = new Map($$('.bl', mexe).map(e => [e.dataset.id, e.getBoundingClientRect()])); muda(); volta.hidden = !!todos
    if (quieto) return
    for (const e of $$('.bl', mexe)) {
      const a = antes.get(e.dataset.id), d = e.getBoundingClientRect(); if (!a || e.classList.contains('pego') || (a.x === d.x && a.y === d.y && a.width === d.width && a.height === d.height)) continue
      e.getAnimations().forEach(x => x instanceof CSSAnimation || x instanceof CSSTransition || x.cancel())
      e.animate([{ transform: `translate(${a.x - d.x}px,${a.y - d.y}px) scale(${a.width / d.width},${a.height / d.height})`, transformOrigin: '0 0' }, { transform: 'none', transformOrigin: '0 0' }], { duration: 460, easing: mola })
    }
  }
  let m = null, segura = 0
  const solta = () => { clearTimeout(segura); if (!m) return; const { e, dx, dy } = m; m = null; e.classList.remove('pego'); e.style.transform = ''; if (!quieto) e.animate([{ transform: `translate(${dx}px,${dy}px) scale(1.04)` }, { transform: 'none' }], { duration: 420, easing: mola }); e.releasePointerCapture?.(e._p) }
  function pega(e, ev) { e.getAnimations().forEach(x => x.cancel()); const r = e.getBoundingClientRect(); m = { e, gx: ev.clientX - r.left, gy: ev.clientY - r.top, dx: 0, dy: 0, ult: 0 }; e.classList.add('pego'); e._p = ev.pointerId; try { e.setPointerCapture(ev.pointerId) } catch { /* já soltou */ } if (dedo) navigator.vibrate?.(12); leva(ev) }
  function leva(ev) {
    const { e } = m; e.style.transform = ''; let r = e.getBoundingClientRect(); const px = ev.clientX, py = ev.clientY
    // entrou no meio de outro bloco: trocam de lugar
    const o = $$('.bl', mexe).find(x => { if (x === e) return false; const q = x.getBoundingClientRect(), mx = q.width * .22, my = q.height * .22; return px > q.left + mx && px < q.right - mx && py > q.top + my && py < q.bottom - my })
    if (o && performance.now() - m.ult > 260) { m.ult = performance.now(); const l = $$('.bl', mexe), frente = l.indexOf(o) > l.indexOf(e); desliza(() => o[frente ? 'after' : 'before'](e)); r = e.getBoundingClientRect() }
    m.dx = px - m.gx - r.left; m.dy = py - m.gy - r.top; e.style.transform = `translate(${m.dx}px,${m.dy}px) scale(1.04)`
  }
  mexe.addEventListener('pointerdown', ev => {
    fecha?.()
    const e = ev.target.closest('.bl'); if (!e || ev.button) return
    if (ev.target.closest('.canto')) return puxaCanto(e, ev)
    if (ev.pointerType === 'mouse') { if (ev.target.closest('.pontos')) { ev.preventDefault(); pega(e, ev) } return }
    const x0 = ev.clientX, y0 = ev.clientY, para = k => { if (Math.hypot(k.clientX - x0, k.clientY - y0) > 9) { clearTimeout(segura); e.removeEventListener('pointermove', para) } }
    clearTimeout(segura); segura = setTimeout(() => { e.removeEventListener('pointermove', para); pega(e, ev) }, 320); e.addEventListener('pointermove', para)
  })
  mexe.addEventListener('pointermove', ev => { if (m) { ev.preventDefault(); leva(ev) } })
  mexe.addEventListener('touchmove', ev => { if (m || canto) ev.preventDefault() }, { passive: false })
  mexe.addEventListener('contextmenu', ev => { if (dedo) ev.preventDefault() })
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, solta)
  let canto = null
  const tam = (e, w, h) => { w = lim(w, 1, 2); h = lim(h, 1, 2); if (+e.dataset.w === w && +e.dataset.h === h) return; desliza(() => { e.dataset.w = w; e.dataset.h = h }) }
  function puxaCanto(e, ev) {
    ev.preventDefault(); ev.stopPropagation(); const alvo = ev.target, r = e.getBoundingClientRect(), u = (r.width + 12) / +e.dataset.w, a = (r.height + 12) / +e.dataset.h; canto = e; alvo.setPointerCapture(ev.pointerId)
    const mv = k => tam(e, Math.round((k.clientX - r.left + 12) / u + .1), Math.round((k.clientY - r.top + 12) / a + .1)), fimC = () => { canto = null; alvo.removeEventListener('pointermove', mv) }
    alvo.addEventListener('pointermove', mv); alvo.addEventListener('pointerup', fimC, { once: true }); alvo.addEventListener('pointercancel', fimC, { once: true })
  }
  mexe.addEventListener('keydown', ev => {
    const e = ev.target.closest('.bl'); if (!e) return; const k = ev.key, viz = k === 'ArrowLeft' || k === 'ArrowUp' ? e.previousElementSibling : k === 'ArrowRight' || k === 'ArrowDown' ? e.nextElementSibling : null
    if (viz) { ev.preventDefault(); desliza(() => viz[k === 'ArrowLeft' || k === 'ArrowUp' ? 'before' : 'after'](e)); e.focus({ preventScroll: true }) } else if (k === '+' || k === '=') tam(e, 2, +e.dataset.h); else if (k === '-') tam(e, 1, +e.dataset.h)
  })
  /* cada bloco chega como um cartão da cor de um tema: sai da bolinha, voa até o lugar, vira e mostra o que tem dentro */
  const VERSOS = Object.keys(NOMES).map(t => ({ preto: '#b8141a', branco: '#fafafa', papel: '#c8cabc' })[t] || TEMAS[t]['ac-600']), voando = new Map()
  let vaga = 0
  mexe.classList.add('vivo')
  function chega(e) {
    const i = ORDEM.indexOf(e.dataset.id), r = e.getBoundingClientRect(), n = i % VERSOS.length, bola = $('i', cores.children[n]).getBoundingClientRect(), agora = performance.now()
    const espera = Math.max(0, vaga - agora); vaga = agora + espera + 85
    // com a bolinha na tela, sai dela; senão, entra pelo lado mais perto
    const daBola = bola.top > 40 && bola.bottom < innerHeight, lado = r.left + r.width / 2 < innerWidth / 2 ? -1 : 1
    const dx = daBola ? bola.left + bola.width / 2 - r.left - r.width / 2 : lado * r.width * .35, dy = daBola ? bola.top + bola.height / 2 - r.top - r.height / 2 : 90, s = daBola ? bola.width / Math.min(r.width, r.height) : .55
    const verso = document.createElement('span'); verso.className = 'verso'; verso.style.background = VERSOS[n]; e.append(verso); e.classList.remove('espera')
    const tempo = { duration: 1050, delay: espera, easing: 'cubic-bezier(.45,.05,.12,1)', fill: 'backwards' }
    const voo = e.animate([{ transform: `translate(${dx}px,${dy}px) perspective(1100px) rotate(${lado * 16}deg) rotateY(${lado * 180}deg) scale(${s})`, zIndex: 8 }, { transform: 'translate(0px,0px) perspective(1100px) rotate(0deg) rotateY(0deg) scale(1)', zIndex: 8 }], tempo)
    e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120, delay: espera, fill: 'backwards' })
    verso.animate([{ opacity: 1 }, { opacity: 1, offset: .5 }, { opacity: 0, offset: .5 }, { opacity: 0 }], tempo)
    const abre = setTimeout(() => e.classList.remove('encolhe'), espera + 480), fim = () => { clearTimeout(abre); e.classList.remove('encolhe'); verso.remove(); voando.delete(e) }
    voando.set(e, fim); voo.onfinish = voo.oncancel = fim
  }
  // ao subir a página e voltar, os blocos chegam de novo
  const olheiro = quieto ? null : new IntersectionObserver(l => {
    for (const { target: e, intersectionRatio: q, isIntersecting: dentro, boundingClientRect: b } of l) {
      if (dentro) { if (q >= .17 && e.classList.contains('espera')) chega(e) } else if (b.top >= innerHeight * .9 && !e.classList.contains('pego') && !voando.has(e)) e.classList.add('espera', 'encolhe')
    }
  }, { threshold: [0, .18], rootMargin: cel.matches ? '0px 0px -16% 0px' : '0px 0px -7% 0px' })
  const vigia = () => { if (olheiro) $$('.bl', mexe).forEach(e => olheiro.observe(e)) }
  if (!quieto) $$('.bl', mexe).forEach(e => e.classList.add('espera', 'encolhe')); vigia()

  /* ================= o que a IA pode ver: as mesmas áreas do pedido de conexão do app ================= */
  const LIBERA = [['notas', 'Notas', 1], ['tarefas', 'Tarefas', 1], ['calendario', 'Calendário', 1], ['estudos', 'Flashcards', 1], ['metas', 'Metas e hábitos', 1], ['financas', 'Finanças', 0], ['automacoes', 'Automações', 0]], chaves = $('#chaves')
  chaves.innerHTML = LIBERA.map(([id, n, on]) => `<button type="button" aria-pressed="${!!on}">${ic(id)}<span>${n}</span></button>`).join('')
  const soma = () => { const n = $$('[aria-pressed=true]', chaves).length; $('#soma').textContent = (n ? n === LIBERA.length ? 'Ela vê e organiza tudo isto.' : `Ela vê e organiza ${n === 1 ? 'só 1 área' : n + ' áreas'}. O resto fica de fora.` : 'Nada marcado, ela não vê nada.') + ' Não apaga nada de vez e não vê seus arquivos.' }
  chaves.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); soma() } })
  soma()

  /* ================= cofre: AES-GCM de verdade ================= */
  const seg = $('#segredo'), cif = $('#cifra'), LET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'; let chave, vez = 0
  async function tranca() {
    const eu = ++vez
    try {
      chave ??= await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt'])
      const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: crypto.getRandomValues(new Uint8Array(12)) }, chave, new TextEncoder().encode(seg.value)))
      const s = btoa(String.fromCharCode(...ct)); let k = quieto ? s.length : 0, ant = 0
      const roda = t => { if (eu !== vez) return; if (t - ant > 28 || k >= s.length) { ant = t; k = Math.min(s.length, k + Math.max(3, s.length / 22)); const b = document.createElement('b'); b.textContent = Array.from({ length: Math.min(10, s.length - Math.floor(k)) }, () => LET[Math.random() * 64 | 0]).join(''); cif.replaceChildren(s.slice(0, Math.floor(k)), b) } if (k < s.length) requestAnimationFrame(roda) }
      requestAnimationFrame(roda)
    } catch { cif.textContent = 'Este navegador não deixa trancar o texto aqui.' }
  }
  seg.addEventListener('input', tranca)
  new IntersectionObserver((l, o) => { if (l[0].isIntersecting) { tranca(); o.disconnect() } }, { threshold: .3 }).observe($('.cofre'))

  /* ================= baixar: o aparelho de quem visita vem primeiro ================= */
  const ua = navigator.userAgent, os = /Android/i.test(ua) ? 'android' : /Windows/i.test(ua) ? 'win' : /iPhone|iPad|Macintosh/i.test(ua) ? 'apple' : ''
  if (os) { const p = $(`[data-os=${os}]`), a = $('a.bt', p), b = $('[data-baixar]'); $('#portas').prepend(p); if (a.dataset.arquivo !== undefined) b.href = a.href }
  $$('[data-doc]').forEach(b => b.addEventListener('click', () => $('#doc-' + b.dataset.doc).showModal()))
  $$('.doc').forEach(d => d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-fecha]')) d.close() }))

  /* ================= rolagem: títulos que acendem, guias e barra de baixo ================= */
  const luzes = quieto ? [] : $$('[data-luz]').map(h => { h.innerHTML = h.innerHTML.split(' ').map(w => `<span class="w">${w}</span>`).join(' '); return { h, ws: $$('.w', h) } })
  const partes = ['inicio', 'areas', 'temas', 'ia', 'seguranca', 'baixar', 'perguntas'].map(id => $('#' + id)), linksTopo = $$('.guia-topo a'), linksDock = $$('a', dock), trilha = $('.trilha')
  let yAntes = scrollY, marcado = false, parte = ''
  function ondeEsta(id) {
    if (id === parte) return; parte = id
    linksTopo.forEach(a => { const on = a.hash === '#' + id; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); if (on) { trilha.style.width = a.offsetWidth + 'px'; trilha.style.transform = `translateX(${a.offsetLeft}px)` } })
    trilha.style.opacity = linksTopo.some(a => a.classList.contains('on')) ? 1 : 0
    linksDock.forEach(a => a.classList.toggle('on', a.hash === '#' + id))
  }
  function rolou() {
    marcado = false
    const y = scrollY, fimFilme = filme.offsetHeight - innerHeight
    topo.classList.toggle('sem-marca', !!orbe && raiz.classList.contains('gl') && y < fimFilme * .79)
    topo.classList.toggle('fundo', y > fimFilme * (cel.matches ? .83 : .99))
    if (Math.abs(y - yAntes) > 6) { topo.classList.toggle('some', cel.matches && y > yAntes && y > fimFilme); yAntes = y }
    dock.classList.toggle('on', quieto ? y > innerHeight * .5 : y > fimFilme * .8)
    let atual = 'inicio'; for (const p of partes) if (p.getBoundingClientRect().top < innerHeight * .45) atual = p.id
    if (puxa.getBoundingClientRect().top < innerHeight * .45 && atual === 'inicio') atual = 'puxa'
    ondeEsta(atual)
    const b = puxa.getBoundingClientRect(); if (b.top < innerHeight && b.bottom > 0) vaiPasso(Math.min(3, Math.floor(lim(-b.top / (b.height - innerHeight), 0, .999) * 4)))
    if (quieto) return
    for (const { h, ws } of luzes) { const r = h.getBoundingClientRect(); if (r.bottom < -50 || r.top > innerHeight + 50) continue; const p = (innerHeight * .96 - r.top) / (innerHeight * .4); ws.forEach((w, i) => { w.style.opacity = .16 + .84 * lim(p * ws.length - i * .8) }) }
  }
  addEventListener('scroll', () => { if (!marcado) { marcado = true; requestAnimationFrame(rolou) } }, { passive: true })
  addEventListener('resize', rolou); topo.addEventListener('focusin', () => topo.classList.remove('some')); rolou()
  // endereço do site antigo
  if (location.hash === '#download') history.replaceState(null, '', '#baixar')
  if (location.hash === '#baixar' || new URLSearchParams(location.search).get('d') === 'celular') setTimeout(() => $('#baixar').scrollIntoView(), 80)
}
