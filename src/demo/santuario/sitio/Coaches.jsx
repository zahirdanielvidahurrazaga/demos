import { useRef, useState } from 'react';
import { ArrowRight, AtSign, X } from 'lucide-react';
import { DIAS, ORDEN, SUCURSALES, hora } from '../sucursales';
import { useSeguimiento } from '../app/almacen';
import { clasesQueDa } from '../app/equipo';
import { coachesDe, enFrase, perfilDe } from '../app/perfiles';
import { pideInscripcion } from '../inscripcion/Inscripcion';
import { pideVisita } from './Visita';
import { Titulo, useAsoma } from './piezas';
import './extras.css';

// CONOCE A TUS COACHES. Sale de los perfiles que cada coach llena en su pantalla (app/perfiles.js): si alguien cambia su foto o su descripción, aquí cambia. En el inicio se escoge la sucursal; en la página de una sucursal, solo los suyos.
// Las personas y los retratos son de ejemplo (hechos en 3D).
const TEXTO = { santuario: 'Conoce a quienes dirigen las clases, su experiencia y los horarios en que los encuentras.', elite: 'Cada coach evalúa tu nivel, diseña tu programa y te acompaña en cada sesión. Conoce su experiencia y su forma de trabajar.', cancun: 'Conoce a quienes dirigen las clases de calistenia, Hyrox y kids.' };
const juntas = (l) => { const d = {}; l.forEach((x) => { (d[x.dia] ??= []).push(x.h); }); const r = []; Object.entries(d).forEach(([k, h]) => { const dia = Number(k); const ult = r.at(-1); if (ult && ult.b === dia - 1 && ult.h.join() === h.join()) ult.b = dia; else r.push({ a: dia, b: dia, h }); }); return r; };
const nomDias = ({ a, b }) => (a === b ? DIAS[a] : `${DIAS[a]} ${b - a > 1 ? 'a' : 'y'} ${DIAS[b].toLowerCase()}`);

function Perfil({ s, c, alCerrar }) {
  const f = perfilDe(s, c.id); const da = clasesQueDa(s, c.id); const personal = f.atiende.includes('Entrenamiento personal') && c.de === 'elite'; const ya = (fn) => () => { alCerrar(); fn(); };
  return (
    <div className="sx-perfil"><div className="sx-perfil-foto">{f.foto && <img src={f.foto} alt={`Retrato de ${c.nombre}`} draggable="false" />}</div>
      <div className="sx-perfil-dice"><button type="button" className="sx-x" aria-label="Cerrar" onClick={alCerrar}><X size={22} /></button>
        <h2>{c.nombre}</h2><p className="sx-donde">Coach en {c.de === 'cancun' ? 'Santuario Cancún' : SUCURSALES[c.de].nombre}</p>{f.frase && <blockquote>{f.frase}</blockquote>}<p>{f.descripcion}</p>
        <dl><div><dt>Experiencia</dt><dd>{f.anios} {f.anios === 1 ? 'año' : 'años'}</dd></div><div><dt>Especialidades</dt><dd>{enFrase(f.especialidades)}</dd></div><div><dt>Certificaciones</dt><dd>{f.certificaciones.join(', ')}</dd></div><div><dt>Atiende</dt><dd>{f.atiende.join(', ')}</dd></div>{f.idiomas.length > 1 && <div><dt>Idiomas</dt><dd>{f.idiomas.join(' e ').replace('Español e Inglés', 'Español e inglés')}</dd></div>}</dl>
        {da.length > 0 && <><h3>Sus clases</h3><ul className="sx-horas">{juntas(da).map((x) => <li key={x.a}><b>{nomDias(x)}</b><span>{x.h.map((h) => hora(h)).join(', ')}</span></li>)}</ul></>}
        <div className="sx-pie">{personal && f.recibe ? <button type="button" className="pa-boton" onClick={ya(() => pideInscripcion({ de: c.de, plan: 'Personalizado Lite', coach: c.id, fija: true }))}>Entrenar con {c.nombre.split(' ')[0]} <ArrowRight size={18} /></button> : null}<button type="button" className={`pa-boton ${personal && f.recibe ? 'claro' : ''}`} onClick={ya(() => pideVisita({ de: c.de, fija: true }))}>Agendar una visita</button>{f.instagram && <a className="pa-boton claro" href={`https://www.instagram.com/${f.instagram.replace('@', '')}/`} target="_blank" rel="noreferrer"><AtSign size={18} />Instagram</a>}</div></div></div>
  );
}
export default function Coaches({ en }) {
  const s = useSeguimiento(); const [ref, asoma] = useAsoma(); const caja = useRef(null); const [de, setDe] = useState(en || 'elite'); const [ve, setVe] = useState(null); const suc = en || de; const l = coachesDe(s, suc);
  return (
    <><section id="coaches" ref={ref} className={`st-sec sx-coaches ${suc} ${asoma}`} aria-label="Conoce a tus coaches">
      <Titulo texto={TEXTO[suc]}>Conoce a tus <b className="st-roja">coaches</b></Titulo>
      {!en && <div className="sx-cual" role="tablist" aria-label="Sucursal">{ORDEN.map((k) => <button key={k} type="button" role="tab" aria-selected={k === de} onClick={() => setDe(k)}>{SUCURSALES[k].nombre}</button>)}</div>}
      <ul key={suc} className={`n${Math.min(4, l.length)}`}>{l.map((c, i) => { const f = perfilDe(s, c.id); return <li key={c.id} style={{ '--i': i }}><button type="button" onClick={() => { setVe(c); caja.current.showModal(); }}><div>{f.foto ? <img src={f.foto} alt="" loading="lazy" draggable="false" /> : <i>{c.nombre[0]}</i>}</div><b>{c.nombre}</b><span>{enFrase(f.especialidades.slice(0, 3))}</span><em>Ver perfil <ArrowRight size={17} /></em></button></li>; })}</ul>
    </section>
      <dialog ref={caja} className={`pa-ventana sx-ventana ${suc === 'elite' ? 'e' : suc === 'cancun' ? 'c' : 's'}`} aria-label={ve?.nombre || 'Coach'} onClose={() => setVe(null)} onClick={(e) => e.target === caja.current && caja.current.close()}>{ve && <Perfil s={s} c={ve} alCerrar={() => caja.current.close()} />}</dialog></>
  );
}
