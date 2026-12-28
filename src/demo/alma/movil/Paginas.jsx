import { useEffect, useEffectEvent, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import { CalendarDays, House, QrCode, TrendingUp, UserRound } from 'lucide-react';
import { onda } from '../sitio/marcaRitmos';
import { arrastre, PESTANAS, quieto, toque } from './gestos';
import { crearPaginas } from './motores';

// Las cuatro pestañas y la barra. Se cambia tocando, deslizando la pantalla o pasando el dedo por la barra; la píldora amarilla va con el dedo.

export function Pestana({ on, titulo, actualiza, alRodar, children }) {
  const caja = useRef(null); const antes = useRef(0);
  const rueda = (e) => { const y = e.currentTarget.scrollTop; caja.current.querySelectorAll('[data-y]').forEach((n) => n.style.setProperty('--y', y)); if (Math.abs(y - antes.current) > 8) { alRodar(y > 140 && y > antes.current); antes.current = y; } };
  return (
    <section ref={caja} className="ak-tab" inert={!on} data-on={on}>
      <div className="ak-rollo" data-rollo data-hule={actualiza ? 'actualiza' : ''} onScroll={rueda}>
        <div className="ak-goma">{actualiza && <svg className="ak-jala" viewBox="0 0 74 26" aria-hidden="true"><path pathLength="1" d={onda({ vueltas: 2.5, alto: 1 }, 70, 22)} transform="translate(2 2)" /></svg>}{children}</div>
      </div>
      {titulo && <header className="ak-cabezal" data-y onClick={() => caja.current.querySelector('.ak-rollo').scrollTo({ top: 0, behavior: quieto() ? 'auto' : 'smooth' })}><b>{titulo}</b></header>}
    </section>
  );
}

const BOTONES = [{ id: 'portal', texto: 'Inicio', Icono: House }, { id: 'agenda', texto: 'Clases', Icono: CalendarDays }, { id: 'pase', texto: 'Mi pase', Icono: QrCode }, { id: 'evolucion', texto: 'Progreso', Icono: TrendingUp }, { id: 'yo', texto: 'Yo', Icono: UserRound }];
const BASE = 52; const SEPARA = 2;

function Barra({ ref, vista, chica, alTocar, dedo }) {
  const nav = useRef(null); const gota = useRef(null); const anchos = useRef(null);
  useImperativeHandle(ref, () => ({
    // entre la pestaña a y la b, cuánto falta (u): cada botón abre o cierra su letrero y la píldora se estira de uno al otro
    pon(a, b, u) {
      const n = nav.current; if (!n) return; const bs = [...n.querySelectorAll('button')]; anchos.current ??= bs.map((x) => x.querySelector('span').scrollWidth + 14); const k = Math.max(0, Math.min(1, u)); const ia = BOTONES.findIndex((x) => x.id === PESTANAS[a]); const ib = BOTONES.findIndex((x) => x.id === PESTANAS[b]);
      const abre = bs.map((_, i) => (ia === ib ? Number(i === ia) : i === ia ? 1 - k : i === ib ? k : 0)); const w = abre.map((x, i) => BASE + x * anchos.current[i]); const izq = w.map((_, i) => w.slice(0, i).reduce((s, x) => s + x + SEPARA, 0));
      const L = izq[ia] + (izq[ib] - izq[ia]) * k; const W = BASE + anchos.current[ia] + (anchos.current[ib] - anchos.current[ia]) * k;
      bs.forEach((x, i) => { x.style.width = `${w[i]}px`; x.style.setProperty('--a', abre[i].toFixed(3)); const cubre = Math.max(0, Math.min(L + W, izq[i] + w[i]) - Math.max(L, izq[i])) / w[i]; x.style.setProperty('--c', `${Math.round(Math.min(1, cubre) * 100)}%`); });
      gota.current.style.width = `${W}px`; gota.current.style.transform = `translate3d(${L}px, 0, 0)`;
    },
    mide() { anchos.current = null; },
  }), []);
  const jala = useEffectEvent((k, ...a) => dedo[k](...a));
  useEffect(() => { const n = nav.current; const K = () => -(3 * window.innerWidth) / (n.offsetWidth - 90); return arrastre(n, { eje: 'x', puede: () => jala('libre'), inicia: () => jala('inicia'), mueve: (d) => jala('mueve', d * K()), suelta: (d, v) => jala('suelta', d * K(), v * K(), 3) }); }, []);
  return (
    <nav ref={nav} className="ak-barra movil" data-chica={chica} aria-label="Navegación"><i ref={gota} className="ak-gota" />
      {BOTONES.map((b) => <button key={b.id} type="button" onClick={() => alTocar(b.id)} aria-label={b.texto} aria-current={b.id === vista ? 'page' : undefined}><b.Icono size={22} strokeWidth={2.1} /><span>{b.texto}</span></button>)}
    </nav>
  );
}

export function Paginas({ vista, alIr, alPase, chica, alRodar, children }) {
  const pista = useRef(null); const motor = useRef(null); const barra = useRef(null); const i = PESTANAS.indexOf(vista);
  const cambia = useEffectEvent((j) => { toque(); alRodar(false); alIr(PESTANAS[j]); }); const inicial = useEffectEvent(() => i);
  useLayoutEffect(() => {
    const m = crearPaginas(pista.current, { inicial: inicial(), alMover: (a, b, u) => barra.current?.pon(a, b, u), alCambiar: (j) => cambia(j) }); motor.current = m; let vivo = true;
    document.fonts?.ready.then(() => { if (vivo && m.libre()) { barra.current?.mide(); const k = inicial(); barra.current?.pon(k, k, 0); } });
    return () => { vivo = false; m.fin(); motor.current = null; };
  }, []);
  useEffect(() => { motor.current?.ir(i); }, [i]);
  const toca = (id) => { if (id === 'pase') alPase(); else if (id !== vista) { alRodar(false); alIr(id); } else pista.current.querySelector('.ak-tab[data-on="true"] .ak-rollo').scrollTo({ top: 0, behavior: quieto() ? 'auto' : 'smooth' }); };
  const dedo = { libre: () => motor.current?.libre(), inicia: () => motor.current?.inicia(), mueve: (d) => motor.current?.mueve(d), suelta: (...a) => motor.current?.suelta(...a) };
  return <><div ref={pista} className="ak-pista">{children}</div><div className="ak-orilla" /><Barra ref={barra} vista={vista} chica={chica} alTocar={toca} dedo={dedo} /></>;
}
