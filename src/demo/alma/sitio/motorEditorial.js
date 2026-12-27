// ─────────────────────────────────────────────────────────────────────────────
// LA FRANJA — una página impresa con una ventana. Afuera de la ventana todo es
// papel y tinta; adentro corre la película. Al abrirse la ventana, la misma
// palabra gigante deja de estar impresa y queda entre la modelo y el muro.
// WebGL a mano (sin three): un lienzo por toma y solo mientras anda cerca.
// Los mp4 traen la imagen arriba y la silueta de ella abajo (scripts/alma/revista).
// ─────────────────────────────────────────────────────────────────────────────
const RUTA = '/alma/revista/'; const V = 16 / 9;
const VERT = 'attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }';
const FRAG = `precision highp float;
uniform sampler2D uVid; uniform sampler2D uTit; uniform vec2 uRes; uniform vec4 uB; uniform vec4 uT; uniform vec4 uR; uniform vec2 uCorre; uniform vec3 uPapel; uniform vec3 uTinta; uniform float uAbre; uniform float uSale; uniform float uReloj; uniform float uPie;
float azar(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec3 muestra(vec2 f) { return texture2D(uVid, vec2(clamp(f.x, .002, .998), (1. + clamp(f.y, .003, .997) * 2.) / 3.)).rgb; }
void main() {
  vec2 s = gl_FragCoord.xy / uRes; vec2 t = (s - uT.xy) / uT.zw; t.y += (1. - uSale) * 1.04;
  float a = step(0., t.x) * step(t.x, 1.) * step(0., t.y) * step(t.y, 1.) * step(uT.y, s.y) * texture2D(uTit, t).a;
  vec3 c = mix(uPapel, uTinta, a); vec2 q = min(s - uR.xy, uR.xy + uR.zw - s) * uRes; float dentro = clamp(min(q.x, q.y) + .5, 0., 1.);
  if (dentro > 0.) {
    vec2 f = uB.xy + (s - uCorre) * uB.zw; float fuera = max(-f.y, f.y - 1.); vec3 m = muestra(f);
    if (fuera > 0.) { m *= .2; for (int n = 1; n < 5; n++) { float d = float(n) * min(fuera, .25) * .22; m += (muestra(f - vec2(d, 0.)) + muestra(f + vec2(d, 0.))) * .1; } if (f.y > 1.) m = mix(m, mix(muestra(vec2(.05, .98)), muestra(vec2(.95, .98)), smoothstep(.0, 1., f.x)), smoothstep(-.01, .035, fuera)); }
    float ella = f.y < 0. || f.y > 1. ? 0. : smoothstep(.3, .75, texture2D(uVid, vec2(clamp(f.x, .002, .998), clamp(f.y, .003, .997) / 3.)).r);
    float l = dot(m, vec3(.3, .59, .11)); m = mix(m, vec3(.985, .94, .85) * (.5 + l * .95), a * (1. - ella) * .97);
    m = mix(m, m * m * (3. - 2. * m), .35); m *= mix(1., .55 + .45 * smoothstep(1.05, .3, length((s - vec2(.52, .54)) * vec2(1., 1.1))), uAbre);
    m *= 1. - uPie * uAbre * smoothstep(.46, 0., s.y); m += (azar(gl_FragCoord.xy * .37 + fract(uReloj) * 61.) - .5) * .045;
    c = mix(c, m, dentro);
  }
  gl_FragColor = vec4(c, 1.);
}`;
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
export const curva = (k) => { const q = Math.max(0, Math.min(1, k)); return q * q * q * (q * (q * 6 - 15) + 10); };

/** o = { video, papel, tinta, desde, desdeAlto, enc } · enc: ver TOMAS en Editorial.jsx */
export function crearToma(caja, o) {
  const lienzo = document.createElement('canvas'); caja.replaceChildren(lienzo); // lienzo nuevo cada vez: uno con el contexto perdido ya no revive
  const gl = lienzo.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('sin webgl');
  const pieza = (tipo, src) => { const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const pr = gl.createProgram(); gl.attachShader(pr, pieza(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, pieza(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const lp = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
  const u = {}; ['uVid', 'uTit', 'uRes', 'uB', 'uT', 'uR', 'uCorre', 'uPapel', 'uTinta', 'uAbre', 'uSale', 'uReloj', 'uPie'].forEach((n) => { u[n] = gl.getUniformLocation(pr, n); });
  const textura = (n, px) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v)); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(px)); return t; };
  textura(0, [...rgb(o.papel).map((q) => q * 255), 255]); textura(1, [0, 0, 0, 0]); gl.uniform1i(u.uVid, 0); gl.uniform1i(u.uTit, 1); gl.uniform3fv(u.uPapel, rgb(o.papel)); gl.uniform3fv(u.uTinta, rgb(o.tinta)); gl.uniform1f(u.uPie, o.pie ?? 0.5);
  const sube = (n, src) => { gl.activeTexture(gl.TEXTURE0 + n); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); };

  let vivo = true; let aspecto = 2; let W = 1; let H = 1; let alto = false; let corre = false; let nuevo = false; const suf = Math.min(window.innerWidth, window.innerHeight) < 700 ? '-c' : '';
  const im = new Image(); im.onload = () => { if (vivo && !corre) sube(0, im); if (vivo) o.alListo?.(); }; im.onerror = () => o.alListo?.(); im.src = `${RUTA}${o.video}${suf}.webp`;
  const v = document.createElement('video'); Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'auto', src: `${RUTA}${o.video}${suf}.mp4` }); v.setAttribute('playsinline', '');
  // solo se sube un cuadro cuando de verdad cambió
  const cuadro = () => { nuevo = true; if (vivo) v.requestVideoFrameCallback(cuadro); }; const porCuadro = 'requestVideoFrameCallback' in v; if (porCuadro) v.requestVideoFrameCallback(cuadro);
  const medir = () => { W = lienzo.clientWidth || 1; H = lienzo.clientHeight || 1; const d = Math.min(window.devicePixelRatio || 1, W < 760 ? 1.75 : 2); lienzo.width = Math.round(W * d); lienzo.height = Math.round(H * d); gl.viewport(0, 0, lienzo.width, lienzo.height); alto = W / H < 0.9; }; const ro = new ResizeObserver(medir); ro.observe(lienzo); medir();
  return {
    palabra(p) { aspecto = p.aspecto; sube(1, p.c); },
    /** abre 0 = página · 1 = película a toda la pantalla; sale = qué tanto ha subido la palabra */
    pinta(t, { abre, sale = 1, anda = true }) {
      if (anda && v.paused) v.play().catch(() => {}); if (!anda && !v.paused) v.pause();
      if (v.readyState >= 2 && !v.paused && (nuevo || !porCuadro)) { corre = true; nuevo = false; sube(0, v); }
      const as = W / H; const e = o.enc; const r = alto ? o.desdeAlto : o.desde; const k = curva(abre);
      let b; if (alto) { const w = e.ancho; const h = (w * V) / as; b = [Math.max(0, Math.min(1 - w, e.x - w / 2)), -e.piso * h, w, h]; } else { const w = Math.min(1, as / V); const h = Math.min(1, V / as); b = [(1 - w) / 2, (1 - h) * e.y, w, h]; }
      const z = 1 + 0.1 * (1 - k); gl.uniform4f(u.uB, b[0] + (b[2] * (1 - 1 / z)) / 2, b[1] + (b[3] * (1 - 1 / z)) / 2, b[2] / z, b[3] / z);
      const fx = (e.x - b[0]) / b[2]; gl.uniform2f(u.uCorre, (r[0] + r[2] / 2 - fx) * (1 - k), (alto ? o.bajaAlto || 0 : o.baja || 0) * (1 - k));
      gl.uniform4f(u.uR, r[0] * (1 - k), r[1] * (1 - k), r[2] + (1 - r[2]) * k, r[3] + (1 - r[3]) * k);
      let w = alto ? 0.9 : o.ancho || 0.9; let h = (w * as) / aspecto; const libre = 1 - (o.techo || 110) / H; const tope = alto ? 0.34 : Math.min(o.tope || 0.5, libre - (o.y ?? 0.42)); if (h > tope) { w *= tope / h; h = tope; } const x = alto ? (1 - w) / 2 : o.centro ? (1 - w) / 2 : o.lado === 'der' ? 0.95 - w : 0.05;
      let pal = [x, alto ? (o.yAlto ?? 0.86) - h : o.y ?? 0.42, w, h];
      if (o.abierta) { const g = alto ? o.abiertaAlto : o.abierta; let gw = g.ancho; let gh = (gw * as) / aspecto; const gt = alto ? g.tope : Math.min(g.tope, libre - g.y); if (gh > gt) { gw *= gt / gh; gh = gt; } const gr = [(1 - gw) / 2, g.y, gw, gh]; pal = pal.map((q, i) => q + (gr[i] - q) * k); } // la entrada: la palabra es más grande cuando llena la pantalla
      if (alto && o.cineAlto) pal[1] += (o.cineAlto - pal[1]) * k; // en vertical baja hasta quedar detrás de ella
      gl.uniform4f(u.uT, ...pal); gl.uniform1f(u.uAbre, k); gl.uniform1f(u.uSale, sale); gl.uniform1f(u.uReloj, t); gl.uniform2f(u.uRes, lienzo.width, lienzo.height); gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    cierra() { vivo = false; ro.disconnect(); v.pause(); v.removeAttribute('src'); v.load(); gl.getExtension('WEBGL_lose_context')?.loseContext(); lienzo.remove(); },
  };
}
