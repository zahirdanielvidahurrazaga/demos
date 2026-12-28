import { useState } from 'react';
import { FAMILIA, adulto, avisarFalta, dia, fechaLarga, hora, horaAmPm, HOY, HOY_K, mayus, meToca, momentoDe, proximos, deClave, titular } from '../datos';
import { Figura, Retrato } from '../marca';
import { cortoDe, vaEn } from '../puerta/lectura';
import { useMedia } from '../util';
import { Sube } from './piezas';
import { Pruebas } from './Familia';

const MOTIVOS = ['Está enfermo', 'Cita médica', 'Viaje', 'Asunto familiar'];

// La respuesta grande: dónde está ahora mismo
function donde(e, a, d, min) {
  const va = vaEn(d); const con = d.con && d.con !== 'solo' ? adulto(e, d.con) : d.llamado ? adulto(e, d.llamado.con) : null;
  if (va === 'falta' || d.aviso) return ['Hoy no viene', d.motivo ? `Avisaste: ${d.motivo.toLowerCase()}. ${titular(a.grado).corto} ya lo sabe.` : 'La escuela no tiene aviso de por qué.'];
  if (va === 'espera') return ['Todavía no llega', 'Te avisamos en cuanto pase su credencial por la puerta.'];
  if (va === 'llamado') return ['Ya vinieron', `${cortoDe(con)} está en la puerta. Le avisamos a ${titular(a.grado).corto}.`];
  if (va === 'viene') return ['Va a la puerta', `Sale del salón para encontrarse con ${cortoDe(con)}.`];
  if (va === 'salio') return ['Ya salió', `${horaAmPm(d.salio)}, ${con ? `con ${con.nombre}` : 'por su cuenta'}.`];
  return [momentoDe(min) === 'entrada' ? 'Ya entró' : 'Está en la escuela', `Llegó a las ${hora(d.entro)}${d.tarde ? ', con retardo' : ''}. Está con ${titular(a.grado).corto}.`];
}

export default function Hoy({ e, min, a, hijos, ir }) {
  const d = dia(e, a, min); const va = vaEn(d); const [falta, setFalta] = useState(false); const chico = useMedia('(max-width: 820px)');
  const [t, p] = donde(e, a, d, min); const quien = ['llamado', 'viene', 'salio'].includes(va) ? adulto(e, d.con || d.llamado?.con) : null; const con = quien?.foto ? quien : null; const mios = e.notif.filter((n) => n.a === a.id || FAMILIA.hijos.includes(n.a)).slice(0, 5);
  const avisos = e.avisos.filter((x) => meToca(x, [a])).slice(0, 2); const sigue = proximos(4).filter((x) => x.f > HOY_K).slice(0, 2); const pase = e.pases.filter((x) => !x.usado && x.alumnos.includes(a.id));
  return (
    <>
      <section className={`am-fa-hoy ${va}`}>
        <p className="am-fa-fecha">{mayus(fechaLarga(HOY))}</p>
        <h1 key={t} className={t.length > 14 ? 'largo' : ''}>{t}</h1>
        <p className="am-fa-donde" key={p}>{p}</p>
        <div className={`am-fa-figura ${con ? 'dos' : ''}`}>{con && <Retrato a={con} className="am-fa-con" alt="" />}<Figura a={a} /></div>
      </section>
      <div className="am-fa-lista">
        <div className="am-fa-dos">
          {va === 'espera' && !d.aviso ? <button type="button" onClick={() => setFalta(true)}><b>Hoy no va</b><span>Avísale a su maestra</span></button>
            : d.aviso && momentoDe(min) === 'entrada' ? <button type="button" onClick={() => avisarFalta(a.id, null)}><b>Siempre sí va</b><span>Quitar el aviso de falta</span></button>
              : <button type="button" onClick={() => ir('escuela')}><b>Su evaluación</b><span>Y la colegiatura del mes</span></button>}
          <button type="button" onClick={() => ir('recoger')}><b>¿Quién recoge?</b><span>{pase.length ? `Hoy también ${cortoDe(adulto(e, pase[0].id))}` : 'Da permiso por hoy'}</span></button>
        </div>
        {mios.length > 0 && <section><h2>Lo de hoy</h2><ul className="am-fa-linea">{mios.map((n) => <li key={n.id} className={n.alerta ? 'mal' : ''}><time>{hora(n.t)}</time><p><b>{n.titulo}</b>{n.texto}</p></li>)}</ul></section>}
        <section><h2>Avisos</h2><ul className="am-fa-avisos">{avisos.map((x) => <li key={x.id}><button type="button" onClick={() => ir('avisos')}><b>{x.titulo}</b><span>{x.de}, {x.hace.toLowerCase()}</span></button></li>)}</ul></section>
        <section><h2>Se acerca</h2><ul className="am-fa-avisos">{sigue.map((x) => <li key={x.f}><p><b>{x.t}</b><span>{mayus(fechaLarga(deClave(x.f)))}</span></p></li>)}</ul></section>
        {chico && <Pruebas e={e} min={min} />}
      </div>
      {falta && (
        <Sube titulo={`${a.nombre} hoy no va`} alCerrar={() => setFalta(false)}>
          <p>Le llega a {titular(a.grado).corto} y a dirección antes de que empiece la clase.</p>
          <ul className="am-fa-motivos">{MOTIVOS.map((m) => { const x = a.sexo === 'F' ? m.replace('enfermo', 'enferma') : m; return <li key={m}><button type="button" onClick={() => { avisarFalta(a.id, x); setFalta(false); }}>{x}</button></li>; })}</ul>
          {hijos.length > 1 && <p className="am-fa-nota">Si tampoco va {hijos.find((h) => h.id !== a.id).nombre}, cámbiate a su nombre y avisa igual.</p>}
        </Sube>
      )}
    </>
  );
}
