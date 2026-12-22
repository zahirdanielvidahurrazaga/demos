import { useCallback, useEffect, useRef, useState } from 'react';
import { CalendarDays, Flame, Images, KeyRound, User, X, Heart, Check, Bell, Wallet, ChevronLeft } from 'lucide-react';
import {
  CANJES, CLIENTE, EXPERIENCIAS, NEGOCIO, NIVELES, PAQUETES, aceptarOferta, ahora, canjear, cuentaDe, entrar, fechaCorta, fechaLarga,
  fotosDe, horario, inicioDe, isoDe, libres, misEsperas, misReservas, nochePorId, obrasDe, precioDe, proximas, puntosDe, reservar, salir,
  simularNoche, tocarTimbre, useArda, ventanaPuerta, yaPaso, pesos, volverHoraReal,
} from './datos';
import Iphone from '../cafeteria/Iphone';
import { Flama } from './marca';
import { Obra } from './piezas';
import { cargarSerif } from './versiones/hojas';
import './app.css';

// ─────────────────────────────────────────────────────────────────────────────
// LA APP DE CASA ARDA (21-dic-2026). Lo que hace que valga la pena bajarla
// (referencias: DICE = boleto que solo vive en la app, lista de espera que te
// avisa y te da 1 h, preventa; Sofar = el lugar se revela cerca de la fecha):
//   · LA LLAVE: el teléfono abre la puerta del edificio (sin recepción).
//   · PREVENTA: los de nivel Flama ven las fechas nuevas 3 días antes.
//   · LUGAR LIBERADO: aviso al instante, lo apartas con un toque.
//   · Tu colección de obras, las fotos de tu noche y tus puntos.
// Escritorio: dentro de un iPhone; celular: a pantalla completa.
// ─────────────────────────────────────────────────────────────────────────────

const TABS = [
  { id: 'hoy', nombre: 'Hoy', Icon: Flame },
  { id: 'fechas', nombre: 'Fechas', Icon: CalendarDays },
  { id: 'llave', nombre: 'Llave', Icon: KeyRound },
  { id: 'coleccion', nombre: 'Colección', Icon: Images },
  { id: 'yo', nombre: 'Yo', Icon: User },
];
const toque = (ms = 8) => { try { navigator.vibrate?.(ms); } catch { /* nada */ } };
const CARTERA = typeof navigator !== 'undefined' && /iPhone|iPad|Macintosh/.test(navigator.userAgent) ? 'Apple Pay' : 'Google Pay';
const esCel = () => typeof window !== 'undefined' && window.matchMedia('(max-width: 600px)').matches;

function useTic(ms = 1000) {
  const [, setT] = useState(0);
  useEffect(() => { const id = setInterval(() => setT((x) => x + 1), ms); return () => clearInterval(id); }, [ms]);
}
const resta = (ms) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
};

export default function AppArda() {
  const [cel] = useState(esCel);
  useEffect(() => { cargarSerif(); }, []);
  const app = <App />;
  if (cel) return <div className="ap-cel">{app}</div>;
  return (
    <div className="ap-escenario">
      <div className="ap-lado">
        <p className="ap-lado-et"><Flama alto={14} /> La app de Casa Arda</p>
        <h1>Tu noche cabe en <em>el bolsillo</em></h1>
        <ul>
          <li><b>La llave</b><span>Tu teléfono abre la puerta del edificio. Sin timbre, sin esperar.</span></li>
          <li><b>Preventa</b><span>Desde nivel Flama, las fechas nuevas te salen 3 días antes que en Instagram.</span></li>
          <li><b>Lugar liberado</b><span>Si alguien cancela, te llega el aviso y lo apartas con un toque.</span></li>
          <li><b>Tu colección</b><span>Cada noche suma una obra, sus fotos y tus puntos.</span></li>
        </ul>
        <p className="ap-lado-nota">Toca todo: la app de la derecha funciona.</p>
      </div>
      <Iphone inclina logico={393} className="ap-tel">{app}</Iphone>
    </div>
  );
}

function App() {
  const e = useArda();
  useTic(1000);
  const c = cuentaDe(e);
  const [splash, setSplash] = useState(true);
  const [tab, setTab] = useState('hoy');
  const [va, setVa] = useState('der');
  const [hoja, setHoja] = useState(null); // { tipo, ... }
  const [aviso, setAviso] = useState(null);
  useEffect(() => { const t = setTimeout(() => setSplash(false), 1900); return () => clearTimeout(t); }, []);

  // una "notificación" que llega sola a los pocos segundos (como un push)
  useEffect(() => {
    if (splash || !c) return undefined;
    const t = setTimeout(() => setAviso({ titulo: 'Preventa para Flama', texto: 'Las Noches de enero ya están abiertas para ti. En Instagram salen el jueves.', ir: 'fechas' }), 6500);
    return () => clearTimeout(t);
  }, [splash, c]);
  useEffect(() => { if (!aviso) return undefined; const t = setTimeout(() => setAviso(null), 6000); return () => clearTimeout(t); }, [aviso]);

  const ir = useCallback((t) => {
    setTab((antes) => { setVa(TABS.findIndex((x) => x.id === t) >= TABS.findIndex((x) => x.id === antes) ? 'der' : 'izq'); return t; });
    toque();
  }, []);

  if (splash) return <div className="ap"><Splash /></div>;
  if (!c) return <div className="ap"><Bienvenida /></div>;
  const ctx = { e, c, ir, abrir: setHoja };
  return (
    <div className="ap">
      <div className={`ap-cuerpo va-${va}`} key={tab}>
        {tab === 'hoy' && <Hoy {...ctx} />}
        {tab === 'fechas' && <Fechas {...ctx} />}
        {tab === 'llave' && <Llave {...ctx} />}
        {tab === 'coleccion' && <Coleccion {...ctx} />}
        {tab === 'yo' && <Yo {...ctx} />}
      </div>
      <nav className={`ap-tabs ${tab === 'llave' ? 'oscura' : ''}`}>
        {TABS.map((t) => { const { id, nombre } = t; return (
          <button key={id} type="button" className={`${tab === id ? 'on' : ''} ${id === 'llave' ? 'llave' : ''}`} onClick={() => ir(id)}>
            <span className="ic"><t.Icon size={id === 'llave' ? 24 : 22} strokeWidth={tab === id ? 2.3 : 1.7} /></span>{nombre}
          </button>
        ); })}
      </nav>
      {aviso && (
        <button type="button" className="ap-push" onClick={() => { ir(aviso.ir); setAviso(null); }}>
          <span className="ic"><Flama alto={18} /></span>
          <span><b>CASA ARDA <small>ahora</small></b><strong>{aviso.titulo}</strong>{aviso.texto}</span>
        </button>
      )}
      {hoja?.tipo === 'noche' && <HojaNoche {...ctx} n={nochePorId(e, hoja.id)} alCerrar={() => setHoja(null)} />}
      {hoja?.tipo === 'obra' && <HojaObra o={hoja.o} e={e} alCerrar={() => setHoja(null)} />}
      {hoja?.tipo === 'wallet' && <HojaWallet r={hoja.r} e={e} alCerrar={() => setHoja(null)} />}
    </div>
  );
}

// ── arranque ────────────────────────────────────────────────────────────────
function Splash() {
  return (
    <div className="ap-splash">
      <span className="ap-splash-flama"><Flama alto={78} /></span>
      <p>CASA ARDA</p>
    </div>
  );
}

function Bienvenida() {
  const [paso, setPaso] = useState(0);
  const [codigo, setCodigo] = useState('');
  useEffect(() => {
    if (paso !== 2) return undefined;
    const dig = '482913'; let i = 0;
    const t = setInterval(() => { i += 1; setCodigo(dig.slice(0, i)); if (i >= 6) { clearInterval(t); setTimeout(() => entrar(CLIENTE.telefono), 500); } }, 160);
    return () => clearInterval(t);
  }, [paso]);
  return (
    <div className="ap-bien">
      <div className="ap-bien-foto" style={{ backgroundImage: 'url(/arda/act-arte.webp)' }} />
      <div className="ap-bien-txt">
        <Flama alto={30} />
        {paso === 0 && (
          <>
            <h1>Una noche distinta <em>cada noche</em></h1>
            <p>Reserva en dos toques, abre la puerta con tu teléfono y junta tus obras.</p>
            <button type="button" className="ap-boton" onClick={() => { toque(); setPaso(1); }}>Empezar</button>
          </>
        )}
        {paso === 1 && (
          <>
            <h1>Tu <em>WhatsApp</em></h1>
            <p>Con él entras. Sin contraseñas.</p>
            <div className="ap-campo"><span>+52</span><b>{CLIENTE.telefono}</b></div>
            <button type="button" className="ap-boton" onClick={() => { toque(); setPaso(2); }}>Mandarme el código</button>
          </>
        )}
        {paso === 2 && (
          <>
            <h1>Te llegó <em>un código</em></h1>
            <div className="ap-codigo">{Array.from({ length: 6 }, (_, i) => <i key={i} className={codigo[i] ? 'lleno' : ''}>{codigo[i] || ''}</i>)}</div>
            <p className="ap-nota">Se escribe solo desde el mensaje.</p>
          </>
        )}
      </div>
    </div>
  );
}

// ── piezas ──────────────────────────────────────────────────────────────────
function Titulo({ chico, grande, derecha }) {
  return (
    <header className="ap-titulo">
      <div><p>{chico}</p><h1>{grande}</h1></div>
      {derecha}
    </header>
  );
}
const proximaMia = (e) => misReservas(e)
  .map((r) => ({ r, n: nochePorId(e, r.nocheId) }))
  .filter(({ n }) => n && !yaPaso(n))
  .sort((a, b) => a.n.fecha.localeCompare(b.n.fecha))[0] || null;

// ── HOY ─────────────────────────────────────────────────────────────────────
function Hoy({ e, c, ir, abrir }) {
  const mia = proximaMia(e);
  const oferta = misEsperas(e).find((x) => x.estado === 'oferta' && x.ofertaVence > ahora());
  const p = puntosDe(c);
  const nombre = c.nombre.split(' ')[0];
  const sig = proximas(e).filter((n) => libres(e, n) > 0 && (!mia || n.id !== mia.n.id)).slice(0, 6);
  return (
    <div className="ap-pag">
      <Titulo chico={fechaLarga(isoDe(ahora()))} grande={<>Hola, <em>{nombre}</em></>}
        derecha={<button type="button" className="ap-nivel" onClick={() => ir('yo')}><Flama alto={14} />{p.nivel.nombre}</button>} />

      {mia ? <Vivo r={mia.r} n={mia.n} ir={ir} abrir={abrir} /> : (
        <button type="button" className="ap-vacio" onClick={() => ir('fechas')}>
          <b>Aún no tienes noche</b><span>Escoge una fecha · desde {pesos(397)}</span>
        </button>
      )}

      {oferta && (
        <div className="ap-alerta">
          <span className="punto" />
          <div><b>Se liberó un lugar</b><span>{fechaCorta(nochePorId(e, oferta.nocheId).fecha)} · te lo guardamos {Math.ceil((oferta.ofertaVence - ahora()) / 60000)} min</span></div>
          <button type="button" onClick={() => { toque(20); aceptarOferta(oferta.id); }}>Apartar</button>
        </div>
      )}

      <section className="ap-sec">
        <div className="ap-sec-cab"><h2>Solo en la app</h2></div>
        <div className="ap-carrusel">
          <button type="button" className="ap-carta c1" onClick={() => ir('llave')}><KeyRound size={22} /><b>La llave</b><span>Abre la puerta desde tu teléfono</span></button>
          <button type="button" className="ap-carta c2" onClick={() => ir('fechas')}><Bell size={22} /><b>Preventa</b><span>Enero, 3 días antes para ti</span></button>
          <button type="button" className="ap-carta c3" onClick={() => ir('coleccion')}><Images size={22} /><b>Tu colección</b><span>{obrasDe(e, c).length} obras y sus fotos</span></button>
        </div>
      </section>

      <section className="ap-sec">
        <div className="ap-sec-cab"><h2>Próximas noches</h2><button type="button" onClick={() => ir('fechas')}>Ver todas</button></div>
        <div className="ap-carrusel">
          {sig.map((n) => <TarjetaNoche key={n.id} e={e} n={n} abrir={abrir} />)}
        </div>
      </section>
    </div>
  );
}

// "Live Activity": tu próxima noche con su cuenta regresiva
function Vivo({ r, n, ir, abrir }) {
  const exp = EXPERIENCIAS[n.tipo];
  const v = ventanaPuerta(n);
  const t = resta(inicioDe(n) - ahora());
  const [c1, c2, c3] = n.obra.colores;
  return (
    <div className="ap-vivo" style={{ '--c1': c1, '--c2': c2, '--c3': c3 }}>
      <div className="ap-vivo-obra"><Obra obra={n.obra} /></div>
      <div className="ap-vivo-txt">
        <p className="et">{v.abierta ? 'Esta noche · la puerta ya abre' : 'Tu próxima noche'}</p>
        <h3>{exp.nombre}</h3>
        <p className="cuando">{fechaCorta(n.fecha)} · {horario(exp)} · mesa para {r.personas}</p>
        {!v.abierta && (
          <div className="ap-vivo-reloj">
            {t.d > 0 && <span><b>{t.d}</b>d</span>}<span><b>{t.h}</b>h</span><span><b>{String(t.m).padStart(2, '0')}</b>m</span><span><b>{String(t.s).padStart(2, '0')}</b>s</span>
          </div>
        )}
        <div className="ap-vivo-acc">
          <button type="button" className="claro" onClick={() => ir('llave')}><KeyRound size={15} /> {v.abierta ? 'Abrir la puerta' : 'Mi llave'}</button>
          <button type="button" onClick={() => abrir({ tipo: 'wallet', r })}><Wallet size={15} /> Wallet</button>
        </div>
      </div>
    </div>
  );
}

function TarjetaNoche({ e, n, abrir }) {
  const exp = EXPERIENCIAS[n.tipo];
  const quedan = libres(e, n);
  return (
    <button type="button" className={`ap-tn t-${n.tipo}`} onClick={() => { toque(); abrir({ tipo: 'noche', id: n.id }); }}>
      <span className="ap-tn-obra"><Obra obra={n.obra} /></span>
      <span className="ap-tn-tipo">{exp.corto}</span>
      <b>{n.obra.nombre}</b>
      <span>{fechaCorta(n.fecha)}</span>
      {quedan <= 6 && <span className="ap-tn-pocos">Quedan {quedan}</span>}
    </button>
  );
}

// ── FECHAS ──────────────────────────────────────────────────────────────────
const FILTROS = [['todo', 'Todo'], ['arte', 'Arte'], ['neon', 'Neón'], ['taller', 'Taller']];
function Fechas({ e, c, abrir }) {
  const [f, setF] = useState('todo');
  const [guardadas, setGuardadas] = useState(() => { try { return JSON.parse(localStorage.getItem('demo_arda_app_avisame') || '[]'); } catch { return []; } });
  const avisame = (id) => {
    toque(14);
    const sig = guardadas.includes(id) ? guardadas.filter((x) => x !== id) : [...guardadas, id];
    setGuardadas(sig); try { localStorage.setItem('demo_arda_app_avisame', JSON.stringify(sig)); } catch { /* nada */ }
  };
  const flama = puntosDe(c).nivel.id !== 'chispa';
  const lista = proximas(e).filter((n) => f === 'todo' || n.tipo === f).slice(0, 24);
  return (
    <div className="ap-pag">
      <Titulo chico="Temporada" grande={<>Las <em>fechas</em></>} />
      <div className="ap-seg">
        {FILTROS.map(([k, t]) => <button key={k} type="button" className={f === k ? 'on' : ''} onClick={() => { toque(); setF(k); }}>{t}</button>)}
      </div>
      {flama && (
        <div className="ap-preventa">
          <Flama alto={20} />
          <div><b>Preventa de enero</b><span>Abierta para ti hasta el jueves. Después sale en Instagram.</span></div>
        </div>
      )}
      <ul className="ap-lista">
        {lista.map((n, i) => {
          const exp = EXPERIENCIAS[n.tipo];
          const quedan = libres(e, n);
          const cab = i === 0 || lista[i - 1].fecha.slice(0, 7) !== n.fecha.slice(0, 7);
          return (
            <li key={n.id}>
              {cab && <p className="ap-mes">{new Date(`${n.fecha}T12:00`).toLocaleDateString('es-MX', { month: 'long' })}</p>}
              <div className="ap-fila">
                <button type="button" className="ap-fila-main" onClick={() => { toque(); abrir({ tipo: 'noche', id: n.id }); }}>
                  <span className="dia"><b>{Number(n.fecha.slice(8))}</b>{fechaCorta(n.fecha).split(' ')[0]}</span>
                  <span className="mini"><Obra obra={n.obra} /></span>
                  <span className="txt"><small className={`t-${n.tipo}`}>{exp.corto}</small><b>{n.obra.nombre}</b><span>{horario(exp)} · {quedan ? (quedan <= 6 ? `quedan ${quedan}` : 'hay lugar') : 'llena'}</span></span>
                </button>
                <button type="button" className={`ap-cora ${guardadas.includes(n.id) ? 'on' : ''}`} aria-label="Avísame" onClick={() => avisame(n.id)}>
                  <Heart size={18} fill={guardadas.includes(n.id) ? 'currentColor' : 'none'} />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// hoja nativa: detalle de la noche + compra rápida con Apple Pay simulado
function HojaNoche({ e, c, n, alCerrar, ir }) {
  const exp = EXPERIENCIAS[n.tipo];
  const paqs = Object.values(PAQUETES).filter((p) => p.para.includes(n.tipo));
  const [paq, setPaq] = useState(paqs[0].id);
  const [gente, setGente] = useState(() => Math.max(1, Math.min(2, libres(e, n))));
  const [fase, setFase] = useState('elige'); // elige → paga → listo
  const P = PAQUETES[paq];
  const personas = P.fijo || gente;
  const total = precioDe(paq, n.tipo, personas);
  const quedan = libres(e, n);
  const pagar = () => {
    toque(20); setFase('paga');
    setTimeout(() => {
      const r = reservar({ nocheId: n.id, paquete: paq, personas, nombre: c.nombre, telefono: c.telefono, correo: c.correo, pago: 'total' });
      setFase(r ? 'listo' : 'sinlugar'); toque(40);
    }, 1800);
  };
  return (
    <Hoja alCerrar={alCerrar}>
      <div className="ap-hn-foto" style={{ backgroundImage: `url(${exp.foto})` }}>
        <span className={`ap-tn-tipo t-${n.tipo}`}>{exp.nombre}</span>
      </div>
      {fase === 'listo' ? (
        <div className="ap-listo">
          <span className="ok"><Check size={34} strokeWidth={3} /></span>
          <h2>Nos vemos <em>{fechaCorta(n.fecha)}</em></h2>
          <p>Tu invitación ya está en la app. La dirección se revela, y la llave se enciende esa noche.</p>
          <button type="button" className="ap-boton" onClick={() => { alCerrar(); ir('hoy'); }}>Ver mi noche</button>
        </div>
      ) : (
        <div className="ap-hn">
          <div className="ap-hn-cab">
            <span className="mini"><Obra obra={n.obra} /></span>
            <div><h2>{n.obra.nombre}</h2><p>{fechaLarga(n.fecha)} · {horario(exp)}</p></div>
          </div>
          <p className="ap-hn-frase">{exp.frase}</p>
          {quedan > 0 ? (
            <>
              <p className="ap-et">Paquete</p>
              <div className="ap-paqs">
                {paqs.map((p) => (
                  <button key={p.id} type="button" className={paq === p.id ? 'on' : ''} onClick={() => { toque(); setPaq(p.id); }}>
                    <b>{p.nombre}</b><span>{pesos(p.precio)} {p.por}</span><small>{p.incluye.slice(0, 2).join(' · ')}</small>
                  </button>
                ))}
              </div>
              {!P.fijo && (
                <div className="ap-gente">
                  <span>Personas</span>
                  <div><button type="button" onClick={() => { toque(); setGente((g) => Math.max(1, g - 1)); }}>−</button><b>{gente}</b><button type="button" onClick={() => { toque(); setGente((g) => Math.min(Math.min(8, quedan), g + 1)); }}>+</button></div>
                </div>
              )}
              <div className="ap-pie">
                <div><small>Total</small><b>{pesos(total)}</b></div>
                <button type="button" className={`ap-pay ${fase === 'paga' ? 'paga' : ''}`} onClick={pagar} disabled={fase === 'paga' || personas > quedan}>
                  {fase === 'paga' ? <><i className="giro" /> Confirmando…</> : <>Pagar con {CARTERA}</>}
                </button>
              </div>
              <p className="ap-nota centro">{fase === 'sinlugar' ? 'Se ocupó mientras pagabas. No se cobró nada.' : personas > quedan ? `Solo queda${quedan === 1 ? '' : 'n'} ${quedan} lugar${quedan === 1 ? '' : 'es'} para este paquete.` : 'Pago de prueba · se cobra al confirmar'}</p>
            </>
          ) : (
            <div className="ap-llena"><b>Esta noche se llenó</b><span>Toca el corazón en Fechas y te avisamos si alguien libera su lugar.</span></div>
          )}
        </div>
      )}
    </Hoja>
  );
}

function Hoja({ alCerrar, children, oscura = false }) {
  const [sale, setSale] = useState(false);
  const [dy, setDy] = useState(0);
  const ini = useRef(null);
  const cerrar = () => { setSale(true); setTimeout(alCerrar, 260); };
  return (
    <div className={`ap-velo ${sale ? 'sale' : ''}`} onClick={cerrar}>
      <div className={`ap-hoja ${oscura ? 'oscura' : ''}`} style={dy ? { transform: `translateY(${dy}px)`, transition: 'none' } : undefined} onClick={(ev) => ev.stopPropagation()}>
        <div className="ap-asidero"
          onPointerDown={(ev) => { ini.current = ev.clientY; try { ev.currentTarget.setPointerCapture(ev.pointerId); } catch { /* nada */ } }}
          onPointerMove={(ev) => { if (ini.current != null) setDy(Math.max(0, ev.clientY - ini.current)); }}
          onPointerUp={() => { if (dy > 90) cerrar(); setDy(0); ini.current = null; }}><i /></div>
        <button type="button" className="ap-x" onClick={cerrar} aria-label="Cerrar"><X size={18} /></button>
        {children}
      </div>
    </div>
  );
}

// ── LA LLAVE ────────────────────────────────────────────────────────────────
function Llave({ e, ir }) {
  useTic(1000); // la puerta se vuelve a cerrar sola a los 8 s
  const mia = proximaMia(e);
  const [carga, setCarga] = useState(0);
  const tim = useRef(null);
  if (!mia) {
    return (
      <div className="ap-pag ap-llave">
        <div className="ap-llave-puerta"><Tablillas p={0} /></div>
        <h1>Tu llave <em>duerme</em></h1>
        <p>Cuando tengas noche, aquí se enciende tu llave.</p>
        <button type="button" className="ap-boton claro" onClick={() => ir('fechas')}>Escoger una fecha</button>
      </div>
    );
  }
  const { r, n } = mia;
  const v = ventanaPuerta(n);
  const abierta = r.llegada?.abierta && r.llegada.abierta <= ahora() + 1500 && ahora() - r.llegada.abierta < 8000;
  const entro = r.llegada?.abierta && !abierta;
  const esperando = r.llegada && !r.llegada.abierta;
  const empezar = () => {
    if (abierta || esperando) return;
    toque();
    mantener(tim, setCarga, () => { toque(60); tocarTimbre(r.id); setCarga(0); });
  };
  const soltar = () => { if (tim.current) cancelAnimationFrame(tim.current); tim.current = null; setCarga(0); };
  const t = resta(v.falta);
  return (
    <div className="ap-pag ap-llave">
      <p className="ap-llave-et">{EXPERIENCIAS[n.tipo].nombre} · {fechaCorta(n.fecha)}</p>
      <div className={`ap-llave-puerta ${abierta ? 'abre' : ''}`}><Tablillas p={abierta ? 1 : carga} /></div>
      {abierta ? (
        <div className="ap-llave-ok"><h1>Empuja <em>la puerta</em></h1><p>Sube al {NEGOCIO.piso.toLowerCase()}. {NEGOCIO.anfitrion} te espera arriba.</p></div>
      ) : entro ? (
        <div className="ap-llave-ok"><h1>Ya <em>entraste</em></h1><p>Que disfrutes la noche. Si sales y vuelves, mantén otra vez para abrir.</p><button type="button" className="ap-link" onClick={() => tocarTimbre(r.id)}>Abrir otra vez</button></div>
      ) : esperando ? (
        <div className="ap-llave-ok"><h1>Ya te <em>vieron</em></h1><p>{NEGOCIO.anfitrion} te abre desde arriba en un momento.</p></div>
      ) : v.abierta ? (
        <>
          <h1>Mantén para <em>abrir</em></h1>
          <button type="button" className="ap-llave-boton" style={{ '--c': carga }} onPointerDown={empezar} onPointerUp={soltar} onPointerLeave={soltar} onContextMenu={(ev) => ev.preventDefault()}>
            <svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="56" /><circle className="aro" cx="60" cy="60" r="56" pathLength="1" /></svg>
            <KeyRound size={30} />
          </button>
          <p className="ap-nota">Solo funciona cuando estás en la puerta, en tu horario.</p>
        </>
      ) : (
        <>
          <h1>Se enciende <em>en</em></h1>
          <div className="ap-llave-reloj">
            {t.d > 0 && <span><b>{t.d}</b>días</span>}<span><b>{t.h}</b>horas</span><span><b>{String(t.m).padStart(2, '0')}</b>min</span>
          </div>
          <p className="ap-nota">45 minutos antes de tu noche. No hay recepción: tu teléfono es la llave.</p>
          <button type="button" className="ap-link" onClick={() => (e.desfase ? volverHoraReal() : simularNoche())}>{e.desfase ? 'Volver a la hora real' : 'Demo: simular que ya es la noche'}</button>
        </>
      )}
    </div>
  );
}
// "mantener presionado" 1 s: va llenando el aro y al final llama alFin
function mantener(tim, alAvance, alFin) {
  const t0 = performance.now();
  const paso = () => {
    const p = Math.min(1, (performance.now() - t0) / 1000);
    alAvance(p);
    if (p >= 1) { tim.current = null; alFin(); return; }
    tim.current = requestAnimationFrame(paso);
  };
  tim.current = requestAnimationFrame(paso);
}
function Tablillas({ p }) {
  return (
    <div className="ap-tablillas" style={{ '--p': p }}>
      <span className="luz" />
      {Array.from({ length: 9 }, (_, i) => <i key={i} style={{ '--k': Math.abs(i - 4) }} />)}
    </div>
  );
}

// ── COLECCIÓN ───────────────────────────────────────────────────────────────
function Coleccion({ e, c, abrir }) {
  const obras = obrasDe(e, c);
  const [vista, setVista] = useState('obras');
  const noches = misReservas(e).map((r) => nochePorId(e, r.nocheId)).filter((n) => n && yaPaso(n) && fotosDe(e, n.id).length);
  return (
    <div className="ap-pag">
      <Titulo chico={`${obras.length} obras · ${noches.length} noches con fotos`} grande={<>Tu <em>colección</em></>} />
      <div className="ap-seg">
        <button type="button" className={vista === 'obras' ? 'on' : ''} onClick={() => { toque(); setVista('obras'); }}>Obras</button>
        <button type="button" className={vista === 'fotos' ? 'on' : ''} onClick={() => { toque(); setVista('fotos'); }}>Fotos</button>
      </div>
      {vista === 'obras' ? (
        <div className="ap-obras">
          {obras.map((o, i) => (
            <button key={o.id} type="button" style={{ '--i': i }} onClick={() => { toque(); abrir({ tipo: 'obra', o }); }}>
              <span className="marco">{o.foto ? <img src={o.foto} alt="" /> : <Obra obra={o.obra} semilla={o.id} />}</span>
              <b>{o.obra.nombre}</b><small>{fechaCorta(o.fecha)}</small>
            </button>
          ))}
        </div>
      ) : (
        <div className="ap-fotos">
          {noches.map((n) => (
            <section key={n.id}>
              <p className="ap-mes">{EXPERIENCIAS[n.tipo].corto} · {fechaCorta(n.fecha)}</p>
              <div className="ap-fotos-rej">{fotosDe(e, n.id).slice(0, 9).map((f, i) => <img key={f.id} src={f.src} alt="" style={{ '--i': i }} />)}</div>
            </section>
          ))}
          {!noches.length && <p className="ap-nota">Las fotos de cada noche se abren 45 min antes y solo las ven los que fueron.</p>}
        </div>
      )}
    </div>
  );
}
function HojaObra({ o, e, alCerrar }) {
  const n = nochePorId(e, o.id);
  return (
    <Hoja alCerrar={alCerrar} oscura>
      <div className="ap-ho">
        <div className="ap-ho-marco">{o.foto ? <img src={o.foto} alt="" /> : <Obra obra={o.obra} semilla={o.id} />}</div>
        <h2>{o.obra.nombre}</h2>
        <p>{EXPERIENCIAS[o.tipo]?.nombre} · {fechaLarga(o.fecha)}</p>
        <div className="ap-ho-col">{o.obra.colores.map((x) => <i key={x} style={{ background: x }} />)}</div>
        {n && fotosDe(e, n.id).length > 0 && <p className="ap-nota">{fotosDe(e, n.id).length} fotos de esa noche</p>}
      </div>
    </Hoja>
  );
}

// ── YO ──────────────────────────────────────────────────────────────────────
function Yo({ e, c, abrir }) {
  const p = puntosDe(c);
  const [avisos, setAvisos] = useState({ lugar: true, preventa: true, fotos: false });
  const mia = proximaMia(e);
  return (
    <div className="ap-pag">
      <Titulo chico={`Familia Arda`} grande={<>{c.nombre.split(' ')[0]} <em>{c.nombre.split(' ').slice(1).join(' ')}</em></>} />
      <div className={`ap-flama n-${p.nivel.id}`}>
        <span className="f"><Flama alto={p.nivel.id === 'hoguera' ? 64 : p.nivel.id === 'flama' ? 52 : 40} /></span>
        <div>
          <p className="et">Nivel</p><h3>{p.nivel.nombre}</h3>
          <p className="pts"><b>{p.saldo.toLocaleString('es-MX')}</b> puntos</p>
          {p.sig && <><span className="barra"><i style={{ width: `${p.avance * 100}%` }} /></span><small>Te faltan {(p.sig.desde - p.ganados).toLocaleString('es-MX')} para {p.sig.nombre}</small></>}
        </div>
      </div>
      <div className="ap-niveles">
        {NIVELES.map((x) => <div key={x.id} className={x.id === p.nivel.id ? 'on' : ''}><b>{x.nombre}</b><span>{x.beneficios[1] || x.beneficios[0]}</span></div>)}
      </div>
      <section className="ap-sec">
        <div className="ap-sec-cab"><h2>Canjea</h2></div>
        <div className="ap-grupo">
          {CANJES.map((x) => (
            <div key={x.id} className="ap-renglon">
              <span><b>{x.nombre}</b><small>{x.pts} pts</small></span>
              <button type="button" disabled={p.saldo < x.pts} onClick={() => { toque(30); canjear(x.id); }}>{p.saldo < x.pts ? 'Falta' : 'Canjear'}</button>
            </div>
          ))}
        </div>
      </section>
      <section className="ap-sec">
        <div className="ap-sec-cab"><h2>Avisos</h2></div>
        <div className="ap-grupo">
          {[['lugar', 'Se liberó un lugar', 'Al instante, te lo guardamos 2 h'], ['preventa', 'Preventas', 'Fechas nuevas antes que nadie'], ['fotos', 'Fotos de tu noche', 'Cuando alguien sube una']].map(([k, t, s]) => (
            <button key={k} type="button" className="ap-renglon" onClick={() => { toque(); setAvisos((a) => ({ ...a, [k]: !a[k] })); }}>
              <span><b>{t}</b><small>{s}</small></span><i className={`ap-switch ${avisos[k] ? 'on' : ''}`} />
            </button>
          ))}
        </div>
      </section>
      <div className="ap-grupo">
        {mia && <button type="button" className="ap-renglon" onClick={() => abrir({ tipo: 'wallet', r: mia.r })}><span><b>Agregar a Apple Wallet</b><small>Tu pase de la próxima noche</small></span><Wallet size={18} /></button>}
        <button type="button" className="ap-renglon rojo" onClick={salir}><span><b>Cerrar sesión</b></span></button>
      </div>
      <p className="ap-firma">Developed by ΚΛΙΖΣΝ</p>
    </div>
  );
}

function HojaWallet({ r, e, alCerrar }) {
  const n = nochePorId(e, r.nocheId);
  const exp = EXPERIENCIAS[n.tipo];
  const [ok, setOk] = useState(false);
  return (
    <Hoja alCerrar={alCerrar} oscura>
      <div className="ap-wallet" style={{ '--c1': n.obra.colores[0] }}>
        <div className="ap-pase">
          <div className="arriba"><Flama alto={18} /> CASA ARDA <small>{fechaCorta(n.fecha)}</small></div>
          <p className="que">{exp.nombre}</p>
          <p className="obra">{n.obra.nombre}</p>
          <div className="datos"><span><small>HORA</small>{horario(exp).split(' a ')[0]}</span><span><small>MESA</small>{r.personas}</span><span><small>CÓDIGO</small>{r.codigo}</span></div>
          <p className="pie">Se enciende solo en tu pantalla de bloqueo esa noche · la dirección va dentro</p>
        </div>
        <button type="button" className={`ap-boton ${ok ? 'hecho' : ''}`} onClick={() => { toque(30); setOk(true); }}>{ok ? <><Check size={16} /> En tu Wallet</> : 'Agregar a Apple Wallet'}</button>
        <button type="button" className="ap-link" onClick={alCerrar}><ChevronLeft size={14} /> Volver</button>
      </div>
    </Hoja>
  );
}
