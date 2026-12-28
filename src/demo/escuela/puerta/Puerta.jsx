import { useEffect, useRef, useState } from 'react';
import { GRADOS, HOY, MOMENTOS, adulto, ahoraMin, cerrarAutos, conteo, delGrupo, dia, entregar, fechaLarga, hora, irA, mayus, momentoDe, nuevoId, obtener, olvidarPermiso, registrarEntrada, registrarEquipo, useEscuela, useReloj, yaVa } from '../datos';
import { Hojas, Logo, Retrato } from '../marca';
import { Opciones } from '../comun';
import { PUEDE_GRANDE, alternarGrande, useGrande, useLector } from '../util';
import { Credencial } from '../credencial/Credencial';
import Arbol from './Arbol';
import Capa from './Capa';
import Recoge from './Recoge';
import NoEsta from './NoEsta';
import SinCredencial from './SinCredencial';
import Visita from './Visita';
import { Acompanado, Cancelada, Falsa, Personal, Saludo, Vencido } from './Pantallas';
import { cortoDe, delAlumno, interpreta, nombresDe, pasesDe } from './lectura';
import { enSilencio, ponerSilencio, sonar } from './sonido';
import './puerta.css';

// ─────────────────────────────────────────────────────────────────────────────
// LA PUERTA — la tableta con lector USB que está en la entrada.
//
// En reposo es un árbol que se llena: una hoja por alumno, en la rama y del color
// de su grado. Al leer una credencial la pantalla toma el color del grupo, saluda
// y se encoge hasta volverse su hoja. A la salida, la hoja se suelta.
//
// Cualquier lector USB sirve (escribe como teclado y termina en Enter). Las
// credenciales de la mesa de abajo son para probar sin él.
// ─────────────────────────────────────────────────────────────────────────────

const DURA = { entra: 4300, tarde: 5200, repetida: 2800, solo: 3600, sale: 3300, equipo: 3400, falsa: 6500, vencido: 6500 };
const SALUDOS = ['entra', 'repetida', 'solo', 'sale'];
const BLANCO = '#fff';
const TEXTO = {
  entrada: { t: 'Buenos días', p: 'Acerca tu credencial al lector y sale tu hoja en el árbol.' },
  clases: { t: 'Estamos en clases', p: 'La puerta está cerrada. Si vienes por alguien antes de la hora, acerca tu credencial.' },
  salida: { t: 'Hora de salir', p: 'Quien viene por ustedes acerca su credencial y los llamamos a su salón.' },
};

export default function Puerta() {
  const e = useEscuela(); const min = useReloj(1000); const m = momentoDe(min); const grande = useGrande();
  const arbol = useRef(null); const mesa = useRef(null);
  const [p, setP] = useState(null); const [cierra, setCierra] = useState(false); const [antes, setAntes] = useState(BLANCO);
  const [ventana, setVentana] = useState(null); const [mira, setMira] = useState(null); const [mueve, setMueve] = useState([]); const [mudo, setMudo] = useState(enSilencio); const [lee, setLee] = useState(null);

  // ── abrir y cerrar pantallas ──
  const abrir = (r, origen) => {
    const g = r.lista?.map((a) => GRADOS.findIndex((x) => x.id === a.grado));
    if (r.tipo === 'entra') { r.lista.forEach((a) => registrarEntrada(a.id)); sonar('entra', g); } else if (r.tipo === 'solo') { entregar(r.lista.map((a) => a.id), 'solo'); sonar('sale', g); } else if (r.tipo === 'sale') sonar('sale', g);
    else if (r.tipo === 'equipo') { registrarEquipo(r.p.id); sonar('entra', [2]); } else if (['falsa', 'cancelada', 'noesta', 'vencido'].includes(r.tipo)) sonar('no'); else sonar('lee');
    if (r.tipo === 'noesta') olvidarPermiso();
    setAntes(p ? (SALUDOS.includes(p.tipo) ? GRADOS.find((x) => x.id === p.lista[0].grado).papel : BLANCO) : null);
    setVentana(null); setCierra(false); setP({ ...r, n: nuevoId('l'), origen });
  };
  const leer = (texto, origen) => { const a = obtener(); abrir(interpreta(a, texto, ahoraMin(a)), origen); };
  const cerrar = () => setCierra(true);
  const termina = () => { if (p?.tipo === 'entra' || (p?.tipo === 'repetida' && p.d.salio === null)) { setMueve(p.lista.map((a) => a.grado)); setTimeout(() => setMueve([]), 1300); } setP(null); setCierra(false); };
  useLector((t) => leer(t), !ventana);

  useEffect(() => {
    const t = DURA[p?.tarde ? 'tarde' : p?.tipo]; if (!t) return undefined;
    const r = setTimeout(() => setCierra(true), t); return () => clearTimeout(r);
  }, [p]);
  // si nadie atiende el Salón en otra pestaña, la maestra los manda sola
  useEffect(() => {
    const t = setInterval(() => {
      const a = obtener(); const ya = ahoraMin(a); const hay = Date.now() - Number(localStorage.getItem('demo_escuela_salon') || 0) < 6000;
      Object.entries(a.hoy).forEach(([id, v]) => { if (v.llamado && !v.va && ya - v.llamado.t > (hay ? 1.9 : 0.42)) yaVa(id); });
      cerrarAutos();
    }, 900);
    return () => clearInterval(t);
  }, []);

  // ── de las credenciales de la mesa ──
  const toma = (ps, el) => {
    const c = el.querySelector('.am-pt-tarjeta').getBoundingClientRect(); const origen = { x: c.left + c.width / 2, y: c.top + 20, largo: 90, giro: -62 };
    setLee(ps.id); sonar('lee');
    setTimeout(() => { setLee(null); if (ps.noesta && !obtener().pases.some((x) => x.id === ps.noesta.quien && !x.usado)) abrir({ tipo: 'noesta', ...ps.noesta }, origen); else if (ps.noesta) abrir({ tipo: 'recoge', quien: ps.noesta.quien }, origen); else leer(ps.texto, origen); }, 430);
  };

  const grupos = GRADOS.map((g) => delGrupo(e, g.id).map((a) => { const d = dia(e, a, min); return { a, d, estado: d.salio !== null ? 'salio' : d.entro !== null ? 'dentro' : 'espera' }; }));
  const todos = grupos.flat(); const c = conteo(e, todos.map((x) => x.a), min);
  const vuela = p && p.tipo === 'entra' && !cierra ? p.lista.map((a) => a.id) : [];
  const recien = p ? [] : todos.filter((x) => (x.estado === 'dentro' && min - x.d.entro < 0.36) || (x.estado === 'salio' && min - x.d.salio < 0.3)).slice(0, 3).map((x) => ({ id: x.a.id, nota: x.estado === 'salio' ? 'ya se va' : 'ya llegó' }));
  const visto = mira && todos.find((x) => x.a.id === mira && x.estado === 'dentro'); const nombres = visto ? [{ id: mira, nota: `${GRADOS.find((g) => g.id === visto.a.grado).nombre}, desde las ${hora(visto.d.entro)}` }] : recien;
  const esperan = Object.entries(todos.reduce((s, x) => { if (x.d.llamado && x.d.salio === null) (s[x.d.llamado.con] ||= []).push(x); return s; }, {}));
  const cuenta = m === 'entrada' ? [[c.adentro, c.adentro === 1 ? 'ya está adentro' : 'ya están adentro'], [c.espera, c.espera === 1 ? 'viene en camino' : 'vienen en camino']] : m === 'clases' ? [[c.adentro, 'en sus salones'], [c.falta, c.falta === 1 ? 'no vino' : 'no vinieron']] : [[c.adentro, c.adentro === 1 ? 'sigue adentro' : 'siguen adentro'], [c.salio, c.salio === 1 ? 'ya va a su casa' : 'ya van a su casa']];

  const desde = () => p.origen || { x: window.innerWidth / 2, y: window.innerHeight + 20, largo: 120, giro: -60 };
  const alPiso = () => ({ x: window.innerWidth / 2, y: window.innerHeight + 90, largo: 60, giro: -60 });
  const capa = p && {
    cancelada: () => <Cancelada e={e} a={p.a} ad={p.ad} quien={p.quien} alCerrar={cerrar} alPasar={() => abrir(delAlumno(e, p.a, min))} />,
    falsa: () => <Falsa imita={p.imita} alCerrar={cerrar} />,
    vencido: () => <Vencido ad={p.ad} alCerrar={cerrar} />,
    equipo: () => <Personal p={p.p} min={min} />,
    acompanado: () => <Acompanado a={p.a} alCerrar={cerrar} alBuscar={() => setVentana({ tipo: 'sin', id: p.a.id })} />,
    recoge: () => <Recoge e={e} min={min} quien={p.quien} alCerrar={cerrar} alEntrar={(l) => abrir({ tipo: 'entra', lista: l })} alSalir={(l) => abrir({ tipo: 'sale', lista: l })} />,
    noesta: () => <NoEsta e={e} min={min} quien={p.quien} nombre={p.nombre} parentesco={p.parentesco} alumnos={p.alumnos} alCerrar={cerrar} alAutorizado={(q) => abrir({ tipo: 'recoge', quien: q })} />,
  }[p.tipo];

  return (
    <div className={`am-pt ${m}`}>
      <header className="am-pt-cab">
        <Logo size={30} />
        <div>
          <Opciones nombre="Momento del día" valor={m} alCambiar={irA} opciones={MOMENTOS.map((x) => ({ id: x.id, nombre: x.nombre }))} />
          <button type="button" className="am-enlace" onClick={() => { ponerSilencio(!mudo); setMudo(!mudo); if (mudo) sonar('entra', [4]); }}>{mudo ? 'Con sonido' : 'Sin sonido'}</button>
          {PUEDE_GRANDE && <button type="button" className="am-enlace" onClick={alternarGrande}>{grande ? 'Salir de pantalla completa' : 'Pantalla completa'}</button>}
        </div>
      </header>

      <div className="am-pt-arbol"><Arbol ref={arbol} grupos={grupos} oculta={vuela} mueve={mueve} nombres={nombres} alSenalar={setMira} /></div>

      <div className="am-pt-lado">
        <p className="am-pt-fecha">{mayus(fechaLarga(HOY))}</p>
        <time className={`am-pt-hora ${hora(min).length > 4 ? 'larga' : ''}`}>{hora(min)}</time>
        <h1>{TEXTO[m].t}</h1>
        <p className="am-pt-dice">{TEXTO[m].p}</p>
        {esperan.length ? (
          <ul className="am-pt-cola" aria-label="Por entregar">
            {esperan.map(([con, l]) => { const listos = l.every((x) => x.d.va); return (
              <li key={con}><button type="button" className={listos ? 'listo' : ''} onClick={() => abrir({ tipo: 'recoge', quien: con })}>
                <span className="am-pt-cola-caras">{l.map((x) => <i key={x.a.id} style={{ background: GRADOS.find((g) => g.id === x.a.grado).papel }}><Retrato a={x.a} chico alt="" /></i>)}</span>
                <span><b>{nombresDe(l.map((x) => x.a))}</b><small>{listos ? (l.length > 1 ? 'Ya vienen para acá' : 'Ya viene para acá') : 'Avisamos a su salón'}, con {cortoDe(adulto(e, con))}</small></span>
              </button></li>
            ); })}
          </ul>
        ) : <p className="am-pt-cuenta">{cuenta.map(([n, t]) => <span key={t}><b>{n}</b> {t}</span>)}</p>}
        <p className="am-pt-mano"><button type="button" className="am-enlace" onClick={() => setVentana({ tipo: 'sin' })}>No traigo mi credencial</button><button type="button" className="am-enlace" onClick={() => setVentana({ tipo: 'visita' })}>Vengo de visita</button></p>
      </div>

      <div className="am-pt-mesa" ref={mesa}>
        <p>Toma una y pásala por el lector</p>
        <ul>
          {pasesDe(e, min).map((x) => (
            <li key={x.id}><button type="button" className={`am-pt-pase ${lee === x.id ? 'lee' : ''}`} disabled={!!lee} onClick={(ev) => toma(x, ev.currentTarget)}>
              <span className="am-pt-tarjeta">{x.tipo === 'otra' ? <span className="am-pt-otra"><i /><b /><b /></span> : x.tipo === 'sin' ? <span className="am-pt-sin"><Retrato a={x.de} alt="" /></span> : <Credencial e={e} tipo={x.tipo} de={x.de} />}</span>
              <span className="am-pt-quien"><b>{x.nombre}</b>{x.nota && <small>{x.nota}</small>}</span>
            </button></li>
          ))}
        </ul>
      </div>

      {p && antes && !cierra && <div className="am-pt-antes" style={{ background: antes }} key={`a${p.n}`} />}
      {p && SALUDOS.includes(p.tipo) && p.lista.map((a, i) => (
        <Capa key={`${p.n}${a.id}`} i={i} n={p.lista.length} cierra={cierra} alFin={termina} className="saludo" role="status" onClick={cerrar} style={{ background: GRADOS.find((g) => g.id === a.grado).papel, '--ancho': `${100 / p.lista.length}%`, '--izq': `${(100 / p.lista.length) * i}%` }}
          desde={p.tipo === 'sale' || p.tipo === 'solo' ? () => arbol.current?.donde(a.id) : desde} hacia={p.tipo === 'entra' || (p.tipo === 'repetida' && p.d.salio === null) ? () => arbol.current?.donde(a.id) : undefined}>
          <Saludo a={a} modo={p.tipo === 'entra' && p.tarde ? 'tarde' : p.tipo} min={min} d={p.d} />
        </Capa>
      ))}
      {capa && <Capa key={p.n} cierra={cierra} alFin={termina} desde={desde} hacia={alPiso} role="region" aria-live="polite" aria-label="Lectura" style={{ background: p.tipo === 'equipo' ? 'var(--am-azul)' : BLANCO }} onClick={p.tipo === 'equipo' ? cerrar : undefined}>{capa()}</Capa>}

      {ventana?.tipo === 'sin' && <SinCredencial e={e} min={min} empieza={ventana.id} alCerrar={() => setVentana(null)} alAlumno={(a) => abrir(delAlumno(e, a, min))} alAdulto={(q) => abrir({ tipo: 'recoge', quien: q })} alOtro={(x) => abrir({ tipo: 'noesta', ...x })} />}
      {ventana?.tipo === 'visita' && <Visita min={min} alCerrar={() => setVentana(null)} />}
    </div>
  );
}
