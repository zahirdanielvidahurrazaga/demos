// ─────────────────────────────────────────────────────────────────────────────
// EL CUARTO — la página de color es un muro. La franja prende la luz: adentro ya
// no hay foto, hay un cuarto dibujado en vivo a la resolución de la pantalla
// (muro, piso, luz, letras y sombras) y el video solo trae a la atleta.
// La luz sigue al cursor o al dedo, ella hace sombra sobre el muro y las letras,
// y para pasar a la que sigue la cámara atraviesa la palabra.
// WebGL a mano: un lienzo por toma y solo mientras anda cerca. Cada cuadro trae
// arriba el color de ella y abajo silueta · sombra del piso · silueta difusa
// (scripts/alma/estudio-vivo/tomas.py).
// ─────────────────────────────────────────────────────────────────────────────
const RUTA = '/alma/estudio/';
const VERT = 'attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }';
const FRAG = `precision highp float;
uniform sampler2D uVid; uniform sampler2D uTit; uniform vec2 uRes; uniform vec4 uE; uniform vec4 uT; uniform vec4 uR; uniform vec3 uPapel; uniform vec3 uTinta; uniform vec3 uMuro; uniform vec3 uSigue; uniform vec3 uLetra;
uniform vec2 uLuz; uniform vec2 uP; uniform float uAbre; uniform float uSale; uniform float uReloj; uniform float uPie; uniform float uPasa; uniform float uPiso; uniform float uHay;
float azar(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float en(vec2 f) { return step(0., f.x) * step(f.x, 1.) * step(0., f.y) * step(f.y, 1.); }
float capa(vec2 f, float x, float w) { return texture2D(uVid, vec2(x + clamp(f.x, .006, .994) * w, clamp(f.y, .004, .996) / 3.)).g; }
float letra(vec2 s, float z) { vec2 t = (s - uT.xy) / uT.zw; t.y += (1. - uSale) * 1.04; float a = en(t) * step(uT.y, s.y) * texture2D(uTit, t).a; return clamp((a - .5) * max(1., z * .35) + .5, 0., 1.); }
void main() {
  vec2 s = gl_FragCoord.xy / uRes; float as = uRes.x / uRes.y;
  vec2 q = min(s - uR.xy, uR.xy + uR.zw - s) * uRes; float dentro = clamp(min(q.x, q.y) + .5, 0., 1.);
  float z = exp(uPasa * uPasa * 4.6); vec2 m = uP + (s - uP) / z; // el muro, visto desde donde va la cámara
  float a = letra(m, z); vec3 c = mix(uPapel, uTinta, a);
  if (dentro > 0.) {
    // luz: un reflector suave que sigue la mano, con una segunda luz pareja para que nada se pierda
    vec2 d = (m - uLuz) * vec2(as, 1.); float foco = exp(-dot(d, d) * (as > 1. ? 1.25 : 1.9)); float raya = smoothstep(.5, .0, abs(d.x * .8 - d.y * .62 + .04)) * .5;
    float piso = smoothstep(uPiso + .1, uPiso - .12, m.y); float luz = .42 + .78 * foco + .2 * raya + piso * .13;
    // su sombra en el muro: se va al lado contrario de la luz y crece con la distancia
    vec2 centro = uE.xy + uE.zw * .5; vec2 hacia = clamp((centro - uLuz) * vec2(.17, .12), vec2(-.12), vec2(.12)) + vec2(0., -.018); vec2 fs = (m - hacia - uE.xy) / uE.zw; fs = (fs - .5) / 1.05 + .5; float bs = smoothstep(0., .05, fs.x) * smoothstep(1., .95, fs.x) * step(fs.y, 1.) * smoothstep(1., .96, fs.y);
    float sombra = bs * smoothstep(0., .05, fs.y) * capa(fs, .75, .25) * uHay * (1. - piso * .75);
    vec2 fp = (m - uE.xy) / uE.zw; float suelo = mix(1., capa(fp, .5, .25), en(fp) * uHay * smoothstep(0., .07, fp.y) * smoothstep(0., .05, fp.x) * smoothstep(1., .95, fp.x)); vec2 fc = vec2(fp.x, fp.y + .055); suelo *= 1. - .5 * piso * uHay * en(fc) * smoothstep(.0, .1, fp.x) * smoothstep(1., .9, fp.x) * capa(fc, .75, .25); // y donde toca el piso, más oscuro
    vec3 muro = uMuro * luz; muro = mix(muro, muro * vec3(1.1, 1.02, .9), foco * .6);
    vec3 tono = uMuro / max(max(uMuro.r, uMuro.g), uMuro.b); vec3 pal = uLetra * mix(vec3(1.), tono, .22) * (.62 + .34 * foco + .06 * raya); vec3 w = mix(muro, pal, a); w *= (1. - .56 * sombra) * mix(.3, 1., suelo);
    w *= 1. - uPie * uAbre * smoothstep(.5, 0., s.y) * (1. - uPasa);
    // ella va delante: al atravesar pasa más rápido que el muro
    float zf = exp(uPasa * uPasa * 6.2); vec2 pf = uP; vec2 f = (pf + (s - pf) / zf - uE.xy) / uE.zw; float hay = en(f) * smoothstep(1., .955, f.y) * uHay * (1. - smoothstep(.5, .66, uPasa));
    if (hay > 0.) {
      float ella = smoothstep(.22, .78, capa(f, 0., .5)) * hay; vec3 v = texture2D(uVid, vec2(clamp(f.x, .002, .998), (1. + clamp(f.y, .003, .997) * 2.) / 3.)).rgb;
      float cerca = .74 + .42 * exp(-dot(d, d) * .8); float rim = clamp(capa(f + normalize(uLuz - centro + .001) * vec2(-.012, -.012), .75, .25) - capa(f + normalize(uLuz - centro + .001) * vec2(.018, .018), .75, .25), 0., 1.);
      v *= cerca * mix(vec3(1.), uMuro / max(max(uMuro.r, uMuro.g), uMuro.b) * 1.08, .16); v += uMuro * rim * .3 * foco; v *= 1. - uPie * uAbre * .55 * smoothstep(.34, 0., s.y);
      w = mix(w, v, ella);
    }
    w *= mix(1., .62 + .38 * smoothstep(1.15, .35, length((s - .5) * vec2(1., .95))), uAbre * (1. - uPasa));
    w = mix(w, uSigue, smoothstep(.62, .96, uPasa)); // la palabra ya llena todo: es el papel de la que sigue
    w += (azar(gl_FragCoord.xy * .37 + fract(uReloj) * 61.) - .5) * .022 * (1. - smoothstep(.6, .95, uPasa));
    c = mix(c, w, dentro);
  }
  gl_FragColor = vec4(c, 1.);
}`;
export const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
export const curva = (k) => { const q = Math.max(0, Math.min(1, k)); return q * q * q * (q * (q * 6 - 15) + 10); };

/** El punto más ancho de un trazo de la palabra: por ahí cruza la cámara. En fracción de la palabra, desde abajo a la izquierda. */
function hueco(c, gusto) {
  const w = 240; const h = Math.max(8, Math.round((w * c.height) / c.width)); const q = document.createElement('canvas'); q.width = w; q.height = h; const x = q.getContext('2d', { willReadFrequently: true }); x.drawImage(c, 0, 0, w, h); const p = x.getImageData(0, 0, w, h).data;
  const d = new Float32Array(w * h); const en = (i, j) => (i < 0 || j < 0 || i >= w || j >= h ? 0 : d[j * w + i]); let mejor = [0.5, 0.5]; let max = -1;
  for (let j = 0; j < h; j += 1) for (let i = 0; i < w; i += 1) d[j * w + i] = p[(j * w + i) * 4 + 3] > 200 ? 1 + Math.min(en(i - 1, j), en(i, j - 1), en(i - 1, j - 1), en(i + 1, j - 1)) : 0;
  for (let j = h - 1; j >= 0; j -= 1) for (let i = w - 1; i >= 0; i -= 1) { const k = j * w + i; if (d[k]) d[k] = Math.min(d[k], 1 + Math.min(en(i + 1, j), en(i, j + 1), en(i + 1, j + 1), en(i - 1, j + 1))); const v = d[k] - Math.abs(i / w - gusto) * 14; if (d[k] && v > max) { max = v; mejor = [(i + 0.5) / w, 1 - (j + 0.5) / h]; } }
  return mejor;
}

/** La luz la comparten todas las tomas: así no brinca al pasar de un cuarto a otro. */
export const mano = { x: 0.36, y: 0.78, mx: 0.36, my: 0.78, ultima: -1e9 };
export const mueveMano = (x, y) => { mano.mx = x; mano.my = y; mano.ultima = performance.now(); };

/** o = { video, papel, tinta, muro, sigue, desde, desdeAlto, cuerpo, cuerpoAlto } · cuerpo: ver TOMAS en Editorial.jsx */
export function crearToma(caja, o) {
  const lienzo = document.createElement('canvas'); caja.replaceChildren(lienzo); // lienzo nuevo cada vez: uno con el contexto perdido ya no revive
  const gl = lienzo.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('sin webgl');
  const pieza = (tipo, src) => { const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const pr = gl.createProgram(); gl.attachShader(pr, pieza(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, pieza(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const lp = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
  const u = {}; FRAG.match(/uniform \w+ (\w+)/g).forEach((q) => { const n = q.split(' ')[2]; u[n] = gl.getUniformLocation(pr, n); });
  const textura = (n) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v)); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); };
  textura(0); textura(1); gl.uniform1i(u.uVid, 0); gl.uniform1i(u.uTit, 1); gl.uniform3fv(u.uPapel, rgb(o.papel)); gl.uniform3fv(u.uTinta, rgb(o.tinta)); gl.uniform3fv(u.uLetra, rgb(o.letra || '#fbeed8')); gl.uniform3fv(u.uSigue, rgb(o.sigue || o.papel));
  const sube = (n, src) => { gl.activeTexture(gl.TEXTURE0 + n); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); };

  let vivo = true; let aspecto = 2; let cruce = [0.5, 0.5]; let W = 1; let H = 1; let alto = false; let corre = false; let nuevo = false; let forma = 0; let muro = rgb(o.muro); let tm = 0; const suf = Math.min(window.innerWidth, window.innerHeight) < 700 ? '-c' : ''; const mide = (w, h) => { forma = w / ((h * 2) / 3); };
  const im = new Image(); im.onload = () => { if (vivo && !corre) { sube(0, im); mide(im.width, im.height); } if (vivo) o.alListo?.(); }; im.onerror = () => o.alListo?.(); im.src = `${RUTA}${o.video}${suf}.webp`;
  const v = document.createElement('video'); Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'auto', src: `${RUTA}${o.video}${suf}.mp4` }); v.setAttribute('playsinline', '');
  // solo se sube un cuadro cuando de verdad cambió; `tm` = segundo del cuadro que se está viendo
  const porCuadro = 'requestVideoFrameCallback' in v; const cuadro = (_, i) => { nuevo = true; tm = i.mediaTime; if (vivo) v.requestVideoFrameCallback(cuadro); }; if (porCuadro) v.requestVideoFrameCallback(cuadro);
  const medir = () => { W = lienzo.clientWidth || 1; H = lienzo.clientHeight || 1; const d = Math.min(window.devicePixelRatio || 1, W < 760 ? 1.75 : 2); lienzo.width = Math.round(W * d); lienzo.height = Math.round(H * d); gl.viewport(0, 0, lienzo.width, lienzo.height); alto = W / H < 0.9; }; const ro = new ResizeObserver(medir); ro.observe(lienzo); medir();
  return {
    palabra(p) { aspecto = p.aspecto; cruce = hueco(p.c, o.cruza ?? (o.lado === 'der' ? 0.85 : 0.15)); sube(1, p.c); },
    /** abre 0 = página · 1 = cuarto a toda la pantalla · pasa 0→1 = la cámara atraviesa la palabra; sale = qué tanto ha subido la palabra */
    pinta(t, { abre, sale = 1, pasa = 0, anda = true }) {
      if (anda && v.paused) v.play().catch(() => {}); if (!anda && !v.paused) v.pause();
      if (v.readyState >= 2 && !v.paused && (nuevo || !porCuadro)) { corre = true; nuevo = false; sube(0, v); mide(v.videoWidth, v.videoHeight); if (!porCuadro) tm = v.currentTime; }
      const as = W / H; const k = curva(abre); const r = alto ? o.desdeAlto : o.desde;
      // la entrada va en cortes: cada corte trae su cuarto y su lugar
      const corte = o.cortes ? o.cortes.reduce((q, c) => (tm >= c.t - 0.02 ? c : q), o.cortes[0]) : null; if (corte) muro = rgb(corte.muro); const e = { ...(alto ? o.cuerpoAlto : o.cuerpo), ...(corte ? (alto ? corte.alto : corte.ancho) : null) };
      const ex = (mano.x - 0.5) * k; const ey = (mano.y - 0.5) * k; const respira = Math.sin(t * 0.5) * 0.004 * k;
      const w = e.ancho * (1 + 0.05 * k + respira); const h = forma ? (w * as) / forma : 0.01; const cx = e.x + (r[0] + r[2] / 2 - e.x) * (1 - k) - ex * 0.014; gl.uniform4f(u.uE, cx - w * (0.5 + ((e.mira ?? 0.5) - 0.5) * (1 - k)), e.piso * k + (e.pisoPapel ?? e.piso) * (1 - k) - ey * 0.01, w, h);
      gl.uniform4f(u.uR, r[0] * (1 - k), r[1] * (1 - k), r[2] + (1 - r[2]) * k, r[3] + (1 - r[3]) * k);
      let pw = alto ? 0.9 : o.ancho || 0.9; let ph = (pw * as) / aspecto; const libre = 1 - (o.techo || 110) / H; const tope = alto ? 0.34 : Math.min(o.tope || 0.5, libre - (o.y ?? 0.42)); if (ph > tope) { pw *= tope / ph; ph = tope; } const x = alto || o.centro ? (1 - pw) / 2 : o.lado === 'der' ? 0.95 - pw : 0.05;
      let pal = [x, alto ? (o.yAlto ?? 0.86) - ph : o.y ?? 0.42, pw, ph];
      if (o.abierta) { const g = alto ? o.abiertaAlto : o.abierta; let gw = g.ancho; let gh = (gw * as) / aspecto; const gt = alto ? g.tope : Math.min(g.tope, libre - g.y); if (gh > gt) { gw *= gt / gh; gh = gt; } const gr = [(1 - gw) / 2, g.y, gw, gh]; pal = pal.map((q, i) => q + (gr[i] - q) * k); } // ya adentro la palabra es más grande
      if (alto && o.cineAlto) pal[1] += (o.cineAlto - pal[1]) * k; // en vertical baja hasta quedar detrás de ella
      pal[0] += ex * 0.006; pal[1] += ey * 0.004;
      gl.uniform4f(u.uT, ...pal); gl.uniform2f(u.uP, pal[0] + cruce[0] * pal[2], pal[1] + cruce[1] * pal[3]); gl.uniform2f(u.uLuz, mano.x, mano.y); gl.uniform3fv(u.uMuro, muro); gl.uniform1f(u.uPiso, alto ? o.sueloAlto ?? 0.36 : o.suelo ?? 0.3); gl.uniform1f(u.uPie, o.pie ?? 0.5); gl.uniform1f(u.uHay, forma ? 1 : 0);
      gl.uniform1f(u.uAbre, k); gl.uniform1f(u.uPasa, pasa); gl.uniform1f(u.uSale, sale); gl.uniform1f(u.uReloj, t); gl.uniform2f(u.uRes, lienzo.width, lienzo.height); gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    cierra() { vivo = false; ro.disconnect(); v.pause(); v.removeAttribute('src'); v.load(); gl.getExtension('WEBGL_lose_context')?.loseContext(); lienzo.remove(); },
  };
}
