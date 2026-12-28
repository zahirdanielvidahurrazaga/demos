import { useCallback, useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Check, Loader2, X } from 'lucide-react';
import { Pantalla } from '../movil/Capas';
import { lleva, quieto, toque } from '../movil/gestos';
import { Cuenta } from '../cafe/Movibles';
import { ocupados, ritmoDe } from '../sitio/marcaRitmos';
import { LUGARES } from '../sitio/marcaSala';
import { comoSeLlama } from './lugares';
import { creaSala } from './motorSala';
import { Amarilla } from './Tarjeta';
import './cama.css';

// ESCOGES TU REFORMER EN LA SALA. Nace de la tarjeta que tocaste en la clase y regresa ahí al jalarla. Es la misma sala en 3D del sitio, del
// color de su intensidad: al tocar un reformer se pinta de amarillo desde que bajas el dedo, y tu número brinca hasta él. El número también
// se agarra y se lleva a otro. Abajo, fijo, el botón con el que apartas. Quién manda en la reserva: HojaClase.jsx (`alElegir`).
export default function Sala({ dato, ...p }) {
  const [ultimo, setUltimo] = useState(dato); if (dato && dato !== ultimo) setUltimo(dato);
  return ultimo && <Cuarto key={ultimo.k} {...ultimo} {...p} abierta={Boolean(dato)} alFin={() => setUltimo((x) => (x === ultimo ? null : x))} />;
}

const V = LUGARES.v; const ARRIBA = 0.262; const ABAJO = 0.742; const LETRAS = 0.115;   // de dónde a dónde van los reformers en la imagen, y dónde empieza la palabra
const acerca = (x, a, dt, w) => (Math.abs(a - x) < 0.002 ? a : x + (a - x) * (1 - Math.exp(-dt * w)));

function Cuarto({ clase, llave, origen, tenia, mio, abierta, alFin, alCerrar, alElegir }) {
  const r = ritmoDe(clase.title); const [cama, Cama] = comoSeLlama(clase.title); const quedan = clase.spots ?? 0;
  const llenos = useMemo(() => ocupados({ id: llave, cupo: clase.max_spots || 10, lugares: Math.max(0, quedan) }, mio), [llave, clase.max_spots, quedan, mio]);
  const [toco, setToco] = useState(tenia); const elegido = toco !== null && !llenos.has(toco) ? toco : null;
  const [va, setVa] = useState(false); const [listo, setListo] = useState(false); const [dice, setDice] = useState(null); const [medida, setMedida] = useState(null);
  const caja = useRef(null); const gota = useRef(null); const foto = useRef(null); const peli = useRef(null); const v = useRef({ elegido, llenos, prensa: null, sitios: [], medida: null, arrastra: null });
  useLayoutEffect(() => { v.current.elegido = elegido; v.current.llenos = llenos; });

  // ── dónde cae la imagen: los reformers siempre caben completos entre el título y el botón ──
  useLayoutEffect(() => {
    const el = caja.current; const mide = () => {
      const w = el.clientWidth; const h = el.clientHeight; const cab = el.querySelector('.cm-cab'); const de = cab.offsetTop + cab.offsetHeight; const a = el.querySelector('.cm-pie').offsetTop; const hueco = Math.max(120, a - de);
      const iw = Math.min(w, (hueco / (ABAJO - ARRIBA)) * (9 / 16)); const ih = (iw * 16) / 9; const todo = (ABAJO - LETRAS) * ih; const y = todo <= hueco ? de + (hueco - todo) * 0.42 - LETRAS * ih : a - ABAJO * ih; const x = (w - iw) / 2;
      const m = { w, h, caja: { x, y, w: iw, h: ih }, palabra: todo <= hueco + 24 ? 1 : 0.08 }; v.current.medida = m; v.current.sitios = V.map(([px, py]) => [x + px * iw, y + py * ih]); v.current.mide = true; setMedida({ ...m, sitios: v.current.sitios });
    }; mide(); const ro = new ResizeObserver(mide); ro.observe(el); return () => ro.disconnect();
  }, []);

  // ── el ciclo: el color de cada reformer, la luz y tu número. Un solo resorte para todo lo que brinca ──
  useEffect(() => {
    const lienzo = document.createElement('canvas'); const s = v.current; const calla = quieto(); const im = foto.current; const pe = peli.current; const g = gota.current; const motor = creaSala(lienzo, r.id); lienzo.setAttribute('aria-hidden', 'true'); if (motor) im.parentElement.after(lienzo);
    const camas = V.map(([x]) => ({ mia: 0, no: 0, anda: 1, x })); let id = 0; let antes = performance.now(); const nacio = antes; let lista = false; let cuadro = -1; let calma = 0; let n = { x: 0, y: 0, vx: 0, vy: 0, e: 0, ve: 0 }; let puesta = false; let firma = '';
    const pon = () => { if (!lista && im.complete && im.naturalWidth && motor) { motor.foto(im); lista = true; lienzo.dataset.lista = ''; } }; if (!calla) pe.play?.().catch(() => {});
    const corre = (t) => {
      const dt = Math.max(0, Math.min(0.034, (t - antes) / 1000)); antes = t; pon(); const hay = s.elegido !== null; const edad = (t - nacio) / 1000;
      camas.forEach((q, i) => { const mia = i === s.elegido; const no = s.llenos.has(i) && (calla || edad > 0.34 + i * 0.045); const pide = mia ? 1 : i === s.prensa && !s.llenos.has(i) ? 0.42 : 0; q.mia = calla ? pide : acerca(q.mia, pide, dt, pide > q.mia ? 8.5 : 11); q.no = calla ? Number(no) : acerca(q.no, no ? 1 : 0, dt, 7); q.anda = calla ? 0 : acerca(q.anda, hay ? Number(mia) : no ? 0 : 1, dt, 6); });
      calma = calla ? Number(hay) : acerca(calma, hay ? 1 : 0, dt, 5);
      // tu número: va al reformer escogido o al dedo
      const lugar = hay && s.sitios[s.elegido]; const dedo = s.arrastra; const meta = dedo ? [dedo.x, dedo.y] : lugar; const grande = dedo ? 1.34 : hay ? 1 : 0;
      if (meta) {
        if (!puesta || calla || s.mide) { n = { ...n, x: meta[0], y: meta[1], vx: 0, vy: 0 }; puesta = true; s.mide = false; }
        const w = dedo ? 34 : 15.5; const am = dedo ? 1 : 0.66; for (let i = 0; i < 8; i += 1) { const h = dt / 8; n.vx += (w * w * (meta[0] - n.x) - 2 * am * w * n.vx) * h; n.vy += (w * w * (meta[1] - n.y) - 2 * am * w * n.vy) * h; n.x += n.vx * h; n.y += n.vy * h; }
      } else puesta = false;
      if (calla) n.e = grande; else for (let i = 0; i < 8; i += 1) { const h = dt / 8; n.ve += (300 * (grande - n.e) - 20 * n.ve) * h; n.e += n.ve * h; }
      const vel = Math.hypot(n.vx, n.vy); const est = Math.min(0.32, vel / 3400); const ang = vel > 20 ? Math.atan2(n.vy, n.vx) : 0; const e = Math.max(0, n.e);
      g.style.transform = `translate3d(${n.x.toFixed(2)}px, ${n.y.toFixed(2)}px, 0) rotate(${ang.toFixed(3)}rad) scale(${(e * (1 + est)).toFixed(3)}, ${(e * (1 - est * 0.7)).toFixed(3)}) rotate(${(-ang).toFixed(3)}rad)`; g.style.visibility = e > 0.02 ? 'visible' : 'hidden';
      if (lista && s.medida) {
        const nuevo = !calla && pe.readyState >= 2 && !pe.paused && pe.currentTime !== cuadro; if (nuevo) { motor.pelicula(pe); cuadro = pe.currentTime; }
        const c = s.medida.caja; const luz = { x: (n.x - c.x) / c.w, y: (n.y - c.y) / c.h }; const f = `${s.medida.w}.${s.medida.h}.${c.y}|${calma.toFixed(3)}|${hay ? `${luz.x.toFixed(3)}.${luz.y.toFixed(3)}` : ''}|${camas.map((q) => `${q.mia.toFixed(3)}${q.no.toFixed(3)}${q.anda.toFixed(3)}`).join()}`;
        if (nuevo || f !== firma) { firma = f; motor.pinta({ ...s.medida, camas, luz, calma, anda: calla ? 0 : 1 }); }
      }
      id = requestAnimationFrame(corre);
    };
    id = requestAnimationFrame(corre); return () => { cancelAnimationFrame(id); motor?.cierra(); lienzo.remove(); };
  }, [r.id]);

  const escoge = (n) => { if (va || listo) return; if (llenos.has(n)) { setDice((d) => ({ n, k: (d?.k || 0) + 1 })); return; } setDice(null); setToco(n); };
  const cerca = (x, y) => { let mejor = v.current.elegido; let d = Infinity; v.current.sitios.forEach(([a, b], i) => { if (v.current.llenos.has(i)) return; const q = Math.hypot((a - x) * 0.55, b - y); if (q < d) { d = q; mejor = i; } }); return mejor; };

  // ── agarrar tu número y llevarlo a otro reformer ──
  const toma = useEffectEvent(() => { const [x, y] = v.current.sitios[v.current.elegido]; v.current.arrastra = { x, y, x0: x, y0: y }; toque(10); });
  const mueve = useEffectEvent((dx, dy) => { const a = v.current.arrastra; if (!a) return; a.x = a.x0 + dx; a.y = a.y0 + dy; const n = cerca(a.x, a.y); if (n !== v.current.elegido) { v.current.elegido = n; toque(8); setDice(null); setToco(n); } });
  const puede = useEffectEvent(() => v.current.elegido !== null && !va && !listo); const suelta = useEffectEvent(() => { v.current.arrastra = null; toque(6); });
  useEffect(() => lleva(gota.current, { puede: () => puede(), toma: () => toma(), mueve: (x, y) => mueve(x, y), suelta: () => suelta() }), []);
  useEffect(() => { const f = () => { v.current.prensa = null; }; window.addEventListener('pointerup', f); window.addEventListener('pointercancel', f); return () => { window.removeEventListener('pointerup', f); window.removeEventListener('pointercancel', f); }; }, []);

  // se llenó mientras escogías: de regreso a la clase, que ya ofrece la lista de espera
  const vete = useEffectEvent(() => alCerrar()); useEffect(() => { if (abierta && tenia === null && mio === null && quedan <= 0 && !va && !listo) vete(); }, [abierta, tenia, mio, quedan, va, listo]);

  const aparta = async () => {
    if (elegido === null || va || listo) return; if (elegido === tenia) { alCerrar(); return; } setVa(true); setDice(null); const x = await alElegir(elegido); setVa(false);
    if (x === true) { setListo(true); setTimeout(() => { if (caja.current) alCerrar(); }, quieto() ? 60 : 640); } else if (x === 'cierra') alCerrar(); else setDice((d) => ({ error: x || 'No se pudo apartar. Inténtalo de nuevo.', k: (d?.k || 0) + 1 }));
  };

  // con las flechas del teclado se camina por la sala, brincando los ocupados
  const flecha = (e) => { const paso = { ArrowUp: -2, ArrowDown: 2, ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!paso) return; e.preventDefault(); const de = Number(e.target.closest('[data-n]')?.dataset.n ?? elegido ?? 0); for (let n = de + paso; n >= 0 && n < 10; n += paso) { if (!llenos.has(n)) { escoge(n); caja.current.querySelector(`[data-n="${n}"]`)?.focus(); return; } } };
  const primero = elegido ?? V.findIndex((_, i) => !llenos.has(i)); const sitios = medida?.sitios || []; const pasoAlto = sitios.length ? sitios[2][1] - sitios[0][1] : 44; const ancho = sitios.length ? (sitios[1][0] - sitios[0][0]) * 0.98 : 100;
  const cierra = useCallback(() => alCerrar(), [alCerrar]); const f = `/alma/marca/sala-${r.id}-v`;
  const texto = dice?.error || (dice ? `El ${dice.n + 1} ya está ocupado` : tenia !== null && elegido === tenia ? `Tienes el ${cama} ${tenia + 1}` : quedan === 1 && tenia === null ? 'Queda 1 lugar' : quedan > 0 ? `${quedan === 1 ? 'Hay 1 libre' : `Hay ${quedan} libres`}` : `No hay otro ${cama} libre`);
  return (
    <Pantalla libre modo="zoom" sobre=".ak-encima.de-clase .ak-capa" abierta={abierta} origen={origen} alCerrar={cierra} alFin={alFin} titulo={`Escoge tu ${cama}`} className="cm-sala" data-ritmo={r.id}>
      <div ref={caja} className="cm-cuarto" data-rollo data-listo={listo} data-elige={elegido !== null}>
        <div className="cm-imagen" style={medida && { left: medida.caja.x, top: medida.caja.y, width: medida.caja.w, height: medida.caja.h }} aria-hidden="true"><video ref={peli} src={`${f}.mp4`} muted loop playsInline preload="auto" tabIndex={-1} /><img ref={foto} src={`${f}.webp`} alt="" />{elegido !== null && <Amarilla ritmo={r.id} n={elegido} />}</div>
        <i className="cm-velo" />
        <header className="cm-cab"><h2>{tenia === null ? `Escoge tu ${cama}` : `Cambia de ${cama}`}</h2><button type="button" className="ak-x cm-x" aria-label="Cerrar" onClick={cierra}><X size={21} strokeWidth={2.4} /></button></header>
        <div className="cm-camas" role="radiogroup" aria-label={`Escoge tu ${cama}`} onKeyDown={flecha}>
          {sitios.map(([x, y], n) => { const no = llenos.has(n); return (
            <button key={n} type="button" role="radio" data-n={n} aria-checked={elegido === n} aria-disabled={no} aria-label={`${Cama} ${n + 1}${no ? ', ocupado' : ''}`} tabIndex={n === primero ? 0 : -1} data-tiembla={dice?.n === n ? dice.k % 2 : undefined}
              style={{ left: x, top: y, width: ancho, height: Math.max(44, pasoAlto), '--i': n }} onPointerDown={() => { if (!va && !listo) v.current.prensa = n; }} onClick={() => escoge(n)}><b>{n + 1}</b></button>
          ); })}
        </div>
        <div ref={gota} className="cm-gota" aria-hidden="true"><b>{listo ? <Check size={24} strokeWidth={3.4} className="ak-palomea" /> : elegido !== null && <Cuenta n={elegido + 1} />}</b></div>
        <div className="cm-pie">
          <p role="status" data-mal={Boolean(dice)} key={dice?.k || 'bien'}>{texto}</p>
          {elegido === null ? <span className="cm-pista">Toca el {cama} que quieras</span>
            : <button type="button" className="ak-boton marca ancho" disabled={va} aria-label={listo ? 'Listo' : undefined} onClick={aparta}>{va ? <><Loader2 className="ak-gira" size={19} />{tenia === null ? 'Apartando' : 'Cambiando'}</> : listo ? <>Listo, es tuyo</> : elegido === tenia ? 'Quedarme con este' : <>{tenia === null ? 'Apartar el' : 'Cambiar al'} {cama} <Cuenta n={elegido + 1} /></>}</button>}
        </div>
      </div>
    </Pantalla>
  );
}
