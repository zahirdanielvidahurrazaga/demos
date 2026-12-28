import { useEffect, useRef, useState } from 'react';
import { CameraOff, HeartPulse, Mail } from 'lucide-react';
import { HOY, GRADOS, HOY_K, MOMENTOS, adulto, ahoraMin, cerrarAutos, completo, conteo, cumpleHoy, deClave, delGrupo, dia, edadHoy, fechaLarga, grado, hora, irA, leerRecado, mayus, momentoDe, obtener, plural, ponerAsistencia, proximos, recadosDe, titular, useEscuela, useReloj, vieneAlguien, yaVa } from '../datos';
import { Amigo, Figura, Logo, Retrato } from '../marca';
import { Opciones, Ventana } from '../comun';
import { decir, whats } from '../util';
import { cortoDe, vaEn } from '../puerta/lectura';
import { sonar } from '../puerta/sonido';
import Avisos from '../direccion/Avisos';
import Evaluar from './Evaluar';
import SuDia from './SuDia';
import './maestra.css';

// ─────────────────────────────────────────────────────────────────────────────
// EL SALÓN — lo que ve la maestra. Pasar lista es la foto del grupo: cada quien
// se asoma detrás de su ladrillo cuando su credencial pasa por la puerta, y el
// ladrillo se pinta igual que en el castillo. Solo se corrige. Si su casa mandó
// un recado, sale en su globo. A la salida, quien vienen a buscar brinca.
// ─────────────────────────────────────────────────────────────────────────────

const VISTAS = [{ id: 'grupo', nombre: 'Mi grupo' }, { id: 'dia', nombre: 'Su día' }, { id: 'evaluar', nombre: 'Evaluación' }, { id: 'avisos', nombre: 'Avisos' }];
const empieza = () => { const g = new URLSearchParams(window.location.search).get('g'); return GRADOS.some((x) => x.id === g) ? g : 'k2'; };

function pieDe(e, d, va) {
  if (va === 'falta') return d.motivo || 'No vino';
  if (va === 'espera') return d.aviso ? d.motivo : 'Todavía no llega';
  if (va === 'salio') return `Salió ${hora(d.salio)}`;
  if (va === 'viene') return 'Va a la puerta';
  if (va === 'llamado') return d.llamado.con ? `Vino ${cortoDe(adulto(e, d.llamado.con))}` : 'Ya vinieron';
  return d.tarde ? `Retardo, ${hora(d.entro)}` : hora(d.entro);
}

function Hijo({ e, a, min, alCerrar }) {
  const g = grado(a.grado); const d = dia(e, a, min); const tutor = adulto(e, a.tutor); const mios = e.recados.filter((r) => r.a === a.id); const enterado = titular(a.grado).corto.startsWith('Profe') ? 'Enterado' : 'Enterada';
  const pon = (v, t) => { ponerAsistencia(a.id, v); decir(`${a.nombre}: ${t}.`); alCerrar(); };
  const ahora = d.espera ? '' : d.falta ? 'falta' : d.tarde ? 'tarde' : 'bien';   // si todavía no llega no hay nada marcado
  return (
    <Ventana titulo={completo(a)} alCerrar={alCerrar} ancho={620} className="cc-sa-hijo" cabeza={<div className="cc-sa-hijo-cab" style={{ background: g.suave, color: g.tinta }}><Figura a={a} /><h2>{a.nombre}<small>{a.apellidos}</small></h2></div>}>
      {mios.map((r) => <div key={r.id} className={`cc-sa-recado ${r.leido ? 'ya' : ''}`}><p><small>{cortoDe(tutor)}, {hora(r.t)}</small>{r.texto}</p>{r.leido ? <span>Ya sabe que lo leíste</span> : <button type="button" data-foco className="cc-boton verde chico" onClick={() => { leerRecado(r.id); decir(`${cortoDe(tutor)} ya sabe que lo leíste.`); }}>{enterado}</button>}</div>)}
      <fieldset className="cc-sa-marca"><legend>Asistencia de hoy</legend>
        {[['bien', 'Llegó a tiempo'], ['tarde', 'Retardo'], ['falta', 'No vino']].map(([id, t]) => <button key={id} type="button" aria-pressed={ahora === id} onClick={() => pon(id === 'bien' ? 'si' : id, t.toLowerCase())}>{t}</button>)}
      </fieldset>
      <dl className="cc-sa-datos">
        {a.salud && <div className="ojo"><dt>Salud</dt><dd><HeartPulse size={18} />{a.salud}</dd></div>}
        {a.fotos === false && <div className="ojo"><dt>Fotos</dt><dd><CameraOff size={18} />Su familia no quiere que salga</dd></div>}
        <div><dt>Edad</dt><dd>{edadHoy(a.nacimiento)} años</dd></div>
        <div><dt>Quién recoge hoy</dt><dd>{[...a.recogen.map((i) => adulto(e, i)), ...e.pases.filter((p) => !p.usado && p.alumnos.includes(a.id)).map((p) => adulto(e, p.id))].map((x) => `${cortoDe(x)} (${x.parentesco.toLowerCase()})`).join(', ')}</dd></div>
        <div><dt>Familia</dt><dd>{tutor.nombre}, {tutor.tel}</dd></div>
      </dl>
      <div className="cc-avi-botones"><a className="cc-boton" href={whats(tutor.tel, `Hola, soy ${titular(a.grado).corto} de la escuela Cri Cri. Le escribo por ${a.nombre}.`)} target="_blank" rel="noreferrer">Escribirle a {cortoDe(tutor)}</a></div>
    </Ventana>
  );
}

function Foto({ e, g, min, alAbrir }) {
  const l = delGrupo(e, g.id).map((a) => { const d = dia(e, a, min); return { a, d, va: vaEn(d) }; });
  return (
    <ul className="cc-sa-foto" style={{ '--n': Math.max(5, l.length) }}>
      {l.map(({ a, d, va }, i) => (
        <li key={a.id} className={`${va} ${d.tarde ? 'tarde' : ''} ${a.foto ? '' : 'sin'}`} style={{ '--d': `${(i % 6) * 40}ms` }}>
          <button type="button" onClick={() => alAbrir(a.id)} aria-label={`${completo(a)}: ${pieDe(e, d, va)}`}>
            <span className="cc-sa-cara"><Retrato a={a} alt="" /></span>
            {va === 'llamado' ? <span className="cc-sa-globo va">Vienen por mí</span> : e.recados.some((r) => r.a === a.id && !r.leido) ? <span className="cc-sa-globo"><Mail size={16} strokeWidth={2.6} /> Recado</span> : cumpleHoy(a) && va === 'dentro' ? <span className="cc-sa-globo">Hoy cumplo {edadHoy(a.nacimiento)}</span> : null}
            <span className="cc-sa-nombre"><b>{a.nombre}</b><small>{pieDe(e, d, va)}</small></span>
          </button>
        </li>
      ))}
      {Array.from({ length: (3 - (l.length % 3)) % 3 }, (_, i) => <li key={`h${i}`} className="hueco" aria-hidden="true" />)}
    </ul>
  );
}

export default function Maestra() {
  const e = useEscuela(); const min = useReloj(1000); const m = momentoDe(min);
  const [gid, setGid] = useState(empieza); const [ve, setVe] = useState('grupo'); const [abre, setAbre] = useState(null); const ultimo = useRef(0);
  const g = grado(gid); const miss = titular(gid); const lista = delGrupo(e, gid); const suyos = miss.grados;   // en primaria cada maestra lleva dos grados: le avisan de los dos
  const c = conteo(e, lista, min);
  const cola = suyos.flatMap((x) => delGrupo(e, x)).map((a) => ({ a, d: dia(e, a, min) })).filter((x) => x.d.llamado && !x.d.va && x.d.salio === null).sort((x, y) => x.d.llamado.t - y.d.llamado.t);
  const enPuerta = cola.length;

  // la Puerta sabe que hay maestra atendiendo y espera a que toque «Ya va»
  useEffect(() => {
    const late = () => { try { localStorage.setItem('demo_cricri_salon', String(Date.now())); } catch { /* nada */ } };
    late(); const t = setInterval(late, 3000); return () => { clearInterval(t); try { localStorage.removeItem('demo_cricri_salon'); } catch { /* nada */ } };
  }, []);
  useEffect(() => {
    const mios = titular(gid).grados; ultimo.current = Date.now() - 5500;
    const t = setInterval(() => {
      cerrarAutos(); const x = obtener(); const ya = ahoraMin(x);
      const hay = mios.flatMap((y) => delGrupo(x, y)).some((a) => { const d = dia(x, a, ya); return d.llamado && !d.va; });
      if (momentoDe(ya) === 'salida' && !hay && Date.now() - ultimo.current > 9000) { ultimo.current = Date.now(); vieneAlguien(gid); }
    }, 1000);
    return () => clearInterval(t);
  }, [gid]);
  useEffect(() => { if (enPuerta) sonar('llama'); }, [enPuerta]);

  const cuenta = m === 'entrada' ? `${c.vino} de ${c.total} ya llegaron` : m === 'clases' ? `${c.adentro} en el salón${c.falta ? `, ${plural(c.falta, 'faltó', 'faltaron')}` : ''}` : `${plural(c.adentro, 'sigue aquí', 'siguen aquí')}, ${plural(c.salio, 'ya se fue', 'ya se fueron')}`;
  const salud = lista.filter((a) => a.salud); const avisaron = lista.map((a) => ({ a, d: dia(e, a, min) })).filter((x) => x.d.aviso);
  const mes = HOY_K.slice(5, 7); const recados = recadosDe(e, gid); const sinLeer = recados.filter((r) => !r.leido).length; const sinFotos = lista.filter((a) => a.fotos === false);
  const cumple = lista.filter((a) => a.nacimiento.slice(5, 7) === mes && a.nacimiento.slice(5) >= HOY_K.slice(5)).sort((x, y) => x.nacimiento.slice(8).localeCompare(y.nacimiento.slice(8)));
  return (
    <div className="cc-sa" style={{ '--p': g.suave, '--s': g.tinta, '--k': g.id === 'p6' ? '#FFC629' : g.papel, '--ks': g.id === 'p6' ? '#1B2559' : g.sobre }}>
      <header className={`cc-sa-cab ${ve === 'grupo' ? 'foto' : ''}`}>
        <div className="cc-sa-barra">
          <Logo size={28} />
          <Opciones nombre="Secciones" valor={ve} alCambiar={setVe} opciones={VISTAS.map((x) => (x.id === 'grupo' && sinLeer ? { ...x, n: sinLeer } : x))} />
          <Opciones nombre="Momento del día" className="momento" valor={m} alCambiar={irA} opciones={MOMENTOS.map((x) => ({ id: x.id, nombre: x.nombre }))} />
        </div>
        <div className="cc-sa-titulo" key={gid}>
          <div>{suyos.length > 1 ? <div className="cc-sa-suyos" role="group" aria-label={`Los grupos de ${miss.corto}`}>{suyos.map((x) => { const n = x === gid ? 0 : cola.filter((y) => y.a.grado === x).length; return <button key={x} type="button" aria-pressed={x === gid} onClick={() => setGid(x)}>{grado(x).nombre}{n > 0 && <b>{n}</b>}</button>; })}</div> : <p>{g.nombre}, {miss.corto}</p>}<h1>{g.plural}</h1><p className="cc-sa-cuenta">{suyos.length > 1 ? `${miss.corto}. ` : ''}{hora(min)}. {ve === 'grupo' ? cuenta : ve === 'dia' ? 'Lo ve cada familia en su teléfono' : ve === 'evaluar' ? 'Periodo de marzo' : 'Solo para las familias de tu grupo'}</p></div>
          <Amigo de={g.animal} className={`cc-sa-animal ${g.animal}`} />
        </div>
      </header>

      {cola.length > 0 && (
        <ul className="cc-sa-cola" aria-live="polite">
          {cola.map(({ a, d }) => { const q = adulto(e, d.llamado.con); return (
            <li key={a.id}><p><b>Vienen por {a.nombre}</b><span>{q ? `${cortoDe(q)}, ${q.parentesco.toLowerCase()}, ya llegó` : 'Ya lo vieron llegar en la puerta'}</span></p><button type="button" className="cc-boton verde" onClick={() => { yaVa(a.id); sonar('sale', [GRADOS.indexOf(g)]); }}>Ya va</button></li>
          ); })}
        </ul>
      )}

      {ve === 'grupo' && <>
        <Foto e={e} g={g} min={min} alAbrir={setAbre} />
        <div className="cc-sa-abajo">
          {recados.length > 0 && <section><h2>Recados de su casa</h2><ul className="cc-sa-recados">{recados.slice(0, 4).map((r) => { const a = lista.find((x) => x.id === r.a); return a && <li key={r.id}><button type="button" className={r.leido ? 'ya' : ''} onClick={() => setAbre(a.id)}><b>{a.nombre}</b> {r.texto}</button></li>; })}</ul></section>}
          <section><h2>Cuídalos así</h2>{salud.length + sinFotos.length ? <ul>{salud.map((a) => <li key={a.id}><HeartPulse size={17} /><b>{a.nombre}</b> {a.salud}</li>)}{sinFotos.map((a) => <li key={`f${a.id}`}><CameraOff size={17} /><b>{a.nombre}</b> No sale en fotos</li>)}</ul> : <p>Nadie en el grupo necesita un cuidado especial.</p>}</section>
          <section><h2>No vienen hoy</h2>{avisaron.length ? <ul>{avisaron.map(({ a, d }) => <li key={a.id}><b>{a.nombre}</b> {d.motivo}</li>)}</ul> : <p>Ninguna familia ha avisado falta.</p>}</section>
          <section><h2>Se acerca</h2><ul>{cumple.slice(0, 2).map((a) => <li key={a.id}><b>{cumpleHoy(a) ? 'Hoy' : `${Number(a.nacimiento.slice(8))} de ${HOY.toLocaleDateString('es-MX', { month: 'long' })}`}</b> cumple {a.nombre}</li>)}{proximos(3).filter((x) => x.f > HOY_K).slice(0, 2).map((x) => <li key={x.f}><b>{mayus(fechaLarga(deClave(x.f))).split(', ')[1]}</b> {x.t}</li>)}</ul></section>
        </div>
      </>}
      {ve === 'dia' && <div className="cc-sa-hoja"><SuDia key={gid} e={e} g={g} min={min} /></div>}
      {ve === 'evaluar' && <div className="cc-sa-hoja"><Evaluar key={gid} e={e} g={g} de={miss.corto} /></div>}
      {ve === 'avisos' && <div className="cc-sa-hoja"><Avisos key={gid} e={e} grupo={gid} de={miss.corto} /></div>}

      <footer className="cc-sa-pie">
        <p>Cada maestra ve solo a los suyos. En la demo puedes asomarte a los {GRADOS.length} grados.</p>
        <div role="group" aria-label="Cambiar de grupo">{GRADOS.map((x) => <button key={x.id} type="button" aria-pressed={x.id === gid} aria-label={`${x.nombre}, ${x.plural}`} title={`${x.nombre}, ${x.plural}`} style={{ background: x.claro }} onClick={() => { setGid(x.id); window.scrollTo({ top: 0, behavior: 'smooth' }); }}><Amigo de={x.animal} cara /></button>)}</div>
      </footer>
      {abre && <Hijo e={e} a={lista.find((a) => a.id === abre)} min={min} alCerrar={() => setAbre(null)} />}
    </div>
  );
}
