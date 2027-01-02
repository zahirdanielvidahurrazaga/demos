import { useState } from 'react';
import { Check, ChevronDown, Dumbbell, Play, Share2 } from 'lucide-react';
import { toque } from '../../../arda/app/nativo';
import { DIAS, SUCURSALES, hora } from '../../sucursales';
import { enMin } from '../../sitio/piezas';
import { useCierres } from '../../sitio/cierres';
import { EJERCICIOS } from '../datos';
import { EN_CLASE, HABITOS, PREGUNTAS, VERSION } from '../cuentasApp';
import { diSintio, mandaCheckin, marcaSerie, ponHabito, ponVersion, vioCambio, voyA } from '../almacen';
import { corto, kgTxt, mideTxt, sesion } from '../cuentas';
import { Foto } from '../Video';
import { Tramos } from '../Nativo';
import Cuenta from '../Cuenta';
import { ComidaHoy } from './Nutricion';
import Heroe from './Heroe';
import { Gente, LineaComunidad } from './Comunidad';
import { SaludHoy } from './Salud';
import { alCalendario, dice, hoyK, masDias } from '../dia';
import { estaSemana } from './asistencia';
import { daClase, horario, primero, queToca, sigueClase } from '../equipo';

// HOY. En Elite manda la rutina que armó su coach; en Santuario y en Cancún, la clase que sigue. Los tres comparten la semana, la racha y cuánta gente hay.
// Una sola cosa por pantalla: lo que toca, en grande; abajo la semana en una línea, sus dos números y la lista, donde solo se abre el ejercicio en el que va.
const PORTADA = { Jalón: 'dominada', 'Jalón y empuje': 'muscle', Empuje: 'fondo', Pierna: 'pistol', 'Pierna 1': 'pistol', 'Pierna 2': 'zancada', Acondicionamiento: 'escapular' };
const SENTIR = ['Ligero', 'Bien', 'Pesado'];

/** Los siete días en una línea: los que ya vino, los que le tocan y el de hoy. */
function Racha({ yo, hechos, tocan, dia }) {
  return <section className="ch-racha"><ol>{DIAS.map((d, i) => <li key={d} aria-label={`${d}${hechos.includes(i) ? ', entrenaste' : tocan.includes(i) ? ', te toca' : ', descanso'}`} className={`${hechos.includes(i) ? 'ya' : tocan.includes(i) ? 'toca' : ''} ${i === dia ? 'hoy' : ''}`}><span>{d[0]}</span><i>{hechos.includes(i) ? <Check size={15} strokeWidth={2.4} /> : Number(masDias(hoyK(), i - dia).slice(8))}</i></li>)}</ol>{yo.racha > 0 && <p><b><Cuenta v={yo.racha} /></b> semanas seguidas</p>}</section>;
}
/** Qué día es, en grande. */
const Fecha = () => { const [d, ...r] = dice(hoyK()).split(' '); return <header className="ch-dia"><span>{d}</span><h2>{r.join(' ')}</h2></header>; };
/** Un renglón de la rutina: su video, su nombre y, a la derecha, cómo va. Al tocar la derecha se abre lo demás. */
function Renglon({ id, nombre, meta, va, abre, ya, alVer, alAbrir, children }) {
  return (
    <article className={`ch-ej ${abre ? 'abre' : ''} ${ya ? 'ya' : ''}`}><button type="button" className="ch-ej-ve" disabled={!id} aria-label={id ? `${nombre}, ver el video` : nombre} onClick={() => { toque(); alVer(); }}>{id && <i className="ch-cine"><Foto id={id} /></i>}<span><b>{nombre}</b><small>{meta}</small></span></button>
      <button type="button" className="ch-ej-va" aria-expanded={abre} aria-label={`${nombre}: ${abre ? 'cerrar' : 'abrir'}`} onClick={() => { toque(); alAbrir(); }}>{va}</button><div className="ch-ej-in" inert={!abre}><div>{children}</div></div></article>
  );
}
/** Lo demás de la app, en una fila que se desliza. El texto va abajo de cada foto. */
function Cinta({ cosas }) { return <section className="ch-mas"><h2>Más en tu app</h2><div className="ch-cinta">{cosas.map(([f, t, d, fn]) => <button key={t} type="button" onClick={() => { toque(); fn(); }}><i data-pieza><img src={f} alt="" loading="lazy" draggable="false" /></i><b>{t}</b><span>{d}</span></button>)}</div></section>; }

const seg = (min) => (min < 60 ? `${min} minutos` : `${Math.floor(min / 60)} h ${min % 60 ? `${min % 60} min` : ''}`.trim());
export function HoyClase({ yo, s, t, aviso, alHistoria, alEntrena, alClases, alEj, alVideos, alSalud, alTienda }) {
  const { suc, id } = yo; const cierra = useCierres(suc); const x = sigueClase(suc, t, cierra); const h = hoyK(); const [abre, setAbre] = useState(null); if (!x) return <Gente s={s} t={t} suc={suc} />;
  const k = masDias(h, x.faltan); const [a] = x.clase; const coach = daClase(s, suc, x.dia, a); const toca = queToca(suc, x.dia, x.clase); const voy = (s.voy[id] || []).includes(`${k}|${a}`); const van = enMin(a) - t.min; const lista = EN_CLASE[toca] || EN_CLASE.Calistenia; const mio = s.grupo[id]?.[k] || { v: {}, n: {} }; const hizo = s.esfuerzo[id]?.find((q) => q.k === h); const cerrado = cierra(0); const hechos = estaSemana(yo, s, t.dia);
  return (
    <>
      <Heroe foto={suc === 'santuario' ? undefined : suc} clip={suc === 'santuario' ? PORTADA[toca] || 'dominadaSola' : undefined} linea={x.faltan ? (x.faltan === 1 ? 'Mañana' : DIAS[x.dia]) : van <= 0 ? 'Está empezando' : van < 180 ? `Empieza en ${seg(van)}` : 'Tu siguiente clase'} titulo={toca} texto={`${hora(a)}${coach ? `, con ${primero(coach.nombre)}` : ''}`}>
        <div className="ch-acciones"><button type="button" className={`ch-voy ${voy ? 'si' : ''}`} aria-pressed={voy} onClick={() => { toque(); voyA(id, k, a); }}>{voy ? <><Check size={19} strokeWidth={2.4} />Te esperamos</> : 'Voy a esta clase'}</button>{voy ? <button type="button" className="ch-otras" onClick={() => { toque(); alCalendario({ titulo: `${toca} en ${SUCURSALES[suc].nombre}`, k, min: enMin(a), lugar: SUCURSALES[suc].nombre }); }}>Al calendario</button> : <button type="button" className="ch-otras" onClick={alClases}>Otras horas</button>}</div></Heroe>
      {cerrado && <p className="ch-cerrado"><b>Hoy está cerrado.</b> {cerrado.titulo}</p>}
      {aviso}<Fecha /><Racha yo={yo} dia={t.dia} hechos={hechos} tocan={[0, 1, 2, 3, 4]} />
      {hizo && <section className="ch-sin"><p className="ch-hizo"><Check size={19} strokeWidth={2.4} />Hoy entrenaste {hizo.min} {hizo.min === 1 ? 'minuto' : 'minutos'}. Quedó en tus avances.</p><button type="button" className="sc-boton claro" onClick={() => alHistoria(hizo)}><Share2 size={18} />Compartir en mi historia</button></section>}
      <section className="ch-rutina"><header><h2>Lo que se hace en la clase</h2><p>Elige tu versión de cada ejercicio. Tu coach también la ve.</p></header>
        {lista.map((q, i) => { const v = mio.v[i] ?? 1; return <Renglon key={q.nombre} id={q.como} nombre={q.nombre} meta={`${q.series} × ${q.meta}`} abre={abre === i} alVer={() => alEj({ id: q.como, nombre: q.nombre, linea: `${q.series} series de ${q.meta}. Tu versión: ${q.versiones[v].toLowerCase()}.` })} alAbrir={() => setAbre(abre === i ? null : i)} va={<><span>{VERSION[v]}</span><ChevronDown size={17} strokeWidth={1.8} /></>}><p key={v}>{q.versiones[v]}</p><Tramos nombre={`Versión de ${q.nombre}`} ops={VERSION.map((n, j) => [j, n])} va={v} alCambiar={(j) => ponVersion(id, k, i, j)} /></Renglon>; })}
        <button type="button" className="sc-boton claro" onClick={() => alEntrena({ k, toca, lista })}><Play size={16} fill="currentColor" />Empezar a entrenar</button></section>
      <div className="ch-par una"><SaludHoy yo={yo} s={s} alAbrir={alSalud} /></div>
      <Cinta cosas={[['/santuario/ejercicios/frontAhora.webp', 'Videos de ejercicios', 'Cómo se hace cada uno', alVideos], ['/santuario/tienda/anillas.webp', 'Tienda', 'Equipo, ropa y programas', () => alTienda('lista')]]} />
    </>
  );
}

function Habitos({ yo, s }) {
  const l = s.habitos[yo.id] || {}; const h = l[hoyK()] || {}; let racha = 0; for (let d = 1; d < 30; d += 1) { const x = l[masDias(hoyK(), -d)]; if (x && Object.values(x).filter(Boolean).length >= 2) racha += 1; else break; } const n = HABITOS.filter(([k]) => h[k]).length;
  return <section className="sc-tarjeta"><header className="ch-fila"><h2>Fuera del gimnasio</h2><em>{n === 3 ? 'Día completo' : racha > 1 ? `${racha} días seguidos` : `${n} de 3 hoy`}</em></header><ul className="ch-habitos">{HABITOS.map(([k, t]) => <li key={k}><button type="button" role="checkbox" aria-checked={!!h[k]} onClick={() => { toque(); ponHabito(yo.id, k); }}><i><Check size={15} strokeWidth={2.6} /></i>{t}</button></li>)}</ul></section>;
}
function Checkin({ yo, s, coach }) {
  const ya = s.checkin[yo.id]; const hoy = ya && ya.k >= masDias(hoyK(), -3); const [v, setV] = useState({ nota: '' }); const [abre, setAbre] = useState(false); const listo = PREGUNTAS.every(([k]) => v[k] !== undefined);
  if (hoy) return <section className="sc-tarjeta"><h2>Tu check-in de la semana</h2><p>{ya.leido ? `${coach} ya lo leyó.` : `${coach} ya lo tiene. Con esto ajusta tu siguiente semana.`}</p></section>;
  return (
    <section className="sc-tarjeta ch-checkin"><h2>Check-in de la semana</h2><p>Tres preguntas para que {coach} ajuste tu programa.</p>
      {abre ? <>{PREGUNTAS.map(([k, q, ops]) => <fieldset key={k}><legend>{q}</legend><div>{ops.map((o, i) => <button key={o} type="button" aria-pressed={v[k] === i} onClick={() => { toque(); setV({ ...v, [k]: i }); }}>{o}</button>)}</div></fieldset>)}<textarea rows={2} value={v.nota} placeholder="¿Algo más que deba saber?" aria-label="Nota para tu coach" onChange={(e) => setV({ ...v, nota: e.target.value })} /><button type="button" className="sc-boton" disabled={!listo} onClick={() => { toque(); mandaCheckin(yo.id, v); }}>Mandar a {coach}</button></> : <button type="button" className="sc-boton claro" onClick={() => setAbre(true)}>Contestar</button>}</section>
  );
}
/** Lo que enseña la hoja de un ejercicio de la rutina: su video, cuánto y el descanso. */
const deRutina = (q) => ({ id: q.ej, nombre: EJERCICIOS[q.ej].nombre, linea: `${q.series} series de ${mideTxt(q)}${EJERCICIOS[q.ej].peso ? `, ${kgTxt(q).toLowerCase()}` : ''}. Descansa ${q.descanso >= 120 ? `${q.descanso / 60} minutos` : `${q.descanso} segundos`} entre series.`, nota: q.nota });
/** Los ejercicios que puso el coach. Se abre solo el que sigue; los demás, tocando a la derecha. */
function Rutina({ yo, x, dia, alEj, alPausa }) {
  const [mano, setMano] = useState(null); const sigue = x.ejs.findIndex((q, i) => Math.min(x.h[i]?.n || 0, q.series) < q.series); const abre = mano ?? sigue;
  return (
    <section className="ch-rutina"><header><h2>Tu sesión</h2><em>{x.van} de {x.total} series</em></header>{x.ejs.map((q, i) => { const E = EJERCICIOS[q.ej]; const n = Math.min(x.h[i]?.n || 0, q.series); const ya = n >= q.series; const sintio = x.h[i]?.sintio; return (
      <Renglon key={`${q.ej}${i}`} id={q.ej} nombre={E.nombre} meta={`${mideTxt(q)}${E.peso ? `, ${kgTxt(q).toLowerCase()}` : ''}`} ya={ya} abre={abre === i || (ya && !sintio)} alAbrir={() => setMano(abre === i ? -1 : i)} va={ya ? <Check size={19} strokeWidth={2.2} /> : <span>{n}<small>/{q.series}</small></span>}
        alVer={() => alEj(deRutina(q))}>
        <div className="ch-series">{Array.from({ length: q.series }, (_, k) => <button key={k} type="button" aria-pressed={k < n} aria-label={`${E.nombre}, serie ${k + 1}`} onClick={() => { toque(); marcaSerie(yo.id, dia, i, k + 1); setMano(null); alPausa(k + 1 > n && x.van + 1 < x.total ? Date.now() + q.descanso * 1000 : null); }}>{k < n ? <Check size={18} strokeWidth={2.4} /> : k + 1}</button>)}</div>
        {ya && <><p>¿Cómo se sintió?</p><Tramos nombre="Cómo se sintió" ops={SENTIR.map((v) => [v, v])} va={sintio} alCambiar={(v) => diSintio(yo.id, dia, i, v)} /></>}
      </Renglon>); })}</section>
  );
}
/** Quien se acaba de inscribir todavía no tiene programa, hábitos ni plan de comida: se le dice qué sigue, paso por paso. */
function Primeros({ coach, carta }) {
  const l = [['Inscripción y pago', 'Listo', true], ['Carta responsiva', carta ? (carta === 'revision' ? 'El gimnasio la está revisando y te avisa aquí' : 'Falta tu firma') : 'Validada. Tu pase ya abre la entrada', !carta], [`Evaluación con ${coach}`, 'Te escribe aquí mismo para acordar el día', false], ['Tu programa', 'Cada día ves aquí tu sesión, con video de cada ejercicio', false]]; const va = l.findIndex((x) => !x[2]);
  return <section className="sc-tarjeta ch-pasos"><h2>Lo que sigue</h2><ol>{l.map(([t, d, ya], i) => <li key={t} className={ya ? 'ya' : i === va ? 'va' : ''}><i>{ya ? <Check size={15} strokeWidth={2.8} /> : i + 1}</i><div><b>{t}</b><span>{d}</span></div></li>)}</ol></section>;
}
export function HoyCoach({ carta, yo, s, t, MI, aviso, alHistoria, alSemana, alEj, alPausa, alEntrena, alContraste, alVideos, alComida, alSalud, alTienda, alComunidad, fechas }) {
  const { dia } = t; const x = sesion(s, yo.id, dia); const sem = s.semanas[yo.id] || {}; const hizo = s.esfuerzo[yo.id]?.find((q) => q.k === hoyK()); const vacia = !Object.keys(sem).length; const nuevo = s.cambio?.id === yo.id && !s.cambio.visto ? s.cambio : null; // se queda hasta que lo toca
  const hechos = estaSemana(yo, s, dia); const tocan = Object.keys(sem).map(Number); const sig = [1, 2, 3, 4, 5, 6].map((d) => (dia + d) % 7).find((d) => sem[d]);
  return (
    <>
      {x ? <Heroe foto="elite" linea={x.acabo ? 'Sesión completa' : x.van ? `Llevas ${x.van} de ${x.total} series` : 'Hoy te toca'} titulo={x.titulo} texto={x.acabo ? `${MI.nombre} ya la puede ver.` : `Con ${MI.nombre}, ${x.ejs.length} ejercicios`}>{x.van > 0 && <i className="sa-llena"><i style={{ transform: `scaleX(${x.van / x.total})` }} /></i>}{!x.acabo && <div className="ch-acciones"><button type="button" className="ch-voy" onClick={alEntrena}><Play size={16} fill="currentColor" />{x.van ? 'Seguir entrenando' : 'Empezar a entrenar'}</button></div>}{x.acabo && !hizo && <div className="ch-acciones"><button type="button" className="ch-voy" onClick={alEntrena}>Terminar y ver mi historia</button></div>}</Heroe>
        : <Heroe foto="descanso" linea="Hoy" titulo={vacia ? 'Tu programa está en preparación' : 'Día de descanso'} texto={vacia ? `${MI.nombre} lo diseña después de tu evaluación.` : sig === undefined ? 'Tu siguiente semana se está preparando.' : `Sigue ${sem[sig].titulo.toLowerCase()}, el ${DIAS[sig].toLowerCase()}`}><div className="ch-acciones"><button type="button" className="ch-voy" onClick={alContraste}>Sauna y agua fría</button><button type="button" className="ch-otras" onClick={alSemana}>Mi semana</button></div></Heroe>}
      {nuevo && <button type="button" className="sc-aviso" onClick={() => { toque(); vioCambio(); }}><b>{MI.nombre} cambió tu sesión</b><span>{nuevo.todo ? 'Ajustó tu semana completa.' : nuevo.dia === dia && x?.ejs[nuevo.i] ? `${EJERCICIOS[x.ejs[nuevo.i].ej].nombre}: ${corto(x.ejs[nuevo.i])}` : `Revisa tu ${DIAS[nuevo.dia]?.toLowerCase() || 'semana'}.`}</span></button>}
      {vacia ? <>{carta && carta !== 'revision' && aviso}<Primeros coach={MI.nombre} carta={carta} /></> : aviso}<Fecha />{!vacia && <Racha yo={yo} dia={dia} hechos={hechos} tocan={tocan} />}
      {hizo && <section className="ch-sin"><p className="ch-hizo"><Check size={19} strokeWidth={2.4} />Hoy entrenaste {hizo.min} {hizo.min === 1 ? 'minuto' : 'minutos'}. {MI.nombre} ya lo puede ver.</p><button type="button" className="sc-boton claro" onClick={() => alHistoria(hizo)}><Share2 size={18} />Compartir en mi historia</button></section>}
      <LineaComunidad s={s} t={t} suc="elite" fechas={fechas} alAbrir={alComunidad} />
      <div className={`ch-par ${vacia ? 'una' : ''}`}><SaludHoy yo={yo} s={s} alAbrir={alSalud} />{!vacia && <ComidaHoy yo={yo} s={s} alAbrir={alComida} />}</div>
      {x && <Rutina yo={yo} x={x} dia={dia} alEj={alEj} alPausa={alPausa} />}
      <Cinta cosas={[['/santuario/lugares/barril.webp', 'Sauna y agua fría', 'Tres vueltas, con reloj', alContraste], ['/santuario/ejercicios/frontAhora.webp', 'Videos de ejercicios', 'Cómo se hace cada uno', alVideos], ['/santuario/tienda/anillas.webp', 'Tienda', 'Equipo, ropa y programas', () => alTienda('lista')]]} />
      {!vacia && <><Habitos yo={yo} s={s} /><Checkin yo={yo} s={s} coach={MI.nombre} /></>}
    </>
  );
}
export function SemanaCoach({ yo, s, dia, MI, alEj }) {
  const f = s.fases[yo.id]; const [abre, setAbre] = useState(() => (sesion(s, yo.id, dia) ? dia : [1, 2, 3, 4, 5, 6].map((n) => (dia + n) % 7).find((d) => sesion(s, yo.id, d)) ?? null)); // se abre el de hoy; si hoy descansa, el que sigue
  return (
    <>
      <header className="sc-alto"><h1>Tu semana</h1><p>{MI.nombre} la diseña y la ajusta según cómo te vas sintiendo.</p></header>
      {f && <section className="ch-fase"><p>Tu programa</p><h2>{f.nombre}</h2><ol>{Array.from({ length: f.de }, (_, i) => <li key={i} className={i + 1 < f.va ? 'ya' : i + 1 === f.va ? 'va' : ''} />)}</ol><span>Semana {f.va} de {f.de}</span></section>}
      <section className="sc-sem">{DIAS.map((d, i) => { const x = sesion(s, yo.id, i); const va = x && abre === i; const cabeza = <><span>{i === dia ? 'Hoy' : d}</span><b>{x ? x.titulo : 'Descanso'}</b>{x && <em>{x.acabo ? <><Check size={16} strokeWidth={2.6} />Hecha</> : x.van ? `${x.van} de ${x.total}` : `${x.total} series`}</em>}</>; return (
        <article key={d} className={`sc-dia ${i === dia ? 'hoy' : ''} ${x ? '' : 'nada'} ${va ? 'abre' : ''} ${x?.acabo ? 'ya' : ''}`}>
          {x ? <button type="button" className="sd-ve" aria-expanded={va} onClick={() => { toque(); setAbre(va ? null : i); }}>{cabeza}<span className="sd-texto"><span>{x.ejs.map((q) => EJERCICIOS[q.ej].nombre).join(', ')}</span></span></button> : <div className="sd-ve">{cabeza}</div>}
          {x && <div className="sd-in" inert={!va}><div><div className="sd-cinta" data-lado>{x.ejs.map((q, j) => <button key={`${q.ej}${j}`} type="button" aria-label={`${EJERCICIOS[q.ej].nombre}, ver el video`} onClick={() => { toque(); alEj(deRutina(q)); }}><i><Foto id={q.ej} /></i><b>{EJERCICIOS[q.ej].nombre}</b><small>{corto(q)}</small></button>)}</div></div></div>}
        </article>); })}</section>
    </>
  );
}

/** Las clases de la semana: se escoge el día y se avisa a cuál se va. */
export function Clases({ yo, s, t, alHistoria }) {
  const { suc, id } = yo; const cierra = useCierres(suc); const [d, setD] = useState(() => sigueClase(suc, t, cierra)?.faltan ?? 0); const dia = (t.dia + d) % 7; const k = masDias(hoyK(), d); const cerrado = cierra(d); const yaFue = (c) => d === 0 && enMin(c[1]) <= t.min; const todas = cerrado ? [] : horario(suc, dia); const clases = [...todas.filter((c) => !yaFue(c)), ...todas.filter(yaFue)]; const mias = s.voy[id] || [];
  return (
    <>
      <header className="sc-alto"><h1>Clases</h1><p>No necesitas apartar lugar. Si marcas «Voy», tu coach sabe cuántos llegan.</p></header>
      <div className="cc-dias" data-lado role="tablist">{[0, 1, 2, 3, 4, 5, 6].map((n) => { const q = masDias(hoyK(), n); return <button key={n} type="button" role="tab" aria-selected={n === d} onClick={() => { toque(); setD(n); }}><span>{n ? DIAS[(t.dia + n) % 7].slice(0, 3) : 'Hoy'}</span><b>{Number(q.slice(8))}</b>{mias.some((m) => m.startsWith(q)) && <i />}</button>; })}</div>
      <h2 className="cc-fecha">{dice(k)}</h2>
      <section className="cc-lista" key={d}>{clases.map((c, i) => { const [a, b] = c; const coach = daClase(s, suc, dia, a); const paso = yaFue(c); const corre = d === 0 && enMin(a) <= t.min && !paso; const voy = mias.includes(`${k}|${a}`); return (
        <article key={a} className={`${paso ? 'paso' : ''} ${voy ? 'voy' : ''}`} style={{ '--i': i }}><time>{hora(a)}<small>{hora(b)}</small></time><div><b>{queToca(suc, dia, c)}</b><span>{coach ? `Con ${primero(coach.nombre)}` : ''}</span></div>{!paso && <button type="button" className="cc-manda" aria-label={`Compartir la clase de las ${hora(a)}`} onClick={() => alHistoria({ k, a, toca: queToca(suc, dia, c), coach: coach?.nombre, clip: PORTADA[queToca(suc, dia, c)] })}><Share2 size={17} /></button>}{paso ? <em>Ya pasó</em> : corre ? <em>En curso</em> : <button type="button" aria-pressed={voy} aria-label={`Voy a la clase de las ${hora(a)}`} onClick={() => { toque(); voyA(id, k, a); }}>{voy ? <Check size={20} strokeWidth={3} /> : 'Voy'}</button>}</article>
      ); })}{!clases.length && <div className="cc-nada"><Dumbbell size={30} strokeWidth={1.6} /><b>{cerrado ? `Cerrado. ${cerrado.titulo}` : 'Ese día no hay clases'}</b><span>{suc === 'santuario' && dia === 6 && !cerrado ? 'El gimnasio abre de 8:00 a.m. a 12:00 p.m. y puedes venir con tu perro.' : 'Elige otro día arriba.'}</span></div>}</section>
    </>
  );
}
