import { AMARILLO, PEDAZOS, TAPIZ } from '../sitio/marcaSala';

// LA SALA VIVA. Pinta la foto y la película de la sala en un lienzo y le cambia el color a cada reformer por separado: el tuyo se vuelve
// amarillo y se queda andando, los ocupados se borran al color del piso y los libres se quedan como son. WebGL a mano, un solo cuadro.
// Si el teléfono no trae WebGL regresa null: abajo está la foto y encima los números, y con eso se puede escoger igual.
const VERT = 'attribute vec2 a; varying vec2 p; void main() { p = vec2(a.x * .5 + .5, .5 - a.y * .5); gl_Position = vec4(a, 0., 1.); }';
const FRAG = `precision highp float; varying vec2 p;
uniform sampler2D foto, peli, zona, camas; uniform vec2 tam, corte; uniform vec4 caja; uniform vec3 piso, luz; uniform float hay, canal, brillo, calma, palabra;
const vec3 L = vec3(.3, .59, .11);
void main() {
  vec2 q = clamp((p * tam - caja.xy) / caja.zw, .002, .998);
  float id = floor(texture2D(zona, q).r * 255. / 20. + .5); vec4 e = texture2D(camas, vec2((id + .5) / 16., .5));
  vec3 c = texture2D(foto, q).rgb; if (hay > .5) c = mix(c, texture2D(peli, q).rgb, e.b);
  float s = canal < .5 ? (c.r - c.b) / (c.r + .001) : canal < 1.5 ? (c.r - c.b) / (max(c.r, c.b) + .001) : c.g / (c.r + .001);
  float t = smoothstep(corte.x, corte.y, s); float k = t * step(.5, id); float l = dot(c, L) / brillo;
  vec2 d = (q - luz.xy) * vec2(1., 1.7778); c *= 1. + calma * (.07 - .21 * smoothstep(.06, .5, length(d)));             // la luz se va con tu número; lo demás baja tantito
  float moja = smoothstep(0., .22, e.r * 1.25 - abs(q.x - e.a) / .3);                                              // el amarillo corre desde el centro hacia las orillas
  c = mix(c, piso * clamp(l * 1.04, .55, 1.12), k * e.g * .9 + t * (1. - step(.5, id)) * (1. - palabra));       // en pantallas bajitas la palabra queda en relieve, para que se lea el título
  c = mix(c, vec3(${AMARILLO.join(', ')}) * clamp(l, .36, 1.14), k * moja);
  gl_FragColor = vec4(c, 1.);
}`;

export function creaSala(lienzo, ritmo) {
  const gl = lienzo.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' }); if (!gl) return null;
  const pieza = (tipo, s) => { const o = gl.createShader(tipo); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const prog = gl.createProgram(); gl.attachShader(prog, pieza(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, pieza(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'a'); const a = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const u = Object.fromEntries(['foto', 'peli', 'zona', 'camas', 'tam', 'corte', 'caja', 'piso', 'luz', 'hay', 'canal', 'brillo', 'calma', 'palabra'].map((n) => [n, gl.getUniformLocation(prog, n)]));
  const nada = new Uint8Array([0, 0, 0, 255]); const tex = ['foto', 'peli', 'zona', 'camas'].map((n, i) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); const f = i < 2 ? gl.LINEAR : gl.NEAREST; [[gl.TEXTURE_MIN_FILTER, f], [gl.TEXTURE_MAG_FILTER, f], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v)); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, nada); gl.uniform1i(u[n], i); return t; });
  const sube = (i, de) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, de); };
  // el mapa: de quién es cada pedazo de la imagen
  const m = document.createElement('canvas'); m.width = 450; m.height = 800; const c = m.getContext('2d'); c.fillStyle = '#000'; c.fillRect(0, 0, 450, 800); PEDAZOS.forEach((z, i) => { c.fillStyle = `rgb(${(i + 1) * 20}, 0, 0)`; c.beginPath(); z.forEach(([x, y]) => c.lineTo(x * 450, y * 800)); c.fill(); }); sube(2, m);
  const t = TAPIZ[ritmo]; gl.uniform2f(u.corte, t.de, t.a); gl.uniform1f(u.canal, t.canal); gl.uniform1f(u.brillo, t.luz); gl.uniform3f(u.piso, ...t.piso); const dato = new Uint8Array(64); let peli = 0; const b = (n) => Math.max(0, Math.min(255, Math.round(n * 255)));
  return {
    // los que se quedan quietos usan el primer cuadro de la película y no la foto: así todos traen exactamente el mismo color
    foto: (img) => sube(0, img), pelicula: (v) => { sube(1, v); if (!peli) sube(0, v); peli = 1; },
    /** `camas`: diez { mia, no, anda, x } de 0 a 1. `caja`: dónde va la imagen dentro del lienzo, en puntos. */
    pinta({ w, h, caja, camas, luz, calma, anda, palabra }) {
      const D = Math.min(2, window.devicePixelRatio || 1); const W = Math.round(w * D); const H = Math.round(h * D); if (lienzo.width !== W || lienzo.height !== H) { lienzo.width = W; lienzo.height = H; } gl.viewport(0, 0, W, H);
      dato[2] = b(anda); camas.forEach((q, i) => dato.set([b(q.mia), b(q.no), b(q.anda), b(q.x)], (i + 1) * 4)); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, tex[3]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 16, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, dato);
      gl.uniform2f(u.tam, w, h); gl.uniform4f(u.caja, caja.x, caja.y, caja.w, caja.h); gl.uniform3f(u.luz, luz.x, luz.y, 0); gl.uniform1f(u.calma, calma); gl.uniform1f(u.palabra, palabra); gl.uniform1f(u.hay, peli); gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    cierra() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
