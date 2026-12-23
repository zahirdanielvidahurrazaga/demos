import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  EXPERIENCIAS, NEGOCIO, PAQUETES, ahora, fechaLarga, horario, inicioDe, liquidar, nocheDeHoy, nochePorId,
  pesos, proximas, reservaPorId, reservasDe, useArda,
} from '../datos';
import { calendarioIcs } from '../foto';
import { Flama, Palabra } from '../marca';
import { Cuadro, Obra } from '../piezas';
import { cargarSerif } from './hojas';
import Pase from './Pase';
import Regalo from './Regalo';
import './invitacion.css';

// ─────────────────────────────────────────────────────────────────────────────
// LA INVITACIÓN v4 (22-dic-2026) — LA INVITACIÓN ES EL CUADRO.
//   1. El cuadro colgado con su cédula al lado. (La v3 abría con la pintura
//      gigante a pantalla completa: a Zahir no le gustó, ya no va.)
//   2. Se VOLTEA: atrás, foto real de un bastidor (`invitacion/reverso.webp`),
//      están la etiqueta con la dirección, la dedicatoria y el sello de la casa.
//      (La llave de la puerta se quitó el 22-dic: requiere instalar un aparato; se platica como mejora futura.)
//   3. Bajando: el boleto, y mandarla envuelta para regalo (Regalo.jsx).
// El cuadro mide siempre su tamaño más grande y se encoge con `transform`
// (así no se pixela al voltear); todo lo que va atrás mide en cqw.
// ─────────────────────────────────────────────────────────────────────────────

const OBRA_DE = {
  arte: { verbo: 'pintas', tecnica: 'Pintura sobre tela, hecha a mano esa noche' },
  neon: { verbo: 'pintas', tecnica: 'Pintura fluorescente sobre tela, a oscuras' },
  taller: { verbo: 'cocinas', tecnica: 'Receta de la casa, para comerse ahí mismo' },
};

function useReloj(ms = 1000) {
  const [, setT] = useState(0);
  useEffect(() => { const id = setInterval(() => setT((x) => x + 1), ms); return () => clearInterval(id); }, [ms]);
  return ahora();
}

export default function InvitacionNoche({ reservaId = null, alCerrar = null, pantalla = false }) {
  const e = useArda();
  const mia = (reservaId && reservaPorId(e, reservaId)) || e.mias.map((id) => reservaPorId(e, id)).find(Boolean);
  // la de ejemplo se escoge UNA vez: si se buscara en cada cambio, al llegar brincaría a la de otra persona
  const [idEjemplo] = useState(() => {
    const n = nocheDeHoy(e) || proximas(e).find((x) => x.tipo !== 'taller');
    return n && reservasDe(e, n.id).find((x) => x.paquete === 'cita' && !x.llegada)?.id;
  });
  const ejemplo = idEjemplo && reservaPorId(e, idEjemplo);
  const r = mia || ejemplo;
  useEffect(() => { cargarSerif(); }, []);
  if (!r) return <div className="iv iv-vacia"><Flama alto={40} /><p>Aún no tienes invitación.</p></div>;
  const cuerpo = <Carta key={r.id} r={r} noche={nochePorId(e, r.nocheId)} deEjemplo={!mia} alCerrar={alCerrar} pantalla={pantalla} />;
  return pantalla ? createPortal(cuerpo, document.body) : cuerpo;
}

function Carta({ r, noche, deEjemplo, alCerrar, pantalla }) {
  const exp = EXPERIENCIAS[noche.tipo];
  const nombre = r.nombre.split(' ')[0];
  const { verbo, tecnica } = OBRA_DE[noche.tipo];
  const caja = useRef(null); const escena = useRef(null); const cuadro = useRef(null);
  const girado = useRef(false); const reloj = useRef(null);
  const [atras, setAtras] = useState(false);
  const colocarRef = useRef(() => {});

  useEffect(() => {
    const c = caja.current; const n = cuadro.current; const s = escena.current; // al salir, el medidor alcanza a correr una vez más
    const colocar = () => {
      const w = c.clientWidth; const h = girado.current ? c.clientHeight : s.clientHeight; const cel = w < 860;
      const W = Math.min(w * 0.92, h * 0.8 * 0.8, 560); // volteado: el tamaño más grande
      const frente = cel ? Math.min(w * 0.62, h * 0.42 * 0.8) : Math.min(w * 0.34, h * 0.76 * 0.8, 500);
      const ancho = girado.current ? W : frente;
      const x = w * (girado.current || cel ? 0.5 : 0.33);
      const y = girado.current ? h * 0.46 : cel ? 66 + frente * 0.625 : h * 0.5;
      n.style.width = `${W}px`; n.style.perspective = `${W * 2.6}px`;
      n.style.transform = `translate(${x - W / 2}px, ${y - W * 0.625}px) scale(${ancho / W})`;
      if (!girado.current) { c.style.setProperty('--ced-x', `${x + frente / 2}px`); c.style.setProperty('--ced-y', `${y + frente * 0.625}px`); }
    };
    colocarRef.current = colocar;
    colocar();
    const ro = new ResizeObserver(colocar); ro.observe(c); ro.observe(s);
    return () => { clearTimeout(reloj.current); ro.disconnect(); };
  }, []);

  const girar = (si) => {
    if (si) caja.current.scrollTop = 0;
    girado.current = si; setAtras(si);
    navigator.vibrate?.(10);
    cuadro.current.classList.add('suave');
    colocarRef.current();
    clearTimeout(reloj.current);
    reloj.current = setTimeout(() => cuadro.current?.classList.remove('suave'), 1000);
  };
  const verDireccion = () => { caja.current.scrollTo({ top: 0, behavior: 'smooth' }); clearTimeout(reloj.current); reloj.current = setTimeout(() => girar(true), 700); };
  useEffect(() => {
    if (!atras) return undefined;
    const f = (ev) => { if (ev.key === 'Escape') { ev.stopPropagation(); girar(false); } };
    window.addEventListener('keydown', f, true);
    return () => window.removeEventListener('keydown', f, true);
  }, [atras]);

  return (
    <div ref={caja} className={`iv t-${noche.tipo} ${pantalla ? 'pantalla' : 'en-linea'}`} data-atras={atras || undefined}
      style={{ '--c1': noche.obra.colores[0], '--c3': noche.obra.colores[noche.obra.colores.length - 1] }}>
        <div ref={escena} className="iv-escena">
          <header className="iv-cab"><Flama alto={24} /><Palabra alto={13} /></header>
          <div ref={cuadro} className="iv-cuadro">
            <div className="iv-gira">
              <button type="button" className="iv-cara frente" tabIndex={-1} aria-label={`${noche.obra.nombre}: voltear el cuadro`} onClick={() => girar(true)}>
                <Cuadro tipo={noche.tipo}><Obra obra={noche.obra} grande /></Cuadro>
              </button>
              <Reverso r={r} noche={noche} nombre={nombre} />
            </div>
          </div>
          <div className="iv-cedula">
            <h1>{nombre}, este lo {verbo} tú.</h1>
            <p className="obra"><b>{noche.obra.nombre}, {noche.fecha.slice(0, 4)}</b>{tecnica}</p>
            <p className="cuando">{fechaLarga(noche.fecha)}<br />{horario(exp)}, {r.personas === 1 ? 'un lugar' : `mesa para ${r.personas}`}</p>
            <button type="button" className="iv-boton" onClick={() => girar(true)}>Voltear para ver la dirección</button>
          </div>
          <button type="button" className="iv-baja" onClick={() => caja.current.scrollTo({ top: escena.current.offsetHeight - 24, behavior: 'smooth' })}>
            Tu boleto está aquí abajo
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 5v14m0 0 6-6m-6 6-6-6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <button type="button" className="iv-boton iv-regresa" onClick={() => girar(false)} tabIndex={atras ? 0 : -1}>Voltear de regreso</button>
        </div>
      {alCerrar && <button type="button" className="iv-cerrar" onClick={alCerrar} aria-label="Cerrar">✕</button>}
      <Boleto r={r} noche={noche} deEjemplo={deEjemplo} alVerDireccion={verDireccion} />
    </div>
  );
}

// ── ATRÁS DEL CUADRO: el bastidor, la etiqueta con la dirección, la dedicatoria y el sello
function Reverso({ r, noche, nombre }) {
  const { lat, lng } = NEGOCIO;
  return (
    <div className="iv-cara atras">
      <Tinta />
      <div className="iv-atras">
        <div className="iv-etiqueta">
          <p className="de"><Flama alto={20} /> Casa Arda <small>Dirección de ejemplo</small></p>
          <p className="dir">{NEGOCIO.direccion}</p>
          <p>{NEGOCIO.piso}. {NEGOCIO.zona}.</p>
          <a href={`https://maps.google.com/?q=${lat},${lng}`} target="_blank" rel="noreferrer">Abrir en Maps</a>
        </div>
        <p className={`iv-dedica ${r.dedicatoria ? '' : 'firma'}`}><b>{r.dedicatoria || noche.obra.nombre}</b><span>{r.dedicatoria ? nombre : `${nombre}, ${fechaLarga(noche.fecha)}`}</span></p>
        <Sello />
      </div>
    </div>
  );
}

// el sello de tinta de la casa, como los que traen atrás los cuadros de galería
function Sello() {
  return (
    <div className="iv-sello" aria-hidden="true">
      <svg viewBox="0 0 120 120">
        <defs><path id="iv-aro" d="M60 60m-43 0a43 43 0 1 1 86 0a43 43 0 1 1 -86 0" /></defs>
        <circle cx="60" cy="60" r="56" /><circle cx="60" cy="60" r="33" />
        <text><textPath href="#iv-aro" textLength="262">CASA ARDA · ARTE EN PUEBLA · </textPath></text>
      </svg>
      <Flama alto={30} />
    </div>
  );
}
// tinta sobre tela: el borde se come un poco y el tejido deja puntitos sin pintar
const Tinta = () => (
  <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
    <filter id="iv-tinta" x="-2%" y="-5%" width="104%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="2" seed="4" result="grano" />
      <feDisplacementMap in="SourceGraphic" in2="grano" scale="1.6" result="borde" />
      <feColorMatrix in="grano" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -7 0 0 0 4.6" result="huecos" />
      <feComposite in="borde" in2="huecos" operator="in" />
    </filter>
  </svg>
);

function Cuenta({ hasta }) {
  const t = useReloj(1000);
  const ms = Math.max(0, hasta - t);
  if (ms <= 0) return <p className="iv-hoy">Es hoy. Te esperamos.</p>;
  const partes = [[Math.floor(ms / 86400000), 'días'], [Math.floor((ms % 86400000) / 3600000), 'horas'], [Math.floor((ms % 3600000) / 60000), 'min'], [Math.floor((ms % 60000) / 1000), 'seg']];
  return <div className="iv-cuenta" aria-label="Falta para tu noche">{partes.map(([n, l]) => <span key={l}><b>{String(n).padStart(2, '0')}</b><small>{l}</small></span>)}</div>;
}

// ── EL BOLETO: lo útil, para guardarlo
function Boleto({ r, noche, deEjemplo, alVerDireccion }) {
  const [wallet, setWallet] = useState(false);
  const [regalo, setRegalo] = useState(false);
  const [dia, ...resto] = fechaLarga(noche.fecha).split(' ');
  const exp = EXPERIENCIAS[noche.tipo];
  const resta = r.total - r.pagado;
  const alCalendario = () => calendarioIcs({ titulo: `Casa Arda · ${exp.nombre}`, inicio: inicioDe(noche), fin: inicioDe(noche) + 4 * 3600000, lugar: 'La dirección está en tu invitación', nota: `«${noche.obra.nombre}» · ${r.codigo}` });
  return (
    <section className="iv-final">
      <article className="iv-boleto">
        <div className="tira"><Obra obra={noche.obra} grande /></div>
        <div className="cuerpo">
          <p className="tipo">{exp.nombre}</p>
          <p className="fecha">{dia}<br />{resto.join(' ')}</p>
          <p className="hora">{horario(exp)}, {r.personas === 1 ? 'un lugar' : `mesa para ${r.personas}`}</p>
          <Cuenta hasta={inicioDe(noche)} />
          <ul>{PAQUETES[r.paquete].incluye.map((x) => <li key={x}>{x}</li>)}</ul>
          {r.alergias?.length > 0 && <p className="nota">La cocina ya sabe: {r.alergias.join(', ').toLowerCase()}.</p>}
        </div>
        <div className="talon">
          <button type="button" onClick={alVerDireccion}>Dirección<small>Atrás del cuadro</small></button>
          <button type="button" onClick={() => setWallet(true)}>Wallet<small>Apple o Google</small></button>
          <button type="button" onClick={alCalendario}>Calendario<small>Guardar la fecha</small></button>
          <span>{r.codigo}</span>
        </div>
      </article>
      <button type="button" className="iv-regalo" onClick={() => setRegalo(true)}>
        <img src="/arda/invitacion/envuelto.webp" alt="" loading="lazy" />
        <span><b>{r.personas > 1 ? 'Mándasela a quien viene contigo' : 'Regálasela a alguien'}</b><small>Le llega envuelta, con su nombre y tu mensaje.</small></span>
        <i className="iv-boton">Envolver</i>
      </button>
      {resta > 0 && <button type="button" className="iv-boton claro" onClick={() => liquidar(r.id)}>Liquidar {pesos(resta)}</button>}
      {deEjemplo && <p className="iv-aviso">Invitación de ejemplo. Reserva en el sitio para ver la tuya.</p>}
      {regalo && <Regalo r={r} noche={noche} alCerrar={() => setRegalo(false)} />}
      {wallet && createPortal(<div className="iv iv-capa" style={{ '--c1': noche.obra.colores[0] }}><PaseWallet r={r} noche={noche} alCerrar={() => setWallet(false)} /></div>, document.body)}
    </section>
  );
}

// El pase, con la forma de un boleto de Wallet: franja con la pintura, datos y código.
// Vista previa: en la app real lo firman PassKit y Google Wallet.
function PaseWallet({ r, noche, alCerrar }) {
  const [puesto, setPuesto] = useState(null); // 'Apple Wallet' | 'Google Wallet'
  useEffect(() => {
    const f = (ev) => { if (ev.key === 'Escape') { ev.stopPropagation(); alCerrar(); } };
    window.addEventListener('keydown', f, true);
    return () => window.removeEventListener('keydown', f, true);
  }, [alCerrar]);
  return (
    <div className="iv-wallet-velo" onClick={alCerrar}>
      <div className={`iv-wallet ${puesto ? 'puesto' : ''}`} role="dialog" aria-modal="true" aria-label="Agregar a Wallet" onClick={(ev) => ev.stopPropagation()}>
        <Pase r={r} noche={noche} />
        {puesto ? (
          <div className="iv-wallet-ok" aria-live="polite"><p><b>Listo, ya está en {puesto}</b>Esa noche aparece sola en tu pantalla de bloqueo.</p><button type="button" onClick={alCerrar}>Cerrar</button></div>
        ) : (
          <div className="iv-wallet-acc">
            <button type="button" onClick={() => setPuesto('Apple Wallet')}><img src="/arda/pago/apple-wallet.svg" alt="" /><span><small>Agregar a</small>Apple Wallet</span></button>
            <button type="button" onClick={() => setPuesto('Google Wallet')}><img src="/arda/pago/google-wallet.svg" alt="" /><span><small>Agregar a</small>Google Wallet</span></button>
          </div>
        )}
        <p className="iv-wallet-nota">Vista previa de la demo.</p>
      </div>
    </div>
  );
}
