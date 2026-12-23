import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { Check, ScanLine } from 'lucide-react';
import { CLIENTE, MOMENTOS, faseDe, horaDe, inicioDe, irAMomento, leer, leerPase, momentoDe, pagarParte, recibir, tel, useArda } from '../datos';
import { KAIZEN, KaizenWordmark } from '../../kaizen/marca';
import { Flama, Palabra } from '../marca';
import { luzDe, oirLuz } from './luz';
import Telefono from './Telefono';
import './escenario.css';

// ─────────────────────────────────────────────────────────────────────────────
// LA PÁGINA DE LA APP EN COMPU. Manda el teléfono: atrás queda Puebla fuera de foco, como en
// una foto de retrato, y de la Estrella solo su aro de luces, que le hace de halo. El aro toma
// los colores de la obra que se está viendo en la app (luz.js), el cielo dice la hora y cada
// momento de la noche es un cuarto de vuelta. A los lados, lo mínimo: el título y los cuatro
// momentos, que se cambian tocándolos, con la rueda del ratón o con las flechas.
// Al entrar, la Estrella está nítida un instante y el enfoque se pasa al teléfono (`foco`).
// ─────────────────────────────────────────────────────────────────────────────
const PASOS = [
  { nombre: 'Antes', cielo: 'tarde', texto: 'Escoge la obra, paga con un toque y cada quien pone su parte.' },
  { nombre: 'Al llegar', cielo: 'noche', texto: 'El pase sale solo en la pantalla bloqueada. Se enseña arriba y pasan.' },
  { nombre: 'Durante', cielo: 'noche', texto: 'La guía va con la obra de esa noche. Una copa o un pincel limpio se piden sin levantar la mano.' },
  { nombre: 'Al otro día', cielo: 'manana', texto: 'Su cuadro entra a su colección, con las fotos de la noche y sus puntos.' },
];
const QUIENES = ['Vale Ortega', 'Regina Cruz', 'Paola Nava', 'Ximena Gil', 'Dani Rojas'];
const reloj = (t) => horaDe(t).replace(/\u00a0| /g, ' ').replace(/\./g, ''); // «7:48 pm»
let yaPuso = false; // la parte que alguien paga sola, una vez por visita
let yaEnfoco = false;
const quieto = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function Escenario({ children }) {
  const e = useArda(); const m = momentoDe(e); const i = MOMENTOS.indexOf(m); const luces = useSyncExternalStore(oirLuz, luzDe);
  const [sinNoche, setSinNoche] = useState(false); const caja = useRef(null); const gesto = useRef({ suma: 0, ult: 0, desde: 0, usado: false });

  // ── el enfoque: espera → va → (nada). Si las fotos nítidas no llegan a tiempo, se entra directo ──
  const [entrada] = useState(PASOS[i].cielo); const [foco, setFoco] = useState(() => (yaEnfoco || quieto() ? '' : 'espera'));
  useEffect(() => {
    if (yaEnfoco || quieto()) return undefined;
    let vivo = true; let fin = 0; const sigue = (x) => { if (!vivo) return; vivo = false; yaEnfoco = true; setFoco(x); if (x) fin = setTimeout(() => setFoco(''), 2300); };
    const tope = setTimeout(() => sigue(''), 800);
    Promise.all([`${entrada}-n`, 'aro-n', 'aro'].map((x) => { const f = new Image(); f.src = `/arda/app/${x}.avif`; return f.decode(); })).then(() => sigue('va'), () => sigue(''));
    return () => { vivo = false; clearTimeout(tope); clearTimeout(fin); };
  }, [entrada]);

  const { r, n } = useMemo(() => { const s = e.momento && e.reservas.find((x) => x.id === e.momento.r); return s ? { r: s, n: e.noches.find((x) => x.id === s.nocheId) } : faseDe(e.sesion ? e : { ...e, sesion: tel(CLIENTE.telefono) }); }, [e]);
  const horas = ['Hoy', n ? reloj(inicioDe(n) - 12 * 60000) : '', n ? reloj(inicioDe(n) + 50 * 60000) : '', '11 am'];
  const ir = useCallback((k) => { if (k < 0 || k > 3) return; setSinNoche(!irAMomento(MOMENTOS[k])); }, [setSinNoche]);

  // ── la rueda del ratón: un gesto, un momento ──
  const rodar = (ev) => {
    if (ev.target.closest('.tf') || document.documentElement.scrollHeight > window.innerHeight + 4) return;
    const g = gesto.current; const t = ev.timeStamp;
    if (t - g.ult > 170 || (g.usado && t - g.desde > 1500)) Object.assign(g, { suma: 0, usado: false, desde: t });
    g.ult = t; if (g.usado) return;
    g.suma += ev.deltaY; if (Math.abs(g.suma) > 60) { g.usado = true; g.desde = t; ir(i + Math.sign(g.suma)); }
  };
  const lector = useRef({ texto: '', ult: 0 });
  const tecla = useEffectEvent((ev) => {
    if (ev.target.closest?.('input, textarea, select, [contenteditable]') || ev.metaKey || ev.ctrlKey || ev.altKey) return;
    // el lector USB escribe el pase de corrido y da Enter
    const l = lector.current; if (ev.timeStamp - l.ult > 150) l.texto = '';
    l.ult = ev.timeStamp;
    if (ev.key.length === 1) l.texto += ev.key;
    else if (ev.key === 'Enter' && l.texto.length > 5) { const de = leerPase(leer(), l.texto); l.texto = ''; if (de && m === 'llegar') { ev.preventDefault(); recibir(de.id, 'pase'); } }
    else if (!ev.target.closest?.('.tf') && ['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft'].includes(ev.key)) { ev.preventDefault(); ir(i + (ev.key === 'ArrowDown' || ev.key === 'ArrowRight' ? 1 : -1)); }
  });
  useEffect(() => { window.addEventListener('keydown', tecla); return () => window.removeEventListener('keydown', tecla); }, []);

  // la ciudad se corre tantito con el cursor (el teléfono se inclina al revés, en Telefono.jsx)
  const asoma = (ev) => { if (ev.pointerType !== 'mouse') return; const s = caja.current.style; s.setProperty('--px', (ev.clientX / window.innerWidth - 0.5).toFixed(3)); s.setProperty('--py', (ev.clientY / window.innerHeight - 0.5).toFixed(3)); };

  // para que se vea sin tocar nada: a los segundos alguien de su mesa pone su parte
  useEffect(() => {
    if (m !== 'antes' || yaPuso) return undefined;
    const t = setTimeout(() => {
      const f = faseDe(leer()); const g = f.r?.grupo; if (document.hidden || !g || g.pagaron.length > g.partes - 2) return;
      const falta = QUIENES.find((q) => !g.pagaron.some((p) => p.nombre === q)); if (falta) { yaPuso = true; pagarParte(f.r.id, falta); }
    }, 5600);
    return () => clearTimeout(t);
  }, [m, e.sesion]);

  const dentro = !!r?.llegada?.abierta;
  return (
    <main ref={caja} className={`es ${foco}`} data-m={m} style={{ '--i': i, '--l1': luces[0], '--l2': luces[1], '--l3': luces[2], '--l4': luces[3] }} onWheel={rodar} onPointerMove={asoma}>
      <div className="es-vista" aria-hidden="true">
        {['tarde', 'noche', 'manana'].map((c) => <picture key={c} className={`es-fondo ${c === PASOS[i].cielo ? 'on' : ''}`}><source srcSet={`/arda/app/${c}.avif`} type="image/avif" /><img src={`/arda/app/${c}.webp`} alt="" draggable={false} /></picture>)}
        {foco && <img className="es-fondo nitido" src={`/arda/app/${entrada}-n.avif`} alt="" />}
        <div className="es-aro"><i />{foco && <span><i /></span>}</div>
        <i className="es-velo" />
      </div>

      <section className="es-titulo">
        <p className="es-logo"><Flama alto={30} /><Palabra alto={15} /></p>
        <h1>Tu noche cabe en el bolsillo</h1>
      </section>

      <Telefono>{children}</Telefono>

      <section className="es-noche" aria-label="Los momentos de la noche">
        <ol>
          {PASOS.map((p, k) => (
            <li key={p.nombre} className={k === i ? 'on' : ''}>
              <button type="button" className="cual" aria-expanded={k === i} onClick={() => ir(k)}><Flama alto={19} /><b>{p.nombre}</b><time>{horas[k]}</time></button>
              <div className="mas"><div>
                <p>{p.texto}</p>
                {k === 1 && r && <button type="button" className="lee" disabled={dentro} tabIndex={k === i ? 0 : -1} onClick={() => recibir(r.id, 'pase')}>{dentro ? <Check size={17} strokeWidth={2.2} /> : <ScanLine size={17} strokeWidth={2} />}{dentro ? 'Ya están adentro' : 'Leer su pase'}</button>}
              </div></div>
            </li>
          ))}
        </ol>
        {sinNoche && <p className="ojo" role="status">Aparta una noche en el teléfono y de ahí seguimos.</p>}
      </section>

      <a className="es-firma" href={KAIZEN.sitio} target="_blank" rel="noreferrer">Developed by <KaizenWordmark height={11} /></a>
    </main>
  );
}
