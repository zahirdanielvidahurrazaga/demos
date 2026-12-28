import { useEffect, useRef, useState } from 'react';
import { Castle, Users } from 'lucide-react';
import { GRADOS, HOY, MOMENTOS, adulto, ahoraMin, alumno, cerrarAutos, conteo, delGrupo, deshacer, dia, entregar, fechaLarga, hora, irA, llamar, mayus, momentoDe, nuevoId, obtener, olvidarPermiso, rechazo, registrarEntrada, registrarEquipo, useEscuela, useReloj, yaVa } from '../datos';
import { Logo, Retrato } from '../marca';
import { Opciones } from '../comun';
import { PUEDE_GRANDE, alternarGrande, decir, useGrande, useLector, useMedia } from '../util';
import { Credencial } from '../credencial/Credencial';
import Muro from './Muro';
import Capa from './Capa';
import Recoge from './Recoge';
import NoEsta from './NoEsta';
import Fotos from './Fotos';
import Quien from './Quien';
import Casa from './Llamada';
import Visita from './Visita';
import { Acompanado, Cancelada, Falsa, Personal, Saludo, Vencido, Vetado } from './Pantallas';
import { cortoDe, delAlumno, interpreta, nombresDe, pasesDe } from './lectura';
import { enSilencio, ponerSilencio, sonar } from './sonido';
import './puerta.css';

// ─────────────────────────────────────────────────────────────────────────────
// LA PUERTA — se entra y se sale de dos maneras, y ninguna depende de la otra:
//  · Con lector: la tableta con lector USB de la entrada (este archivo). El lector lo pone KaiZen.
//  · Con su foto: quien está en la puerta toca al niño y a quien vino por él (Fotos.jsx y Quien.jsx). No pide nada a la familia.
//
// En reposo es el castillo: un ladrillo por alumno. Al leer una credencial la
// pantalla toma el color del grupo, saluda y se encoge hasta volverse su ladrillo.
// A la salida nace de su ladrillo y se va por el portón.
//
// Cualquier lector USB sirve (escribe como teclado y termina en Enter). Las
// credenciales de la mesa de abajo son para probar sin él.
// ─────────────────────────────────────────────────────────────────────────────

const DURA = { entra: 4300, tarde: 5200, repetida: 2800, solo: 3600, sale: 3300, equipo: 3400, falsa: 6500, vencido: 6500 };
const SALUDOS = ['entra', 'repetida', 'solo', 'sale'];
const BLANCO = '#FFF8EA';
const TEXTO = {
  entrada: { t: 'Buenos días', p: 'Acerca tu credencial al lector y se pinta tu ladrillo.', b: 'Entrar con su foto' },
  clases: { t: 'Estamos en clases', p: 'La puerta está cerrada. Si vienes por alguien antes de la hora, acerca tu credencial.', b: 'Entregar con su foto' },
  salida: { t: 'Hora de salir', p: 'Acerca tu credencial al lector. Si no la traes, con su foto también se entrega.', b: 'Entregar con su foto' },
};

export default function Puerta({ empieza = '' }) {
  const e = useEscuela(); const min = useReloj(1000); const m = momentoDe(min); const grande = useGrande();
  const muro = useRef(null); const mesa = useRef(null);
  const [p, setP] = useState(null); const [cierra, setCierra] = useState(false); const [antes, setAntes] = useState(BLANCO);
  // en un celular lo natural es tocar fotos; en la tableta de la entrada, el castillo y el lector
  const chico = useMedia('(max-width: 820px)'); const [modo, setModo] = useState(() => empieza || new URLSearchParams(window.location.search).get('con')); const fotos = (modo || (chico ? 'fotos' : 'lector')) === 'fotos';
  const [ventana, setVentana] = useState(null); const [mira, setMira] = useState(null); const [mudo, setMudo] = useState(enSilencio); const [lee, setLee] = useState(null);

  // ── abrir y cerrar pantallas ──
  const abrir = (r, origen) => {
    const g = r.lista?.map((a) => GRADOS.findIndex((x) => x.id === a.grado));
    if (r.tipo === 'entra') { r.lista.forEach((a) => registrarEntrada(a.id)); sonar('entra', g); } else if (r.tipo === 'solo') { entregar(r.lista.map((a) => a.id), 'solo'); sonar('sale', g); } else if (r.tipo === 'sale') sonar('sale', g);
    else if (r.tipo === 'equipo') { registrarEquipo(r.p.id); sonar('entra', [2]); } else if (['falsa', 'cancelada', 'noesta', 'vencido'].includes(r.tipo)) sonar('no'); else sonar('lee');
    if (r.tipo === 'noesta') olvidarPermiso();
    setAntes(p ? (SALUDOS.includes(p.tipo) ? GRADOS.find((x) => x.id === p.lista[0].grado).suave : BLANCO) : null);
    setVentana(null); setCierra(false); setP({ ...r, n: nuevoId('l'), origen });
  };
  const leer = (texto, origen) => { const a = obtener(); abrir(interpreta(a, texto, ahoraMin(a)), origen); };
  const cerrar = () => setCierra(true);
  const termina = () => { setP(null); setCierra(false); };
  useLector((t) => leer(t), !ventana);

  useEffect(() => {
    const t = DURA[p?.tarde ? 'tarde' : p?.tipo]; if (!t) return undefined;
    const r = setTimeout(() => setCierra(true), t); return () => clearTimeout(r);
  }, [p]);
  // si nadie atiende el Salón en otra pestaña, la maestra los manda sola
  useEffect(() => {
    const t = setInterval(() => {
      const a = obtener(); const ya = ahoraMin(a); const hay = Date.now() - Number(localStorage.getItem('demo_cricri_salon') || 0) < 6000;
      Object.entries(a.hoy).forEach(([id, v]) => { if (v.llamado && !v.va && ya - v.llamado.t > (hay ? 1.9 : 0.42)) yaVa(id); });
      cerrarAutos();
    }, 900);
    return () => clearInterval(t);
  }, []);

  // ── con su foto ──
  const seVan = (ids, con) => {
    const antes = obtener(); const l = ids.map((i) => alumno(antes, i)); const g = l.map((a) => GRADOS.findIndex((x) => x.id === a.grado)); setVentana(null);
    if (m === 'clases' && con !== 'solo' && !dia(antes, l[0], min).llamado) { abrir({ tipo: 'recoge', quien: con }); return; }   // está en clase: primero se le avisa a su salón
    entregar(ids, con); if (fotos) sonar('sale', g); else abrir({ tipo: 'sale', lista: l });
    decir(`${nombresDe(l)} ${l.length > 1 ? 'salieron' : 'salió'} ${con === 'solo' ? 'por su cuenta' : `con ${cortoDe(adulto(antes, con))}`}.`, { texto: 'Deshacer', hacer: () => deshacer(ids, antes) });
  };
  const queVayan = (ids) => { llamar(ids); sonar('llama'); setVentana(null); decir(ids.length > 1 ? 'Ya les avisamos a sus salones.' : 'Ya le avisamos a su salón.'); };

  // ── de las credenciales de la mesa ──
  const toma = (ps, el) => {
    const c = el.querySelector('.cc-pt-tarjeta').getBoundingClientRect(); const origen = { x: c.left, y: c.top, w: c.width, h: c.height };
    setLee(ps.id); sonar('lee');
    setTimeout(() => { setLee(null); if (ps.noesta && !obtener().pases.some((x) => x.id === ps.noesta.quien && !x.usado)) abrir({ tipo: 'noesta', ...ps.noesta }, origen); else if (ps.noesta) abrir({ tipo: 'recoge', quien: ps.noesta.quien }, origen); else leer(ps.texto, origen); }, 430);
  };

  const grupos = GRADOS.map((g) => delGrupo(e, g.id).map((a) => { const d = dia(e, a, min); return { a, d, estado: d.salio !== null ? 'salio' : d.entro !== null ? 'dentro' : 'espera' }; }));
  const todos = grupos.flat(); const c = conteo(e, todos.map((x) => x.a), min);
  const vuela = p && p.tipo === 'entra' && !cierra ? p.lista.map((a) => a.id) : [];
  const recien = p ? [] : todos.filter((x) => (x.estado === 'dentro' && min - x.d.entro < 0.36) || (x.estado === 'salio' && min - x.d.salio < 0.3)).slice(0, 3).map((x) => ({ id: x.a.id, nota: x.estado === 'salio' ? 'ya se va' : 'ya llegó' }));
  const visto = mira && todos.find((x) => x.a.id === mira && x.estado === 'dentro'); const nombres = visto ? [{ id: mira, nota: `${GRADOS.find((g) => g.id === visto.a.grado).nombre}, desde las ${hora(visto.d.entro)}` }] : recien;
  const esperan = Object.entries(todos.reduce((s, x) => { if (x.d.llamado && x.d.salio === null) (s[x.d.llamado.con || x.a.familia] ||= []).push(x); return s; }, {})).map(([clave, l]) => ({ clave, l, con: l[0].d.llamado.con }));
  const alEsperado = ({ con, l }) => (con ? abrir({ tipo: 'recoge', quien: con }) : setVentana({ tipo: 'quien', id: l[0].a.id }));
  const cuenta = m === 'entrada' ? [[c.adentro, c.adentro === 1 ? 'ya está adentro' : 'ya están adentro'], [c.espera, c.espera === 1 ? 'viene en camino' : 'vienen en camino']] : m === 'clases' ? [[c.adentro, 'en sus salones'], [c.falta, c.falta === 1 ? 'no vino' : 'no vinieron']] : [[c.adentro, c.adentro === 1 ? 'sigue adentro' : 'siguen adentro'], [c.salio, c.salio === 1 ? 'ya va a su casa' : 'ya van a su casa']];

  const desde = () => p.origen || { x: window.innerWidth / 2 - 60, y: window.innerHeight, w: 120, h: 40 };
  const alPorton = () => muro.current?.porton();
  const capa = p && {
    cancelada: () => <Cancelada e={e} a={p.a} ad={p.ad} quien={p.quien} alCerrar={cerrar} alPasar={() => abrir(delAlumno(e, p.a, min))} />,
    falsa: () => <Falsa imita={p.imita} alCerrar={cerrar} />,
    vencido: () => <Vencido ad={p.ad} alCerrar={cerrar} />,
    equipo: () => <Personal p={p.p} min={min} />,
    acompanado: () => <Acompanado a={p.a} alCerrar={cerrar} alBuscar={() => { cerrar(); setVentana({ tipo: 'quien', id: p.a.id }); }} />,
    recoge: () => <Recoge e={e} min={min} quien={p.quien} alCerrar={cerrar} alEntrar={(l) => abrir({ tipo: 'entra', lista: l })} alSalir={(l) => abrir({ tipo: 'sale', lista: l })} />,
    noesta: () => <NoEsta e={e} min={min} quien={p.quien} nombre={p.nombre} parentesco={p.parentesco} alumnos={p.alumnos} motivo={p.motivo} alCerrar={cerrar} alAutorizado={(q, ids) => { if (fotos && m === 'salida') { cerrar(); seVan(ids, q); } else abrir({ tipo: 'recoge', quien: q }); }} />,
    vetado: () => <Vetado e={e} v={p.v} alCerrar={cerrar} alAnotar={() => { const ad = adulto(e, p.v.id); rechazo({ nombre: ad.nombre, alumnos: [p.v.a.id], vetado: true }); decir('Anotado. Dirección ya lo tiene en su tablero.'); cerrar(); }} />,
  }[p.tipo];

  return (
    <div className={`cc-pt ${m} ${fotos ? 'fotos' : ''}`}>
      <header className="cc-pt-cab">
        <Logo size={30} />
        <div className="cc-pt-modo" role="group" aria-label="Cómo se atiende la puerta">{[['lector', 'Con lector'], ['fotos', 'Con su foto']].map(([id, t]) => <button key={id} type="button" aria-pressed={fotos === (id === 'fotos')} onClick={() => { setModo(id); setMira(null); window.scrollTo({ top: 0, behavior: 'instant' }); }}>{id === 'fotos' ? <Users size={18} strokeWidth={2.5} /> : <Castle size={18} strokeWidth={2.5} />}{t}</button>)}</div>
        <div className="cc-pt-otros">
          <Opciones nombre="Momento del día" valor={m} alCambiar={irA} opciones={MOMENTOS.map((x) => ({ id: x.id, nombre: x.nombre }))} />
          <button type="button" className="cc-enlace" onClick={() => { ponerSilencio(!mudo); setMudo(!mudo); if (mudo) sonar('entra', [4]); }}>{mudo ? 'Con sonido' : 'Sin sonido'}</button>
          {PUEDE_GRANDE && <button type="button" className="cc-enlace" onClick={alternarGrande}>{grande ? 'Salir de pantalla completa' : 'Pantalla completa'}</button>}
        </div>
      </header>

      {fotos ? <Fotos e={e} min={min} m={m} grupos={grupos} esperan={esperan} alEsperado={alEsperado} alEscoger={(id) => setVentana({ tipo: 'quien', id })} alCasa={(ids) => setVentana({ tipo: 'casa', ids })} /> : <>
      <div className="cc-pt-muro"><Muro ref={muro} grupos={grupos} oculta={vuela} nombres={nombres} abierto={m === 'entrada' || (m === 'salida' && !!p)} alSenalar={setMira} /></div>

      <div className="cc-pt-lado">
        <p className="cc-pt-fecha">{mayus(fechaLarga(HOY))}</p>
        <time className={`cc-pt-hora ${hora(min).length > 4 ? 'larga' : ''}`}>{hora(min)}</time>
        <h1>{TEXTO[m].t}</h1>
        <p className="cc-pt-dice">{TEXTO[m].p}</p>
        {esperan.length ? (
          <ul className="cc-pt-cola" aria-label="Por entregar">
            {esperan.map((y) => { const { clave, con, l } = y; const listos = l.every((x) => x.d.va); return (
              <li key={clave}><button type="button" className={listos ? 'listo' : ''} onClick={() => alEsperado(y)}>
                <span className="cc-pt-cola-caras">{l.map((x) => <i key={x.a.id} style={{ background: GRADOS.find((g) => g.id === x.a.grado).suave }}><Retrato a={x.a} chico alt="" /></i>)}</span>
                <span><b>{nombresDe(l.map((x) => x.a))}</b><small>{listos ? (l.length > 1 ? 'Ya vienen para acá' : 'Ya viene para acá') : 'Avisamos a su salón'}{con ? `, con ${cortoDe(adulto(e, con))}` : ''}</small></span>
              </button></li>
            ); })}
          </ul>
        ) : <p className="cc-pt-cuenta">{cuenta.map(([n, t]) => <span key={t}><b>{n}</b> {t}</span>)}</p>}
        <p className="cc-pt-mano"><button type="button" className="cc-boton claro" onClick={() => setModo('fotos')}><Users size={19} strokeWidth={2.5} /> {TEXTO[m].b}</button><button type="button" className="cc-enlace" onClick={() => setVentana({ tipo: 'visita' })}>Vengo de visita</button></p>
      </div>

      <div className="cc-pt-mesa" ref={mesa}>
        <p>Toma una y pásala por el lector</p>
        <ul>
          {pasesDe(e, min).map((x) => (
            <li key={x.id}><button type="button" className={`cc-pt-pase ${lee === x.id ? 'lee' : ''}`} disabled={!!lee} onClick={(ev) => toma(x, ev.currentTarget)}>
              <span className="cc-pt-tarjeta">{x.tipo === 'otra' ? <span className="cc-pt-otra"><i /><b /><b /></span> : x.tipo === 'sin' ? <span className="cc-pt-sin"><Retrato a={x.de} alt="" /></span> : <Credencial e={e} tipo={x.tipo} de={x.de} />}</span>
              <span className="cc-pt-quien"><b>{x.nombre}</b>{x.nota && <small>{x.nota}</small>}</span>
            </button></li>
          ))}
        </ul>
      </div>
      </>}

      {p && antes && !cierra && <div className="cc-pt-antes" style={{ background: antes }} key={`a${p.n}`} />}
      {p && SALUDOS.includes(p.tipo) && p.lista.map((a, i) => (
        <Capa key={`${p.n}${a.id}`} i={i} n={p.lista.length} cierra={cierra} alFin={termina} className="saludo" role="status" onClick={cerrar} style={{ background: GRADOS.find((g) => g.id === a.grado).suave, '--ancho': `${100 / p.lista.length}%`, '--izq': `${(100 / p.lista.length) * i}%` }}
          desde={p.tipo === 'sale' || p.tipo === 'solo' ? () => muro.current?.donde(a.id) : desde} hacia={p.tipo === 'entra' || (p.tipo === 'repetida' && p.d.salio === null) ? () => muro.current?.donde(a.id) : alPorton}>
          <Saludo a={a} modo={p.tipo === 'entra' && p.tarde ? 'tarde' : p.tipo} min={min} d={p.d} />
        </Capa>
      ))}
      {capa && <Capa key={p.n} cierra={cierra} alFin={termina} desde={desde} role="region" aria-live="polite" aria-label="Lectura" style={{ background: p.tipo === 'equipo' ? '#D6EEDB' : BLANCO }} onClick={p.tipo === 'equipo' ? cerrar : undefined}>{capa()}</Capa>}

      {ventana?.tipo === 'quien' && <Quien key={ventana.id} e={e} min={min} id={ventana.id} alCerrar={() => setVentana(null)} alEntregar={seVan} alLlamar={queVayan} alOtro={(x) => abrir({ tipo: 'noesta', ...x })} alVetado={(v) => abrir({ tipo: 'vetado', v })} />}
      {ventana?.tipo === 'casa' && <Casa e={e} ids={ventana.ids} alCerrar={() => setVentana(null)} />}
      {ventana?.tipo === 'visita' && <Visita min={min} alCerrar={() => setVentana(null)} />}
    </div>
  );
}
