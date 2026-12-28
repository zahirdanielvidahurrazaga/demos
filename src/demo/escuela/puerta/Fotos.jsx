import { useMemo, useRef, useState } from 'react';
import { Check, Phone, Search, X } from 'lucide-react';
import { AL_FINAL, GRADOS, YA_ES_TARDE, completo, conteo, grado, hora, irA, juntos, obtener, registrarEntrada, deshacer } from '../datos';
import { Retrato } from '../marca';
import { QUIETO, decir } from '../util';
import { quienFue, vaEn } from './lectura';
import { sonar } from './sonido';
import './fotos.css';

// ─────────────────────────────────────────────────────────────────────────────
// CON SU FOTO — la puerta sin credenciales ni app. En una escuela chica quien está
// en la puerta los conoce: toca la foto del niño y luego la de quien vino por él.
// Pensada para un celular en una mano: lo que se toca seguido queda abajo.
//
// El lector sigue prendido: si alguien pasa su credencial, se abre su pantalla.
// Nadie cambia de lugar al irse o al llegar, para no tocar a otro por accidente.
// ─────────────────────────────────────────────────────────────────────────────

const llano = (t) => t.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
const CORTO = (g) => (g.nivel === 'kinder' ? `K${g.n}` : `${g.n}°`);

function Nino({ e, a, d, entrada, alEscoger }) {
  const va = vaEn(d); const hecho = entrada ? d.entro !== null : va === 'salio'; const falta = !entrada && (va === 'espera' || va === 'falta');
  const dice = entrada ? (d.entro !== null ? hora(d.entro) : d.aviso ? 'Avisó que no' : '') : { salio: `Salió ${hora(d.salio ?? 0)}`, viene: 'Ya viene', llamado: 'Avisando', falta: 'No vino', espera: 'No ha llegado' }[va] || '';
  const entra = () => { const antes = obtener(); registrarEntrada(a.id); sonar('entra', [GRADOS.findIndex((g) => g.id === a.grado)]); decir(`${a.nombre} ya entró.`, { texto: 'Deshacer', hacer: () => deshacer([a.id], antes) }); };
  const toca = () => {
    if (entrada) { if (d.entro === null) entra(); else decir(`${a.nombre} está adentro desde las ${hora(d.entro)}.`); } else if (va === 'salio') decir(`${a.nombre} ${quienFue(e, d).replace('Salió', 'salió')}.`);
    else if (falta) decir(`${a.nombre} no ha entrado hoy.`, { texto: 'Sí vino', hacer: entra }); else alEscoger(a.id);
  };
  return (
    <li><button type="button" className={`cc-fo-nino ${hecho ? 'hecho' : ''} ${entrada ? 'entra' : va}`} onClick={toca} aria-label={`${completo(a)}${dice ? `, ${dice.toLowerCase()}` : ''}`}>
      <span><Retrato a={a} chico alt="" />{entrada && hecho && <i><Check size={13} strokeWidth={4} /></i>}</span><b>{a.nombre}</b><small>{dice}</small>
    </button></li>
  );
}

export default function Fotos({ e, min, m, grupos, esperan, alEscoger, alEsperado, alCasa }) {
  const [q, setQ] = useState(''); const [busca, setBusca] = useState(false); const [en, setEn] = useState(''); const caja = useRef(null); const entrada = m === 'entrada';
  const todos = grupos.flat(); const c = conteo(e, todos.map((x) => x.a), min); const t = llano(q.trim());
  const ve = useMemo(() => grupos.map((l) => (t ? l.filter(({ a }) => llano(completo(a)).split(' ').some((p) => p.startsWith(t))) : l)), [grupos, t]);
  const salta = (id) => { setEn(id); caja.current.querySelector(`[data-g="${id}"]`)?.scrollIntoView({ block: 'center', behavior: QUIETO ? 'auto' : 'smooth' }); };
  // a esta hora ya deberían haberse ido: se llama a su casa, por familia
  const tarde = m === 'salida' && min >= YA_ES_TARDE ? Object.values(todos.filter((x) => x.d.entro !== null && x.d.salio === null && !x.d.llamado).reduce((s, x) => { (s[x.a.familia] ||= []).push(x); return s; }, {})) : [];
  const cierra = () => { setBusca(false); setQ(''); };
  return (
    <div className={`cc-fo ${tarde.length ? 'tarde' : ''}`} ref={caja}>
      <header>
        <div><h1>{entrada ? '¿Quién va llegando?' : '¿Por quién vienen?'}</h1>
          <p>Son las {hora(min)}. {entrada ? `Ya entraron ${c.vino} de ${c.total}.` : m === 'salida' ? (c.adentro ? `${c.adentro === 1 ? 'Sigue 1' : `Siguen ${c.adentro}`} adentro.` : 'Ya se fueron todos.') : `Hay ${c.adentro} en sus salones.`} Toca su foto.</p></div>
        <label className="cc-busca"><Search size={18} /><input value={q} onChange={(ev) => setQ(ev.target.value)} placeholder="Buscar por nombre" aria-label="Buscar por nombre" autoComplete="off" />{q && <button type="button" onClick={() => setQ('')} aria-label="Borrar"><X size={17} /></button>}</label>
      </header>

      {tarde.length > 0 && <ul className="cc-fo-tarde">{tarde.map((l) => { const x = l[0].d.casa; const ids = l.map((y) => y.a.id); return (
        <li key={ids[0]}><span className="cc-pt-cola-caras">{l.map(({ a }) => <i key={a.id} style={{ background: grado(a.grado).suave }}><Retrato a={a} chico alt="" /></i>)}</span>
          <p><b>{juntos(l.map(({ a }) => a.nombre))} {l.length > 1 ? 'siguen' : 'sigue'} aquí</b>{!x ? 'Nadie ha venido y ya pasó la hora.' : x.que === 'viene' ? `${x.dio} ya viene. Lo dijo a las ${hora(x.t)}, tomó la llamada ${x.recibio}.` : `${x.dio} no contestó a las ${hora(x.t)}.`}</p>
          <button type="button" className={`cc-boton chico ${x ? 'claro' : ''}`} onClick={() => alCasa(ids)}><Phone size={17} /> {x ? 'Llamar otra vez' : 'Llamar a su casa'}</button></li>
      ); })}</ul>}

      <div className="cc-fo-grupos">
        {GRADOS.map((g, i) => ve[i].length > 0 && (
          <section key={g.id} data-g={g.id} style={{ '--p': g.suave, '--c': g.claro, '--s': g.tinta }}>
            <h2>{g.nombre}</h2>
            <ul>{ve[i].map(({ a, d }) => <Nino key={a.id} e={e} a={a} d={d} entrada={entrada} alEscoger={alEscoger} />)}</ul>
          </section>
        ))}
        {!ve.flat().length && <p className="cc-vacio">No hay nadie con ese nombre.</p>}
      </div>
      {m === 'salida' && min < AL_FINAL.min && !t && <p className="cc-fo-demo">¿Y si nadie viene por alguien? <button type="button" className="cc-enlace" onClick={() => { irA('final'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Adelantar la demo a las {hora(AL_FINAL.min)}</button></p>}

      <div className="cc-fo-barra">
        {esperan.length > 0 && <ul className="cc-fo-camino" aria-label="Los que ya llamaste" aria-live="polite">{esperan.map((x) => { const listos = x.l.every((y) => y.d.va); return (
          <li key={x.clave}><button type="button" className={listos ? 'listo' : ''} onClick={() => alEsperado(x)}><span className="cc-pt-cola-caras">{x.l.map((y) => <i key={y.a.id} style={{ background: grado(y.a.grado).suave }}><Retrato a={y.a} chico alt="" /></i>)}</span><span><b>{juntos(x.l.map((y) => y.a.nombre))}</b><small>{listos ? 'Ya viene. ¿Con quién se va?'.replace('Ya viene.', x.l.length > 1 ? 'Ya vienen.' : 'Ya viene.').replace('se va', x.l.length > 1 ? 'se van' : 'se va') : 'Avisamos a su salón'}</small></span></button></li>
        ); })}</ul>}
        {busca ? (
          <form onSubmit={(ev) => { ev.preventDefault(); ev.currentTarget.querySelector('input').blur(); }}><Search size={19} /><input autoFocus value={q} onChange={(ev) => setQ(ev.target.value)} placeholder="Nombre o apellido" aria-label="Buscar por nombre" autoComplete="off" /><button type="button" onClick={cierra} aria-label="Cerrar la búsqueda"><X size={20} /></button></form>
        ) : (
          <nav aria-label="Ir a un grado">{GRADOS.map((g) => <button key={g.id} type="button" aria-label={g.nombre} aria-current={en === g.id || undefined} style={{ '--c': g.claro }} onClick={() => salta(g.id)}>{CORTO(g)}</button>)}<button type="button" className="busca" onClick={() => setBusca(true)} aria-label="Buscar por nombre"><Search size={20} strokeWidth={2.6} /></button></nav>
        )}
      </div>
    </div>
  );
}
