// O símbolo do Incursion em 3D: uma esfera de vidro bate na outra e a racha em raios.
// WebGL puro, sem biblioteca. Aqui só se desenha: quem decide lugar, tamanho e tempo é o site.js.
// Quem não tem WebGL vê o símbolo em imagem.
window.criaOrbe = cv => {
  const gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' })
  if (!gl) return null

  const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'
  const FS = `
precision highp float;
uniform vec2 res,centro,giro,bate;   // centro da esfera grande na tela, inclinação, posição da esfera da frente
uniform float esc,tempo,racha,clarao,tras,forca;
uniform sampler2D raios,halo;
const vec3 VERM=vec3(.92,.05,.13);
const vec2 TOQUE=vec2(-.105,-.085);
mat3 gira(vec2 g){float a=cos(g.x),b=sin(g.x),c=cos(g.y),d=sin(g.y);
  return mat3(a,0.,-b, 0.,1.,0., b,0.,a)*mat3(1.,0.,0., 0.,c,d, 0.,-d,c);}
// luz dos raios num ponto da casca da esfera
vec2 rachas(vec3 n,vec3 k,vec3 u,vec3 v){
  float t=acos(clamp(dot(n,k),-1.,1.));
  vec2 q=vec2(dot(n,u),dot(n,v)); q=q/max(length(q),1e-4)*t/3.1416*.5+.5;
  float vis=smoothstep(racha*2.9+.02,racha*2.9-.3,t);
  float ponta=exp(-18.*abs(t-racha*2.8))*step(racha,.985)*step(.002,racha);
  float r=texture2D(raios,q).r, h=texture2D(halo,q).r;
  float pulso=.86+.14*sin(tempo*2.1-t*5.);
  return vec2(r*(vis+ponta*2.),h*vis)*pulso*(.62+1.5*exp(-t*2.6));}
// casca de vidro: borda fina acesa e brilho em volta
float borda(float d,float r,float fino){
  float e=d/r; return exp(-abs(e-.985)*fino)*1.25+(e<1.?pow(e,9.)*.42:0.)+exp(-max(e-1.,0.)*7.)*.26*step(1.,e);}
void main(){
  vec2 p=(gl_FragCoord.xy-centro)/esc;
  vec3 c=vec3(0.);
  mat3 g=gira(giro);
  // esfera de trás
  vec2 b0=p-vec2(-.79,.87)-giro*vec2(-.18,.18)-vec2(-.12,.1)*tras; float db=length(b0);
  float bt=borda(db,.36,46.)*(.5+.5*smoothstep(-.4,.3,b0.x*-.7+b0.y*.7));
  float d=length(p);
  c+=VERM*bt*(d<1.?.18:1.)*.95;
  // esfera grande
  float quente=exp(-2.2*length(p-vec2(.2,-.75)))*.8+exp(-2.*length(p-vec2(-.5,.75)))*.7;
  c+=VERM*borda(d,1.,58.)*(.85+quente*.9);
  c+=vec3(1.,.55,.6)*exp(-abs(d-.985)*150.)*(.25+quente*.75);
  if(d<1.){
    float z=sqrt(1.-d*d);
    vec3 k=normalize(vec3(TOQUE,.98)), u=normalize(cross(vec3(0.,1.,0.),k)), v=cross(k,u);
    vec2 f=rachas(vec3(p,z)*g,k,u,v), t=rachas(vec3(p,-z)*g,k,u,v);
    float l=f.x*1.05+t.x*.2, h=f.y*.62+t.y*.2, dentro=smoothstep(.40,.45,length(p-bate)); l*=dentro; h*=dentro;
    c+=vec3(.95,.03,.09)*h*.62+vec3(1.,.13,.2)*l*.85+vec3(1.,.72,.75)*l*l*l*.42;
    c+=vec3(.16,.012,.022)*(1.-z)*1.2+vec3(.05,.004,.01);
    // reflexo no alto do vidro
    float br=smoothstep(.13,0.,abs(length(p-vec2(-.05,-.12))-.93))*smoothstep(.25,.95,p.y)*.1; c+=vec3(1.,.5,.55)*br;
  }
  // ponto do impacto
  vec2 q=p-TOQUE; float r=length(q),a=atan(q.y,q.x);
  float estrela=pow(abs(sin(a*7.+sin(a*3.)*2.)),22.)+pow(abs(sin(a*11.+1.7)),40.)*.7;
  float vivo=smoothstep(0.,.12,racha);
  c+=(vec3(1.,.2,.27)*.045/(r*r*7.+.05)+vec3(1.,.8,.82)*.010/(r*r+.006))*vivo*(.75+clarao*2.6)*smoothstep(-.35,.12,q.x);
  c+=vec3(1.,.5,.55)*estrela*exp(-r*(5.5-clarao*3.6))*vivo*(.32+clarao)*smoothstep(-.1,.1,q.x);
  // onda de choque
  float o=(1.-clarao); c+=vec3(1.,.22,.3)*exp(-abs(r-o*2.6)*26.)*clarao*clarao*.9;
  // esfera da frente: tampa o que está atrás
  vec2 s=p-bate; float ds=length(s),R=.42;
  if(ds<R){
    float zs=sqrt(1.-ds*ds/(R*R)); c*=.05+.11*(1.-zs);
    c+=vec3(.13,.008,.018)*pow(1.-zs,1.6)+vec3(1.,.3,.36)*pow(max(dot(normalize(s+1e-4),vec2(.98,-.1)),0.),3.)*pow(ds/R,14.)*vivo*.9;
  }
  float lado=pow(max(dot(normalize(s+1e-4),normalize(TOQUE-bate+vec2(.001))),0.),4.);
  c+=VERM*borda(ds,R,46.)*.95+vec3(1.,.75,.78)*exp(-abs(ds/R-.985)*70.)*(.22+lado*vivo*1.5);
  c=1.-exp(-c*1.4*forca);
  c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;
  gl_FragColor=vec4(c,1.);
}`
  // faíscas
  const VP = `
attribute vec4 s;uniform vec2 res,centro;uniform float esc,t,vida,pr;varying float b;
void main(){
  float ang=s.x*6.2832, k=t*(.55+s.w), v=.25+s.y*1.5;
  float x=1.-exp(-k*2.2); vec2 d=vec2(cos(ang),sin(ang)); d.x=d.x*.75+.35;
  vec2 p=vec2(-.105,-.085)+d*v*x+vec2(0.,-.07*k*k);
  b=exp(-k*(.8+s.z*1.5))*step(.01,t)*vida;
  gl_Position=vec4((centro+p*esc)/res*2.-1.,0.,1.); gl_PointSize=(1.4+s.z*3.4)*pr*(.6+b);
}`
  const FP = 'precision mediump float;varying float b;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.42,.46)*smoothstep(.5,.05,d)*b*1.5,1.);}'

  function prog(v, f) {
    const p = gl.createProgram()
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
      const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x)
      if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x))
      gl.attachShader(p, x)
    }
    gl.linkProgram(p); return p
  }
  const nomes = p => new Proxy({}, { get: (o, n) => o[n] ?? (o[n] = gl.getUniformLocation(p, n)) })

  // desenha os raios num mapa: o centro é o ponto do impacto, a beirada é o lado oposto da esfera
  function desenhaRaios() {
    let semente = 77
    const al = () => (semente = (semente * 16807) % 2147483647) / 2147483647
    const N = innerWidth < 821 ? 1024 : 2048, c = document.createElement('canvas'); c.width = c.height = N
    const x = c.getContext('2d', { willReadFrequently: true })
    x.fillStyle = '#000'; x.fillRect(0, 0, N, N); x.lineCap = x.lineJoin = 'round'; x.strokeStyle = '#fff'
    const ramo = (px, py, ang, comp, larg, nivel) => {
      let a = ang; const passos = Math.max(3, Math.round(comp / (N / 102)))
      for (let i = 0; i < passos; i++) {
        a = ang + (a - ang) * .55 + (al() - .5) * 1.25
        const l = comp / passos * (.6 + al() * .8), nx = px + Math.cos(a) * l, ny = py + Math.sin(a) * l
        const w = larg * (1 - i / passos * .8)
        x.globalAlpha = Math.min(1, .35 + w * .3); x.lineWidth = Math.max(1.5, w * N / 2048)
        x.beginPath(); x.moveTo(px, py); x.lineTo(nx, ny); x.stroke()
        px = nx; py = ny
        if (nivel < 3 && al() < (nivel ? .16 : .25)) ramo(px, py, a + (al() < .5 ? -1 : 1) * (.45 + al() * .6), comp * (1 - i / passos) * (.4 + al() * .4), w * .7, nivel + 1)
      }
    }
    for (let i = 0; i < 13; i++) ramo(N / 2, N / 2, (i + al() * .8) / 13 * 6.283, N * (.17 + al() * .25), 4 + al() * 3, 0)
    for (let i = 0; i < 16; i++) ramo(N / 2, N / 2, al() * 6.283, N * (.03 + al() * .07), 2.2, 2)
    // cópia borrada, para o brilho
    const M = 256, m = document.createElement('canvas'); m.width = m.height = M
    const y = m.getContext('2d', { willReadFrequently: true }); y.imageSmoothingQuality = 'high'; y.drawImage(c, 0, 0, M, M)
    let d = Float32Array.from({ length: M * M }, ((q) => (_, i) => q[i * 4])(y.getImageData(0, 0, M, M).data))
    for (let v = 0; v < 6; v++) {
      const e = new Float32Array(M * M), p = v % 2 ? M : 1, r = 3
      for (let i = 0; i < M * M; i++) { let s = 0; for (let k = -r; k <= r; k++) s += d[Math.min(M * M - 1, Math.max(0, i + k * p))]; e[i] = s / (r * 2 + 1) }
      d = e
    }
    const im = y.createImageData(M, M)
    for (let i = 0; i < M * M; i++) { im.data[i * 4] = Math.min(255, d[i] * 4.2); im.data[i * 4 + 3] = 255 }
    y.putImageData(im, 0, 0)
    return [c, m]
  }

  const P = prog(VS, FS), F = prog(VP, FP)
  gl.bindAttribLocation(P, 0, 'a'); gl.bindAttribLocation(F, 0, 's'); gl.linkProgram(P); gl.linkProgram(F)
  const u = nomes(P), f = nomes(F)
  const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const NF = 170, pts = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, pts); gl.bufferData(gl.ARRAY_BUFFER, Float32Array.from({ length: NF * 4 }, Math.random), gl.STATIC_DRAW)
  desenhaRaios().forEach((c, i) => {
    gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  })
  gl.enableVertexAttribArray(0); gl.clearColor(0, 0, 0, 1)
  let W = 0, H = 0, pr = 1, qual = 1
  const mede = () => {
    pr = Math.min(devicePixelRatio || 1, 1.5) * qual
    W = cv.width = Math.round(cv.clientWidth * pr); H = cv.height = Math.round(cv.clientHeight * pr)
  }
  mede()
  return {
    mede,
    // aparelho devagar: desenha com menos pontos
    alivia() { if (qual < .5) return false; qual *= .72; mede(); return true },
    /** x, y: centro em px da tela (y de cima para baixo); r: raio em px */
    pinta({ x, y, r, tempo, racha, clarao, bate, giro, forca, faisca }) {
      const cx = x * pr, cy = H - y * pr, k = r * pr
      gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST); gl.clear(gl.COLOR_BUFFER_BIT)
      // longe do impacto, só o pedaço da tela onde o símbolo está é calculado
      if (clarao < .04) { const m = k * 2.15, sx = Math.max(0, Math.floor(cx - m)), sy = Math.max(0, Math.floor(cy - m)); gl.enable(gl.SCISSOR_TEST); gl.scissor(sx, sy, Math.max(0, Math.ceil(Math.min(W, cx + m) - sx)), Math.max(0, Math.ceil(Math.min(H, cy + m) - sy))) }
      gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
      gl.uniform2f(u.res, W, H); gl.uniform2f(u.centro, cx, cy); gl.uniform2f(u.giro, giro[0], giro[1]); gl.uniform2f(u.bate, bate[0], bate[1])
      gl.uniform1f(u.esc, k); gl.uniform1f(u.tempo, tempo % 600); gl.uniform1f(u.racha, racha); gl.uniform1f(u.clarao, clarao); gl.uniform1f(u.tras, 1 - racha); gl.uniform1f(u.forca, forca)
      gl.uniform1i(u.raios, 0); gl.uniform1i(u.halo, 1); gl.drawArrays(gl.TRIANGLES, 0, 3)
      if (faisca < 0) return
      gl.disable(gl.SCISSOR_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(F)
      gl.bindBuffer(gl.ARRAY_BUFFER, pts); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0)
      gl.uniform2f(f.res, W, H); gl.uniform2f(f.centro, cx, cy); gl.uniform1f(f.esc, k); gl.uniform1f(f.pr, pr)
      gl.uniform1f(f.t, faisca); gl.uniform1f(f.vida, 1); gl.drawArrays(gl.POINTS, 0, NF)
      const lento = (faisca * .45) % 1.9; gl.uniform1f(f.t, lento + .02); gl.uniform1f(f.vida, .5 * Math.min(1, lento * 5) * forca); gl.drawArrays(gl.POINTS, 0, 34)
    },
  }
}
