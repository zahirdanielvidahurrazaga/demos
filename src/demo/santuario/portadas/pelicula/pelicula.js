import { mesa, rollo } from './rollo.js';

// LA PELÍCULA DE LA PORTADA. No es 3D en vivo: son cuadros ya hechos (ver scripts/santuario/pelicula) que se escogen según el tiempo y según cuánto se ha bajado.
//   cerca   71 posturas de la dominada, de colgado (0) a arriba (70). Se repite con el tiempo: sube, aguanta, baja, aguanta.
//   viaje   la cámara se aleja hasta la palabra completa. Lo mueve el scroll. Empieza y acaba con la persona arriba.
//   lejos   la persona suelta, con fondo transparente, ya de lejos. Sigue con el tiempo, encima de la palabra quieta o del cambio a Elite.
//   elite   la palabra sin persona: SANTUARIO se cierra y se abre ELITE. Lo mueve el scroll.
const tope = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mezcla = (a, b, t) => a + (b - a) * t;
const calma = (t) => { const x = tope(t); return x * x * (3 - 2 * x); };
const SUBE = 1.4; const ARRIBA = 0.24; const BAJA = 1.95; const ABAJO = 0.36; const VUELTA = SUBE + ARRIBA + BAJA + ABAJO;

/** En qué parte del recorrido va, según cuánto se ha bajado (p de 0 a 1): viaje de la cámara y paso a Elite. */
export const etapas = (p) => ({ v: tope((p - 0.03) / 0.54), e: tope((p - 0.66) / 0.27) });

/** Qué postura toca en este momento de la vuelta (de 0, colgado, a u, arriba). */
const postura = (t, u) => { const x = ((t % VUELTA) + VUELTA) % VUELTA; if (x < SUBE) return (x / SUBE) * u; if (x < SUBE + ARRIBA) return u; if (x < SUBE + ARRIBA + BAJA) return (1 - (x - SUBE - ARRIBA) / BAJA) * u; return 0; };
const T_ARRIBA = SUBE + 0.001;
/** Persigue una meta sin arrancones: gana y pierde velocidad de a poco. Devuelve [valor, velocidad]. */
const sigue = (x, vel, meta, dt, tope_) => { const falta = meta - x; if (Math.abs(falta) < 1.5e-3 && Math.abs(vel) < 0.4) return [meta, 0]; const quiere = tope(falta * 11, -tope_, tope_); const v = vel + tope(quiere - vel, -dt * 16, dt * 16); const y = x + v * dt; return (meta - y) * falta < 0 ? [meta, 0] : [y, v]; };

/** Dónde cae la imagen de cerca: llena la pantalla con la persona donde debe. La usa el lienzo y también la foto que se ve mientras carga, para que no brinque al cambiar. */
export function encuadreCerca(alto, cw, ch, { W, H, persona, viga }, cabeza, aire) {
  if (alto) { const k = Math.max(cw / W, (ch * 0.8) / H); return { k, x: (cw - k * W) / 2, y: Math.min(0, cabeza + aire - viga * k * H) }; }
  const k = Math.max(cw / W, ch / H); return { k, x: tope(cw / 2 - persona * k * W, cw - k * W, 0), y: tope(ch * 0.44 - 0.42 * k * H, ch - k * H, 0) };
}
const HOLGURA = 0.055; // de cerca la imagen va un poquito más grande: al bajar se aleja luego luego, aunque la persona todavía esté terminando de subir
const acerca = (de, z, persona, W, ch) => { const cx = persona * W * de.k + de.x; const cy = ch * 0.45; return { k: de.k * z, x: cx - (cx - de.x) * z, y: cy - (cy - de.y) * z }; };
export function fotoCerca(alto, w, h, arriba) { const q = alto ? { W: 810, H: 1440, persona: 0.56, viga: 0.185 } : { W: 1600, H: 900, persona: 0.7, viga: 0 }; const e = acerca(encuadreCerca(alto, w, h, q, (alto ? 74 : 80) + arriba, 6), 1 + HOLGURA, q.persona, q.W, h); return { left: e.x, top: e.y, width: q.W * e.k, height: q.H * e.k }; }

export async function montar(lienzo, { alto, alAvanzar, quieto }) {
  const base = `/santuario/pelicula/${alto ? 'v' : 'h'}/`; const g = await (await fetch(`${base}guion.json`)).json();
  const { ancho: W, alto: H } = g; const R = {}; for (const n of ['cerca', 'viaje', 'lejos', 'elite']) R[n] = rollo(n, `${base}${n}.bin`, g[n]);
  const corte = new AbortController(); const movil = Math.min(window.screen.width, window.screen.height) < 700; const M = mesa(movil ? 26 : 64); const c = lienzo.getContext('2d', { alpha: false });
  let cw = 1; let ch = 1; let dpr = 1; let arriba = 0; let grano = null; const quietas = [null, null]; // la palabra quieta, más nítida
  const s = { t: T_ARRIBA, v: 0, e: 0, modo: 'cerca', vv: 0, ve: 0, u: null, du: 0, px: 0, py: 0, pintado: false, dir: 1, sale: 0, media: 1 / 60, lento: false };
  const arribaC = R.cerca.n - 1; const ultimo = R.lejos.n - 1;

  // el grano de cine: une los cuadros entre sí y tapa los cortes
  (() => { const q = document.createElement('canvas'); q.width = q.height = 220; const x = q.getContext('2d'); const d = x.createImageData(220, 220); for (let i = 0; i < d.data.length; i += 4) { const z = Math.random() + Math.random() - 1; d.data[i] = d.data[i + 1] = d.data[i + 2] = z > 0 ? 255 : 0; d.data[i + 3] = Math.abs(z) * 15; } x.putImageData(d, 0, 0); grano = q; })();

  const bajando = (async () => { await R.cerca.baja((x) => alAvanzar?.(x), corte.signal); await R.viaje.baja(null, corte.signal); await R.lejos.baja(null, corte.signal); await R.elite.baja(null, corte.signal); for (const [i, n] of ['santuario', 'elite'].entries()) { const b = await (await fetch(`${base}${n}.webp`, { signal: corte.signal })).blob(); if (typeof createImageBitmap === 'function') quietas[i] = await createImageBitmap(b); } })();
  bajando.catch(() => {});

  // ── Encuadre: dónde cae la imagen en la pantalla ──
  // De cerca llena la pantalla. De lejos, la palabra completa cabe entre el encabezado y el texto de abajo, sea cual sea la forma de la pantalla.
  const cabeza = () => ((alto ? 74 : 80) + arriba) * dpr; const pie = () => (alto ? 128 : 104) * dpr;
  const deCerca = () => encuadreCerca(alto, cw, ch, { W, H, persona: g.persona, viga: g.viga }, cabeza(), 6 * dpr);
  function deLejos([x0, y0, x1, y1]) {
    const bw = (x1 - x0) * W; const bh = (y1 - y0) * H; const lleno = Math.max(cw / W, ch / H); const a = cabeza(); const b = ch - pie(); const orilla = alto ? 22 * dpr : cw * 0.02;
    const cabe = Math.min((cw - 2 * orilla) / bw, (b - a) / bh); const k = alto ? cabe : Math.min(lleno, cabe); let x = cw / 2 - ((x0 + x1) / 2) * W * k; let y = (a + b) / 2 - ((y0 + y1) / 2) * H * k;
    if (k * W >= cw) x = tope(x, cw - k * W, 0); if (k * H >= ch) y = tope(y, ch - k * H, 0); return { k, x, y };
  }
  const junta = (a, b, t) => { const k = a.k * (b.k / a.k) ** t; const z = Math.abs(b.k / a.k - 1) < 1e-3 ? t : (k - a.k) / (b.k - a.k); return { k, x: mezcla(a.x, b.x, z), y: mezcla(a.y, b.y, z) }; };

  /** Entre un cuadro y el siguiente la cámara sigue moviéndose: el cuadro se acerca un poquito alrededor de la barra. */
  const entre = (E, lista, f, j) => { const a = Math.floor(f); const b = Math.min(a + 1, lista.length - 1); const u = f - a; const [x, y, e] = lista[a].map((v, i) => (i < 2 ? mezcla(v, lista[b][i], u) : v * (lista[b][i] / v) ** u)); const q = lista[j]; const z = e / q[2]; return { k: E.k * z, x: E.x + (x - q[0] * z) * W * E.k, y: E.y + (y - q[1] * z) * H * E.k }; };

  const pose = (n) => (s.u === null ? postura(s.t, n) : s.u * n);

  function pinta() {
    const { modo } = s; const color = g.fondos[0].map((v, i) => Math.round(mezcla(v, g.fondos[1][i], calma((s.e - 0.2) / 0.6)))); const fondo = `rgb(${color})`; const nada = `rgba(${color},0)`;
    let E; let img; const pide = [];
    if (modo === 'cerca') {
      const paso = s.lento ? 2 : 1; const cual = (t) => Math.round(postura(t, arribaC) / paso) * paso; const i = Math.round(pose(arribaC) / paso) * paso; const x = M.toma(R.cerca, i); E = acerca(deCerca(), 1 + HOLGURA * (1 - s.sale), g.persona, W, ch); E.x += s.px * dpr * 7; E.y += s.py * dpr * 4; img = x?.[0];
      pide.push([R.cerca, i]); for (let k = 1; k <= (movil ? 9 : 16); k += 1) pide.push([R.cerca, s.u === null ? cual(s.t + k * 0.021 * paso) : Math.min(arribaC, i + k * 2)]); if (s.u !== null || s.t % VUELTA > SUBE * 0.6 || s.sale > 0) for (let k = 0; k < 5; k += 1) pide.push([R.viaje, k]);
    } else {
      const lista = modo === 'viaje' ? g.viaje.barra : g.elite.barra; const r = R[modo === 'viaje' ? 'viaje' : 'elite']; const f = (modo === 'viaje' ? s.v : s.e) * (r.n - 1); const i = Math.ceil(f - 0.02);
      E = modo === 'viaje' ? junta(deCerca(), deLejos(g.palabras[0]), calma(s.v)) : junta(deLejos(g.palabras[0]), deLejos(g.palabras[1]), calma(s.e)); let x = M.toma(r, i); if (!x && modo !== 'viaje') x = M.toma(R.viaje, R.viaje.n - 1); const base_ = E; if (x) { img = x[0]; if (x[1] < lista.length) E = entre(base_, lista, f, x[1]); } if (modo === 'viaje' && s.sale < 1) E = acerca(E, 1 + HOLGURA * (1 - s.sale), g.persona, W, ch);
      for (let k = 0; k < 9; k += 1) { pide.push([r, tope(i + k * s.dir, 0, r.n - 1)]); if (k && k < 4) pide.push([r, tope(i - k * s.dir, 0, r.n - 1)]); }
      if (modo === 'viaje' && s.v > 0.75) { pide.push([R.elite, 0]); for (let k = 0; k < 8; k += 1) pide.push([R.lejos, ultimo - k]); } if (modo === 'viaje' && s.v < 0.25) for (let k = 0; k < 8; k += 1) pide.push([R.cerca, arribaC - k]);
      if (modo === 'elite') { s.base = base_; const q = s.e < 0.001 ? quietas[0] : s.e > 0.999 ? quietas[1] : null; if (q) { img = q; E = base_; } }
    }
    c.fillStyle = fondo; c.fillRect(0, 0, cw, ch); if (img) c.drawImage(img, E.x, E.y, W * E.k, H * E.k);
    if (modo === 'elite') {
      // la persona, encima: se acomoda en la barra del cuadro que toca
      const i = Math.round(pose(ultimo)); const x = M.toma(R.lejos, i); const { caja, barra, ancho } = g.lejos; const f = s.e * (R.elite.n - 1); const a = Math.floor(f); const b = Math.min(a + 1, R.elite.n - 1); const q = g.elite.barra[a].map((v, n) => mezcla(v, g.elite.barra[b][n], f - a)); const z = (q[2] * W * s.base.k) / (barra[2] * ancho); const X = s.base.x + q[0] * W * s.base.k; const Y = s.base.y + q[1] * H * s.base.k;
      if (x) c.drawImage(x[0], X + (caja[0] - barra[0] * ancho) * z, Y + (caja[1] - barra[1] * g.lejos.alto) * z, caja[2] * z, caja[3] * z);
      pide.unshift([R.lejos, i]); for (let k = 1; k <= 12; k += 1) pide.push([R.lejos, Math.round(postura(s.t + k * 0.045, ultimo))]); if (s.e < 0.02) pide.push([R.viaje, R.viaje.n - 1], [R.viaje, R.viaje.n - 2], [R.viaje, R.viaje.n - 3]);
    }
    M.pide(pide);
    // orillas: donde la imagen no llega, se pierde en el color del fondo
    const orilla = (x, y, w, h, gx0, gy0, gx1, gy1) => { const d = c.createLinearGradient(gx0, gy0, gx1, gy1); d.addColorStop(0, fondo); d.addColorStop(0.35, `rgba(${color},.82)`); d.addColorStop(1, nada); c.fillStyle = d; c.fillRect(x, y, w, h); };
    const x0 = E.x; const y0 = E.y; const x1 = E.x + W * E.k; const y1 = E.y + H * E.k; const tamaño = (falta) => tope(falta * 2.6, 24 * dpr, 0.1 * W * E.k);
    let m;
    if (x0 > 0.5) { m = tamaño(x0); orilla(x0 - 1, 0, m, ch, x0, 0, x0 + m, 0); } if (x1 < cw - 0.5) { m = tamaño(cw - x1); orilla(x1 - m, 0, m + 1, ch, x1, 0, x1 - m, 0); } if (y0 > 0.5) { m = tamaño(y0); orilla(0, y0 - 1, cw, m, 0, y0, 0, y0 + m); } if (y1 < ch - 0.5) { m = tamaño(ch - y1); orilla(0, y1 - m, cw, m + 1, 0, y1, 0, y1 - m); }
    // el texto de abajo: de cerca las piernas se pierden antes; de lejos la palabra se ve completa hasta el piso
    if (alto) { const p = pie(); const q = modo === 'cerca' ? 0 : modo === 'viaje' ? calma(s.v * 1.3) : 1; const y0_ = ch - p * mezcla(2, 1.02, q); const d = c.createLinearGradient(0, y0_, 0, ch - p * mezcla(0.92, 0.6, q)); d.addColorStop(0, nada); d.addColorStop(1, fondo); c.fillStyle = d; c.fillRect(0, y0_, cw, ch - y0_ + 1); }
    if (grano) { const p = c.createPattern(grano, 'repeat'); const q = dpr * 0.9; c.save(); c.scale(q, q); const dx = Math.random() * 220; const dy = Math.random() * 220; c.translate(-dx, -dy); c.fillStyle = p; c.fillRect(0, 0, cw / q + 220, ch / q + 220); c.restore(); }
    s.pintado = s.pintado || !!img; return !!img;
  }

  return {
    /** arriba: cuánto ocupa la barra de KaiZen, para que la palabra completa quepa debajo */
    medir(w, h, d, y = 0) { dpr = d; arriba = y; cw = Math.max(1, Math.round(w * d)); ch = Math.max(1, Math.round(h * d)); if (lienzo.width !== cw || lienzo.height !== ch) { lienzo.width = cw; lienzo.height = ch; } },
    /** p: cuánto se ha bajado · dt: segundos desde el cuadro anterior · cursor: de -1 a 1 · t: fija el segundo de la dominada (capturas) */
    pinta(p, dt, cursor, t = null) {
      const q = etapas(p); const clavado = t !== null; const antesV = s.v; const antesE = s.e; s.media = s.media * 0.97 + dt * 0.03; if (s.media > 0.026) s.lento = true; s.sale = calma(p / 0.1); s.px += (cursor.x * -1 - s.px) * Math.min(1, dt * 3); s.py += (cursor.y * -1 - s.py) * Math.min(1, dt * 3);
      // La postura y la cámara tienen que coincidir al cambiar de tramo: siempre se cambia con la persona arriba. Si le falta, termina la subida más rápido, sin brincos.
      const acaba = () => {
        if (s.u === null) { const x_ = ((s.t % VUELTA) + VUELTA) % VUELTA; s.u = postura(s.t, 1); s.du = x_ < SUBE ? 1 / SUBE : x_ > SUBE + ARRIBA && x_ < SUBE + ARRIBA + BAJA ? -1 / BAJA : 0; }
        const w = 11.5; const n = Math.max(1, Math.ceil(dt / 0.009)); for (let k = 0; k < n; k += 1) { s.du += (w * w * (1 - s.u) - 2 * w * s.du) * (dt / n); s.u = tope(s.u + s.du * (dt / n)); }
        if (s.u < 0.94) return false; s.u = null; s.t = T_ARRIBA; return true;
      };
      const arriba_ = () => (s.u === null && Math.round(postura(s.t, ultimo)) === ultimo) || acaba(); const corre = () => { if (s.u !== null) { s.t = s.u * SUBE; s.u = null; } if (!quieto) s.t += dt; };
      if (clavado) { s.t = t; s.u = null; s.modo = q.v <= 0 ? 'cerca' : q.v < 1 ? 'viaje' : 'elite'; s.v = q.v; s.e = q.e; return pinta(); }
      if (s.modo === 'cerca') { s.v = 0; s.e = 0; if (q.v > 0) { if (arriba_()) { s.t = T_ARRIBA; s.modo = 'viaje'; s.vv = 0; } } else corre(); }
      if (s.modo === 'viaje') { s.e = 0; [s.v, s.vv] = sigue(s.v, s.vv, q.v, dt, 1.6); if (s.v <= 0 && q.v <= 0) { s.modo = 'cerca'; s.t = T_ARRIBA; } else if (s.v >= 1 && q.v >= 1) { s.modo = 'elite'; s.t = T_ARRIBA; s.ve = 0; } }
      else if (s.modo === 'elite') { s.v = 1; [s.e, s.ve] = sigue(s.e, s.ve, q.e, dt, 1.7); if (q.v < 1 && s.e <= 0) { if (arriba_()) { s.modo = 'viaje'; s.t = T_ARRIBA; s.vv = 0; } } else corre(); }
      const d = s.v - antesV + s.e - antesE; if (Math.abs(d) > 1e-5) s.dir = d > 0 ? 1 : -1;
      return pinta();
    },
    /** Dónde empieza el hueco negro de abajo a la izquierda, para poner ahí el texto sin tapar a la persona. */
    hueco: () => { const d = deCerca(); return alto ? 0 : (d.x + g.hueco * W * d.k) / dpr; },
    estado: () => ({ ...s, llegaron: Object.fromEntries(Object.entries(R).map(([k, r]) => [k, r.llegaron])) }),
    soltar() { corte.abort(); M.cierra(); quietas.forEach((q) => q?.close?.()); },
  };
}
