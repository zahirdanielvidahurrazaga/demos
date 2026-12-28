import { useState } from 'react';
import { ANIMOS, COMIDAS, FAMILIA, adulto, avisarFalta, conQuien, cumpleHoy, dia, diarioDe, edadHoy, hicieron, hora, horaAmPm, mandarRecado, mayus, momentoDe, titular } from '../datos';
import { Amigo } from '../marca';
import { cortoDe, vaEn } from '../puerta/lectura';
import { decir, useMedia } from '../util';
import { Sube } from './piezas';
import { Pruebas } from './Familia';
import Porton from './Porton';

const MOTIVOS = ['Está enfermo', 'Cita médica', 'Viaje', 'Asunto familiar'];
const RECADOS = ['Durmió poco', 'Trae una medicina en la mochila', 'Hoy se va con su abuela', 'Le duele la panza'];

// La respuesta grande: dónde está ahora mismo
function donde(e, a, d, min) {
  const va = vaEn(d); const con = d.con && d.con !== 'solo' ? adulto(e, d.con) : d.llamado ? adulto(e, d.llamado.con) : null; const miss = conQuien(titular(a.grado));
  if (va === 'falta' || d.aviso) return ['Hoy no viene', d.motivo ? `Avisaste: ${d.motivo.toLowerCase()}. ${mayus(miss)} ya lo sabe.` : 'La escuela no tiene aviso de por qué.'];
  if (va === 'espera') return ['Todavía no llega', 'Te avisamos en cuanto entre por la puerta.'];
  if (va === 'llamado') return ['Ya vinieron', `${con ? `${cortoDe(con)} está` : 'Ya están'} en la puerta. Le avisamos a ${miss.replace(/^el /, 'l ')}.`.replace('a l ', 'al ')];
  if (va === 'viene') return ['Va a la puerta', con ? `Sale del salón para encontrarse con ${cortoDe(con)}.` : 'Sale del salón. Ya vinieron.'];
  if (va === 'salio') return ['Ya salió', `${horaAmPm(d.salio)}, ${con ? `con ${con.nombre}` : 'por su cuenta'}.`];
  return [momentoDe(min) === 'entrada' ? 'Ya entró' : 'Está en clase', `Llegó a las ${hora(d.entro)}${d.tarde ? ', con retardo' : ''}. Está con ${miss}.`];
}

function Recado({ a, alCerrar }) {
  const [t, setT] = useState(''); const miss = titular(a.grado).corto; const manda = (x, cerrar) => { mandarRecado(a.id, x); decir(`${miss} ya tiene tu recado.`); cerrar(); };
  return (
    <Sube titulo={`Recado para ${miss}`} alCerrar={alCerrar}>{(cerrar) => <>
      <p>Le aparece junto a {a.nombre} en la lista de su salón. Te avisamos cuando lo lea.</p>
      <div className="cc-fa-chips">{RECADOS.map((x) => <button key={x} type="button" onClick={() => manda(x, cerrar)}>{x}</button>)}</div>
      <form onSubmit={(ev) => { ev.preventDefault(); if (t.trim()) manda(t.trim(), cerrar); }}><label className="cc-campo">Otra cosa<textarea rows={2} value={t} maxLength={160} onChange={(ev) => setT(ev.target.value)} placeholder="Escríbelo corto" /></label><button type="submit" className="cc-boton ancho" disabled={!t.trim()}>Mandar</button></form>
    </>}</Sube>
  );
}

export default function Hoy({ e, min, a, g, ir }) {
  const d = dia(e, a, min); const va = d.aviso ? 'falta' : vaEn(d); const [abre, setAbre] = useState(''); const chico = useMedia('(max-width: 820px)'); const miss = titular(a.grado).corto; const m = momentoDe(min);
  const [t, p] = donde(e, a, d, min); const con = ['llamado', 'viene', 'salio'].includes(va) ? d.con || d.llamado?.con : null; const mios = e.notif.filter((n) => n.a === a.id || FAMILIA.hijos.includes(n.a)).slice(0, 5);
  const pase = e.pases.filter((x) => !x.usado && x.alumnos.includes(a.id));
  const fue = diarioDe(e, a, min); const recado = e.recados.find((r) => r.a === a.id);
  return (
    <>
      <section className={`cc-fa-hoy ${va}`} key={a.id}>
        <h1 key={t} className={t.length > 14 ? 'largo' : ''}>{t}</h1>
        <p className="cc-fa-donde" key={p}>{cumpleHoy(a) && <b>Hoy cumple {edadHoy(a.nacimiento)}. </b>}{p}</p>
        <Porton e={e} a={a} va={va} con={con && con !== 'solo' ? con : null} />
      </section>
      <div className="cc-fa-lista">
        <div className="cc-fa-dos">
          {va === 'espera' ? <button type="button" onClick={() => setAbre('falta')}><b>Hoy no va</b><span>Avísale a su maestra</span></button>
            : d.aviso && m === 'entrada' ? <button type="button" onClick={() => avisarFalta(a.id, null)}><b>Siempre sí va</b><span>Quitar el aviso</span></button>
              : <button type="button" onClick={() => ir('escuela')}><b>Su evaluación</b><span>Y la colegiatura</span></button>}
          <button type="button" onClick={() => ir('recoger')}><b>¿Quién recoge?</b><span>{pase.length ? `Hoy también ${cortoDe(adulto(e, pase[0].id))}` : 'Da permiso por hoy'}</span></button>
        </div>
        {m !== 'entrada' && d.entro !== null && (
          <section className="cc-fa-fue"><h2>Cómo le fue hoy</h2>
            {fue?.animo || fue?.comio ? (
              <div className="cc-fa-diario">
                <Amigo de={g.animal} vivo className={fue.animo === 'sueno' ? 'duerme' : ''} />
                <dl>{fue.animo && <div><dt>Estuvo</dt><dd>{ANIMOS.find((x) => x.id === fue.animo)[a.sexo || 'F'].toLowerCase()}</dd></div>}{fue.comio && <div><dt>Su lunch</dt><dd>{COMIDAS.find((x) => x.id === fue.comio).t.toLowerCase()}</dd></div>}</dl>
                <p>{hicieron(e, a.grado)}</p>{fue.nota && <p className="nota"><b>{miss}</b> {fue.nota}</p>}
              </div>
            ) : <p className="cc-fa-nota">{miss} lo manda antes de la salida: cómo estuvo, si comió y qué hicieron.</p>}
          </section>
        )}
        <button type="button" className="cc-fa-recado" onClick={() => setAbre('recado')}><Amigo de="grillo" cara /><span><b>{recado ? recado.texto : `Mándale un recado a ${miss}`}</b><small>{recado ? (recado.leido ? `${miss} lo leyó a las ${hora(recado.leido)}` : `Mandado a las ${hora(recado.t)}`) : 'Durmió poco, trae medicina, se va con su abuela…'}</small></span></button>
        {mios.length > 0 && <section><h2>Lo que ha pasado</h2><ul className="cc-fa-linea">{mios.map((n) => <li key={n.id} className={n.alerta ? 'mal' : ''}><time>{hora(n.t)}</time><p><b>{n.titulo}</b>{n.texto}</p></li>)}</ul></section>}
        {chico && <Pruebas e={e} min={min} />}
      </div>
      {abre === 'recado' && <Recado a={a} alCerrar={() => setAbre('')} />}
      {abre === 'falta' && (
        <Sube titulo={`${a.nombre} hoy no va`} alCerrar={() => setAbre('')}>{(cerrar) => <>
          <p>Le llega a {miss} y a dirección antes de que empiece la clase.</p>
          <div className="cc-fa-chips grandes">{MOTIVOS.map((x) => (a.sexo === 'F' ? x.replace('enfermo', 'enferma') : x)).map((x) => <button key={x} type="button" onClick={() => { avisarFalta(a.id, x); cerrar(); }}>{x}</button>)}</div>
        </>}</Sube>
      )}
    </>
  );
}
