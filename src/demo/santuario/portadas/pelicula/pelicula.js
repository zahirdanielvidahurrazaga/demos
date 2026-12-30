import { mesa, rollo } from './rollo.js';
import { GUION } from './guion.js';

// LA PERSONA DE LA PORTADA. No es 3D en vivo: son 71 posturas ya hechas, de colgado (0) a arriba (70), con fondo transparente (ver scripts/santuario/pelicula).
// La palabra es una foto quieta y él va encima, en su propio lienzo del tamaño de su recorte: solo se vuelve a pintar cuando cambia de postura.
const tope = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const SUBE = 1.4; const ARRIBA = 0.24; const BAJA = 1.95; const ABAJO = 0.36; const VUELTA = SUBE + ARRIBA + BAJA + ABAJO;
/** Qué postura toca en el segundo t de la vuelta: sube, aguanta, baja, aguanta. */
const postura = (t, u) => { const x = ((t % VUELTA) + VUELTA) % VUELTA; if (x < SUBE) return (x / SUBE) * u; if (x < SUBE + ARRIBA) return u; if (x < SUBE + ARRIBA + BAJA) return (1 - (x - SUBE - ARRIBA) / BAJA) * u; return 0; };

/** Dónde cae la foto para que la palabra (y el símbolo, si va) quepa completa entre el encabezado y el texto de abajo, en cualquier pantalla. Medidas en px de CSS. */
export function acomoda({ parada, simbolo, w, h, arriba, abajo }) {
  const g = GUION[parada ? 'v' : 'h']; const [x0, y0, x1, y1] = g.palabra; const mas = simbolo ? g.mas : 0; const alto = g.alto + mas; const a = simbolo ? g.punta : y0; const b = y1 + mas; const orilla = parada ? 20 : Math.max(24, w * 0.03);
  const k = Math.min((w - 2 * orilla) / (x1 - x0), (h - arriba - abajo) / (b - a)); const y = arriba + (h - arriba - abajo) * (parada || simbolo ? 0.5 : 0.56) - ((a + b) / 2) * k; const [cx, cy, cw, ch] = g.persona.caja; const x = w / 2 - ((x0 + x1) / 2) * k;
  return { foto: { left: x, top: y, width: g.ancho * k, height: alto * k }, el: { left: x + cx * k, top: y + (cy + mas) * k, width: cw * k, height: ch * k } };
}

export async function montar(lienzo, { parada, alAvanzar }) {
  const o = parada ? 'v' : 'h'; const g = GUION[o].persona; const r = rollo('persona', `/santuario/portada/${o}/persona.bin`, g); const corte = new AbortController(); const M = mesa(parada ? 40 : 71); const c = lienzo.getContext('2d'); const [, , W, H] = g.caja; lienzo.width = W; lienzo.height = H; let ultima = -1; let t = 0;
  await r.baja((x) => alAvanzar?.(x), corte.signal);
  return {
    /** dt: segundos desde el cuadro anterior · fijo: clava el segundo de la dominada (capturas). Dice si ya hay algo pintado. */
    pinta(dt, fijo = null) {
      t = fijo ?? t + dt; const n = r.n - 1; const cual = (s) => Math.round(tope(postura(s, n), 0, n)); const i = cual(t); const pide = [[r, i]]; for (let k = 1; k <= 14; k += 1) pide.push([r, cual(t + k * 0.03)]); M.pide(pide);
      const x = M.toma(r, i); if (!x) return ultima >= 0; if (x[1] !== ultima) { ultima = x[1]; c.clearRect(0, 0, W, H); c.drawImage(x[0], 0, 0); } return true;
    },
    soltar() { corte.abort(); M.cierra(); },
  };
}
