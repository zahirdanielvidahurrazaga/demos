import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  EXPERIENCIAS, NEGOCIO, PAQUETES, ahora, fechaLarga, horaDe, horario, inicioDe, liquidar, nocheDeHoy, nochePorId,
  pesos, proximas, reservaPorId, reservasDe, simularNoche, tocarTimbre, useArda, ventanaPuerta,
} from '../datos';
import { calendarioIcs } from '../foto';
import { Flama, Palabra } from '../marca';
import { Obra } from '../piezas';
import { cargarSerif } from './hojas';
import './invitacion.css';

// ─────────────────────────────────────────────────────────────────────────────
// LA INVITACIÓN v2 (22-dic-2026; Zahir: «me gusta el concepto, mejóralo
// muchísimo, que se sienta como una experiencia»). Mismo concepto —sobre
// lacrado, dirección secreta, la invitación abre la puerta— contado como
// HISTORIA a pantalla completa (se toca para avanzar, como las historias):
//   sobre → 01 Hola (cuenta regresiva) → 02 La obra (se pinta sola) → 03 Tu mesa
//   → 04 Dónde (se RASPA con el dedo, como Sofar revela el lugar al final)
//   → 05 La llave (puerta de tablillas del pabellón + «Ya llegué» mantenido)
//   → 06 Llévala contigo (Wallet, calendario, mandársela a tu acompañante).
// La segunda vez que se abre ya no sale el sobre: sale el BOLETO, con lo útil.
// ─────────────────────────────────────────────────────────────────────────────

const HOJAS = ['hola', 'obra', 'mesa', 'donde', 'llave', 'llevala'];
const PASIVAS = { hola: 7000, obra: 8000, mesa: 8000 }; // avanzan solas; las demás se tocan
const visto = (id) => { try { return localStorage.getItem(`demo_arda_inv_${id}`) === '1'; } catch { return false; } };
const marcarVisto = (id) => { try { localStorage.setItem(`demo_arda_inv_${id}`, '1'); } catch { /* sin almacenamiento */ } };

function useReloj(ms = 1000) {
  const [, setT] = useState(0);
  useEffect(() => { const id = setInterval(() => setT((x) => x + 1), ms); return () => clearInterval(id); }, [ms]);
  return ahora();
}

export default function InvitacionNoche({ reservaId = null, alCerrar = null, pantalla = false }) {
  const e = useArda();
  const mia = (reservaId && reservaPorId(e, reservaId)) || e.mias.map((id) => reservaPorId(e, id)).find(Boolean);
  const ejemplo = (() => {
    const n = nocheDeHoy(e) || proximas(e).find((x) => x.tipo !== 'taller');
    return n && reservasDe(e, n.id).find((x) => x.paquete === 'cita' && !x.llegada);
  })();
  const r = mia || ejemplo;
  const [fase, setFase] = useState(() => (r && visto(r.id) ? 'boleto' : 'sobre'));
  const [hoja, setHoja] = useState(0);
  useEffect(() => { cargarSerif(); }, []);

  if (!r) return <div className="iv iv-vacia"><Flama alto={40} /><p>Aún no tienes invitación.</p></div>;
  const noche = nochePorId(e, r.nocheId);
  const ir = (f, h = 0) => { setHoja(h); setFase(f); };
  const terminar = () => { marcarVisto(r.id); ir('boleto'); };
  const colores = noche.obra.colores;

  const cuerpo = (
    <div className={`iv ${pantalla ? 'pantalla' : 'en-linea'} t-${noche.tipo}`} style={{ '--c1': colores[0], '--c2': colores[1], '--c3': colores[colores.length - 1] }}>
      <div className="iv-marco">
        {!mia && fase !== 'historia' && <p className="iv-aviso">Invitación de ejemplo · reserva en el Sitio para ver la tuya</p>}
        {alCerrar && fase !== 'historia' && <button type="button" className="iv-cerrar" onClick={alCerrar} aria-label="Cerrar">✕</button>}
        {fase === 'sobre' && <Sobre r={r} alAbrir={() => ir('historia')} />}
        {fase === 'historia' && <Historia r={r} noche={noche} e={e} hoja={hoja} setHoja={setHoja} alTerminar={terminar} />}
        {fase === 'boleto' && <Boleto r={r} noche={noche} alHistoria={(h) => ir('historia', h)} alSobre={() => ir('sobre')} />}
      </div>
    </div>
  );
  return pantalla ? createPortal(cuerpo, document.body) : cuerpo;
}

// ── EL SOBRE: se toca el sello, se rompe en pedazos, la solapa se abre y sube la carta
function Sobre({ r, alAbrir }) {
  const [rompe, setRompe] = useState(false);
  const abrir = () => {
    if (rompe) return; setRompe(true);
    navigator.vibrate?.(18);
    setTimeout(alAbrir, 1900);
  };
  return (
    <div className={`iv-sobre-escena ${rompe ? 'rompe' : ''}`}>
      <p className="iv-sobre-de">Casa Arda te escribió</p>
      <button type="button" className="iv-sobre" onClick={abrir} aria-label="Romper el sello y abrir la invitación">
        <span className="iv-sobre-fondo" />
        <span className="iv-sobre-carta"><Flama alto={30} /><b>{r.nombre.split(' ')[0]}</b></span>
        <span className="iv-sobre-frente" />
        <span className="iv-sobre-solapa" />
        <span className="iv-sobre-para">Para {r.nombre.split(' ')[0]}</span>
        <span className="iv-sello">
          <span className="iv-sello-pieza a" /><span className="iv-sello-pieza b" /><span className="iv-sello-pieza c" />
          <span className="iv-sello-cara"><Flama alto={30} /></span>
        </span>
      </button>
      <p className="iv-sobre-pista">Toca el sello</p>
    </div>
  );
}

// ── LA HISTORIA: hojas a pantalla completa; tocar a la derecha avanza, a la izquierda regresa
function Historia({ r, noche, e, hoja, setHoja, alTerminar }) {
  const clave = HOJAS[hoja];
  const dura = PASIVAS[clave];
  const [pausa, setPausa] = useState(false);
  const [avance, setAvance] = useState(0);
  const inicio = useRef(0);
  const siguiente = useCallback(() => { if (hoja < HOJAS.length - 1) setHoja(hoja + 1); else alTerminar(); }, [hoja, setHoja, alTerminar]);
  const anterior = () => setHoja(Math.max(0, hoja - 1));

  // las hojas pasivas avanzan solas (se pausa mientras dejas el dedo encima)
  useEffect(() => {
    if (!dura) return undefined;
    let raf; let acumulado = 0; let previo = performance.now();
    inicio.current = previo;
    const paso = (t) => {
      const dt = t - previo; previo = t;
      if (!pausa) acumulado += dt;
      const p = Math.min(1, acumulado / dura); setAvance(p);
      if (p >= 1) { siguiente(); return; }
      raf = requestAnimationFrame(paso);
    };
    raf = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(raf);
  }, [hoja, dura, pausa, siguiente]);

  const tocar = (ev) => {
    if (ev.target.closest('button, a, canvas, input, .iv-no-toca')) return;
    const x = ev.clientX - ev.currentTarget.getBoundingClientRect().left;
    if (x < ev.currentTarget.clientWidth * 0.3) anterior(); else siguiente();
  };

  return (
    <div className={`iv-historia h-${clave}`} onClick={tocar}
      onPointerDown={(ev) => { if (!ev.target.closest('button, a, canvas')) setPausa(true); }} onPointerUp={() => setPausa(false)} onPointerCancel={() => setPausa(false)}>
      <div className="iv-barras" aria-hidden="true">
        {HOJAS.map((h, i) => <i key={h} style={{ '--p': i < hoja ? 1 : i > hoja ? 0 : dura ? avance : 1 }} />)}
      </div>
      <div className="iv-cab-h"><Flama alto={18} /><Palabra alto={10} /><span>{fechaLarga(noche.fecha)}</span></div>
      <div className="iv-hoja" key={clave}>
        {clave === 'hola' && <Hola r={r} noche={noche} />}
        {clave === 'obra' && <LaObra noche={noche} />}
        {clave === 'mesa' && <Mesa r={r} noche={noche} />}
        {clave === 'donde' && <Donde alSeguir={siguiente} />}
        {clave === 'llave' && <Llave r={r} noche={noche} e={e} />}
        {clave === 'llevala' && <Llevala r={r} noche={noche} alTerminar={alTerminar} />}
      </div>
      {!dura && clave !== 'llevala' && <button type="button" className="iv-sigue" onClick={siguiente}>Seguir <span>→</span></button>}
    </div>
  );
}

function Cuenta({ hasta }) {
  const t = useReloj(1000);
  const ms = Math.max(0, hasta - t);
  const d = Math.floor(ms / 86400000); const h = Math.floor((ms % 86400000) / 3600000);
  const m = Math.floor((ms % 3600000) / 60000); const s = Math.floor((ms % 60000) / 1000);
  if (ms <= 0) return <p className="iv-cuenta hoy">Es hoy. Te esperamos.</p>;
  return (
    <div className="iv-cuenta" aria-label="Falta para tu noche">
      {[[d, 'días'], [h, 'horas'], [m, 'min'], [s, 'seg']].map(([v, l]) => <span key={l}><b>{String(v).padStart(2, '0')}</b><small>{l}</small></span>)}
    </div>
  );
}

function Hola({ r, noche }) {
  const exp = EXPERIENCIAS[noche.tipo];
  return (
    <section className="iv-hola">
      <div className="iv-brasa" aria-hidden="true"><Flama alto={120} /></div>
      <p className="iv-et">Tienes una invitación</p>
      <h1><span>{r.nombre.split(' ')[0]},</span> <em>esta noche</em> se enciende para ti</h1>
      <p className="iv-fecha">{exp.nombre}<br />{fechaLarga(noche.fecha)} · {horario(exp)}</p>
      <Cuenta hasta={inicioDe(noche)} />
    </section>
  );
}

function LaObra({ noche }) {
  const taller = noche.tipo === 'taller';
  return (
    <section className="iv-obra">
      <p className="iv-et">{taller ? 'Lo que se cocina' : 'La obra de tu noche'}</p>
      <div className="iv-lienzo"><Obra obra={noche.obra} className="iv-pinta" /><span className="iv-pincel" aria-hidden="true" /></div>
      <h2><em>{noche.obra.nombre}</em></h2>
      <div className="iv-colores">{noche.obra.colores.map((c) => <i key={c} style={{ background: c }} />)}</div>
      <p className="iv-txt">{taller ? 'Un chef invitado te guía paso a paso. Tú cocinas, tú te lo comes.' : noche.tipo === 'neon' ? 'Con pintura fluorescente y luz negra. Nadie necesita saber pintar: te guiamos trazo por trazo.' : 'Te guiamos trazo por trazo. Nadie necesita saber pintar, y te la llevas a casa.'}</p>
    </section>
  );
}

function Mesa({ r }) {
  const paq = PAQUETES[r.paquete];
  return (
    <section className="iv-mesa">
      <p className="iv-et">Tu mesa · {r.ocasion || 'Una noche'}</p>
      <h2>{r.personas === 1 ? <>Una silla <em>para ti</em></> : <>Una mesa <em>para {r.personas}</em></>}</h2>
      <ul className="iv-incluye">{paq.incluye.map((x, i) => <li key={x} style={{ '--i': i }}>{x}</li>)}</ul>
      {r.dedicatoria ? (
        <blockquote className="iv-dedica"><p>«{r.dedicatoria}»</p><cite>— {r.nombre.split(' ')[0]}</cite></blockquote>
      ) : <p className="iv-txt">Llega quince minutos antes: así escoges lugar frente a la Estrella.</p>}
      {r.alergias?.length > 0 && <p className="iv-nota">Ya sabemos: {r.alergias.join(', ').toLowerCase()}. La cocina lo tiene anotado.</p>}
    </section>
  );
}

// la dirección se RASPA con el dedo: lo único que no está en todo internet
function Donde({ alSeguir }) {
  const lienzo = useRef(null);
  const [descubierta, setDescubierta] = useState(false);
  useEffect(() => {
    const c = lienzo.current; if (!c) return undefined;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = c.clientWidth; const h = c.clientHeight;
    c.width = w * dpr; c.height = h * dpr;
    const g = c.getContext('2d'); g.scale(dpr, dpr);
    // lámina dorada con brillo y textura
    const grad = g.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#8C6A33'); grad.addColorStop(0.45, '#E2C27E'); grad.addColorStop(0.55, '#F4DFA8'); grad.addColorStop(1, '#9A7638');
    g.fillStyle = grad; g.fillRect(0, 0, w, h);
    g.globalAlpha = 0.12;
    for (let i = 0; i < 900; i++) { g.fillStyle = i % 2 ? '#fff' : '#5a3f15'; g.fillRect(Math.random() * w, Math.random() * h, 1, 1); }
    g.globalAlpha = 1;
    g.fillStyle = 'rgba(60, 38, 10, .75)'; g.font = '600 11px "Inter Tight", system-ui'; g.textAlign = 'center';
    g.fillText('RASPA CON EL DEDO', w / 2, h / 2 + 4);
    g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 34;
    let ultimo = null; let raspado = 0;
    const punto = (ev) => { const b = c.getBoundingClientRect(); return [ev.clientX - b.left, ev.clientY - b.top]; };
    const medir = () => {
      const d = g.getImageData(0, 0, c.width, c.height).data; let claros = 0;
      for (let i = 3; i < d.length; i += 64) if (d[i] === 0) claros++;
      return claros / (d.length / 64);
    };
    const mover = (ev) => {
      if (!ultimo) return;
      const p = punto(ev); g.beginPath(); g.moveTo(...ultimo); g.lineTo(...p); g.stroke(); ultimo = p;
      raspado++;
      if (raspado % 8 === 0 && medir() > 0.42) { setDescubierta(true); navigator.vibrate?.(12); }
    };
    const bajar = (ev) => { try { c.setPointerCapture(ev.pointerId); } catch { /* sin captura */ } ultimo = punto(ev); mover(ev); };
    const subir = () => { ultimo = null; };
    c.addEventListener('pointerdown', bajar); c.addEventListener('pointermove', mover); c.addEventListener('pointerup', subir); c.addEventListener('pointercancel', subir);
    return () => { c.removeEventListener('pointerdown', bajar); c.removeEventListener('pointermove', mover); c.removeEventListener('pointerup', subir); c.removeEventListener('pointercancel', subir); };
  }, []);
  const { lat, lng } = NEGOCIO;
  return (
    <section className="iv-donde">
      <p className="iv-et">Dónde</p>
      <h2>La dirección <em>no está en ningún lado</em></h2>
      <p className="iv-txt">Solo la tiene quien viene. Es tuya: no la compartas.</p>
      <div className={`iv-rasca ${descubierta ? 'fuera' : ''}`}>
        <div className="iv-rasca-debajo">
          <b>{NEGOCIO.direccion}</b>
          <span>{NEGOCIO.piso} · {NEGOCIO.zona}</span>
          <i>Dirección de ejemplo</i>
        </div>
        <canvas ref={lienzo} className="iv-no-toca" aria-label="Raspa para ver la dirección" />
      </div>
      {descubierta ? (
        <div className="iv-donde-acc">
          <a className="iv-boton" href={`https://maps.google.com/?q=${lat},${lng}`} target="_blank" rel="noreferrer">Abrir en Maps</a>
          <button type="button" className="iv-boton claro" onClick={alSeguir}>¿Y la puerta?</button>
        </div>
      ) : <button type="button" className="iv-link" onClick={() => setDescubierta(true)}>No puedo raspar, enséñamela</button>}
      <p className="iv-nota">Abajo no hay recepción ni timbre: tu invitación abre la puerta.</p>
    </section>
  );
}

// la llave: la misma puerta de tablillas de la entrada del sitio; «Ya llegué» se mantiene 1 s
function Llave({ r, noche }) {
  const t = useReloj(500);
  const v = ventanaPuerta(noche, t);
  const ll = r.llegada;
  const abiertaHace = ll?.abierta ? (t - ll.abierta) / 1000 : null;
  const abierta = abiertaHace !== null && abiertaHace >= 0;
  const [carga, setCarga] = useState(0);
  const tiempo = useRef(null);
  const soltar = () => { cancelAnimationFrame(tiempo.current); setCarga(0); };
  const presionar = () => {
    const ini = performance.now();
    const paso = (ts) => {
      const p = Math.min(1, (ts - ini) / 1000); setCarga(p);
      if (p >= 1) { tocarTimbre(r.id); navigator.vibrate?.([20, 40, 20]); setCarga(0); return; }
      tiempo.current = requestAnimationFrame(paso);
    };
    tiempo.current = requestAnimationFrame(paso);
  };

  let estado;
  if (t > v.cierra && !ll) estado = <p className="iv-txt">Esta noche ya pasó.</p>;
  else if (!v.abierta && !ll) {
    const h = Math.floor(v.falta / 3600000); const m = Math.floor((v.falta % 3600000) / 60000);
    estado = (
      <>
        <p className="iv-txt">Tu invitación abre la puerta desde las <b>{horaDe(v.abre)}</b>{v.falta < 86400000 ? ` · faltan ${h ? `${h} h ` : ''}${m} min` : ''}.</p>
        <button type="button" className="iv-link" onClick={simularNoche}>Simular que ya es la noche</button>
      </>
    );
  } else if (!ll) {
    estado = (
      <>
        <p className="iv-txt">¿Ya estás abajo? Mantén presionado.</p>
        <button type="button" className="iv-llegue" style={{ '--c': carga }}
          onPointerDown={presionar} onPointerUp={soltar} onPointerLeave={soltar} onContextMenu={(ev) => ev.preventDefault()}>
          <svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="56" /><circle cx="60" cy="60" r="56" className="aro" /></svg>
          <span>Ya llegué</span>
        </button>
      </>
    );
  } else if (!ll.abierta) estado = <p className="iv-txt espera"><i />Le avisamos a {NEGOCIO.anfitrion}. Te abre en un momento desde arriba.</p>;
  else if (abiertaHace < 0) estado = <p className="iv-txt espera"><i />Abriendo…</p>;
  else if (abiertaHace < 12) estado = <p className="iv-abierta"><b>Empuja la puerta</b><span>{Math.max(0, Math.ceil(12 - abiertaHace))} s</span></p>;
  else estado = <p className="iv-txt">Entraste a las {horaDe(ll.abierta)}. Sube al {NEGOCIO.piso.toLowerCase()}: te esperamos.</p>;

  return (
    <section className="iv-llave">
      <p className="iv-et">La llave</p>
      <h2>Tu invitación <em>abre la puerta</em></h2>
      <div className={`iv-puerta ${abierta ? 'abre' : ''}`} style={{ '--c': carga }} aria-hidden="true">
        <span className="luz" />
        {Array.from({ length: 9 }, (_, i) => <i key={i} style={{ '--k': Math.abs(i - 4) }} />)}
      </div>
      <div className="iv-llave-estado">{estado}</div>
    </section>
  );
}

function Llevala({ r, noche, alTerminar }) {
  const [wallet, setWallet] = useState(false);
  const resta = r.total - r.pagado;
  const exp = EXPERIENCIAS[noche.tipo];
  const texto = encodeURIComponent(`Te invito a Casa Arda ✨ ${exp.nombre}, ${fechaLarga(noche.fecha)} · ${horario(exp)}. Aquí está tu invitación: casaarda.mx/i/${r.codigo.slice(5).toLowerCase()}`);
  return (
    <section className="iv-llevala">
      <p className="iv-et">Llévala contigo</p>
      <h2>Nos vemos <em>en la terraza</em></h2>
      <div className="iv-acciones">
        <button type="button" className="iv-accion negra" onClick={() => setWallet(true)}><b>Agregar a Wallet</b><small>Se enciende sola el día de tu noche</small></button>
        <button type="button" className="iv-accion" onClick={() => calendarioIcs({ titulo: `Casa Arda · ${exp.nombre}`, inicio: inicioDe(noche), fin: inicioDe(noche) + 4 * 3600000, lugar: 'La dirección está en tu invitación', nota: `«${noche.obra.nombre}» · ${r.codigo}` })}><b>A mi calendario</b><small>Con aviso 3 h antes</small></button>
        {r.personas > 1 && <a className="iv-accion" href={`https://wa.me/?text=${texto}`} target="_blank" rel="noreferrer"><b>Mandársela a quien viene conmigo</b><small>Por WhatsApp, con su propia llave</small></a>}
        {resta > 0 && <button type="button" className="iv-accion" onClick={() => liquidar(r.id)}><b>Liquidar {pesos(resta)}</b><small>O lo pagas ahí. Pagaste {pesos(r.pagado)} de {pesos(r.total)}</small></button>}
      </div>
      <button type="button" className="iv-boton" onClick={alTerminar}>Ver mi boleto</button>
      {wallet && <PaseWallet r={r} noche={noche} alCerrar={() => setWallet(false)} />}
    </section>
  );
}

// vista previa del pase (en la app nativa: PassKit / Google Wallet)
function PaseWallet({ r, noche, alCerrar }) {
  const exp = EXPERIENCIAS[noche.tipo];
  return (
    <div className="iv-wallet-velo iv-no-toca" onClick={alCerrar}>
      <div className="iv-wallet" onClick={(ev) => ev.stopPropagation()}>
        <p className="cab"><button type="button" onClick={alCerrar}>Cancelar</button><b>Pase</b><button type="button" className="fuerte" onClick={alCerrar}>Agregar</button></p>
        <div className="iv-pase">
          <div className="arriba"><Flama alto={22} /><span>CASA ARDA</span><small>{horaDe(inicioDe(noche))}</small></div>
          <p className="que">{exp.nombre}</p>
          <p className="obra">{noche.obra.nombre}</p>
          <div className="datos"><span><small>FECHA</small>{fechaLarga(noche.fecha)}</span><span><small>MESA</small>{r.personas}</span></div>
          <div className="datos"><span><small>NOMBRE</small>{r.nombre}</span><span><small>CÓDIGO</small>{r.codigo}</span></div>
          <p className="pie">La dirección y la llave están en tu invitación.</p>
        </div>
        <p className="iv-wallet-nota">Vista previa de la demo: en la app real se agrega con Apple Wallet o Google Wallet.</p>
      </div>
    </div>
  );
}

// ── EL BOLETO: lo que ves cuando ya abriste la invitación
function Boleto({ r, noche, alHistoria, alSobre }) {
  const exp = EXPERIENCIAS[noche.tipo];
  return (
    <div className="iv-boleto-escena">
      <article className="iv-boleto">
        <div className="iv-boleto-obra"><Obra obra={noche.obra} /><span>{noche.obra.nombre}</span></div>
        <div className="iv-boleto-cuerpo">
          <p className="iv-et">{exp.nombre} · {r.codigo}</p>
          <p className="iv-boleto-fecha">{fechaLarga(noche.fecha)}</p>
          <p className="iv-txt">{horario(exp)} · mesa para {r.personas}</p>
          <Cuenta hasta={inicioDe(noche)} />
        </div>
        <div className="iv-boleto-talon">
          <button type="button" onClick={() => alHistoria(3)}><b>Dónde</b><small>Ver la dirección</small></button>
          <button type="button" onClick={() => alHistoria(4)}><b>La llave</b><small>Abrir la puerta</small></button>
          <button type="button" onClick={() => alHistoria(5)}><b>Wallet</b><small>y calendario</small></button>
        </div>
      </article>
      <div className="iv-boleto-acc">
        <button type="button" className="iv-link" onClick={() => alHistoria(0)}>Ver la invitación otra vez</button>
        <button type="button" className="iv-link" onClick={alSobre}>Abrir el sobre</button>
      </div>
    </div>
  );
}
