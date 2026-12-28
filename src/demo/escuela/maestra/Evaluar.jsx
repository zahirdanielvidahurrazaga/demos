import { useRef, useState } from 'react';
import { CAMPOS, delGrupo, evaluacion, familiasDe, plural, ponerEval, publicar } from '../datos';
import { Retrato } from '../marca';
import { Opciones } from '../comun';
import { decir, useMedia } from '../util';

const P = 1;   // periodo que se está capturando: marzo. El anterior (noviembre) queda de referencia.
const FRASES = {
  len: ['Cuenta un cuento con principio y final.', 'Escribe su nombre completo.', 'Pide la palabra y escucha a los demás.'],
  sab: ['Cuenta hasta veinte y sabe cuál es más.', 'Hace preguntas sobre lo que ve en el huerto.', 'Ordena objetos por tamaño y explica por qué.'],
  eti: ['Espera su turno y propone acuerdos.', 'Cuida los materiales de todos.', 'Ayuda a quien se queda atrás.'],
  hum: ['Dice lo que siente con palabras.', 'Se pone el suéter y la mochila sin ayuda.', 'Resuelve un problema antes de pedir ayuda.'],
};

function Enviar({ e, g, de, faltan }) {
  const ya = e.avisos.some((a) => a.boleta === `${g.id}.${P}`); const papel = familiasDe(e, g.id).filter((f) => f.canal !== 'app').length;
  return <button type="button" className="cc-boton" disabled={faltan > 0 || ya} onClick={() => { publicar({ para: g.id, de, titulo: 'Ya está la evaluación de marzo', texto: 'La encuentran en Escuela, dentro de la app. Cualquier duda, me escriben.', pide: true, boleta: `${g.id}.${P}` }); decir(papel ? `Enviada. ${plural(papel, 'familia la recibe', 'familias la reciben')} sin app: imprímela en Avisos.` : 'Las familias ya pueden verla.'); }}>{ya ? 'Ya la tienen las familias' : faltan ? `Faltan ${faltan}` : 'Enviar a las familias'}</button>;
}

// Primaria: números. Se escribe el número y el cursor baja solo al siguiente.
function Numeros({ e, g, de }) {
  const l = delGrupo(e, g.id); const tabla = useRef(null); const chico = useMedia('(max-width: 820px)'); const [campo, setCampo] = useState(CAMPOS[0].id);
  const cols = chico ? CAMPOS.filter((c) => c.id === campo) : CAMPOS; const val = (a, c, p = P) => Number(evaluacion(e, a, c.id, p)) || 0;
  const faltan = l.reduce((n, a) => n + CAMPOS.filter((c) => !val(a, c)).length, 0); const total = l.length * CAMPOS.length;
  const va = (f, k) => tabla.current.querySelector(`[data-c="${f}-${k}"]`)?.focus();
  const escribe = (a, c, f, k, t) => {
    const n = t.replace(/\D/g, '').slice(-2); const v = n === '1' ? '1' : n === '10' || n === '01' ? 10 : Number(n.slice(-1)) >= 5 ? Number(n.slice(-1)) : '';
    ponerEval(a.id, c.id, P, v); if (Number(v) >= 5) va(f + 1 < l.length ? f + 1 : 0, f + 1 < l.length ? k : (k + 1) % cols.length);
  };
  const flecha = (ev, f, k) => { const m = { ArrowDown: [1, 0], Enter: [1, 0], ArrowUp: [-1, 0], ArrowRight: [0, 1], ArrowLeft: [0, -1] }[ev.key]; if (m) { ev.preventDefault(); va(f + m[0], k + m[1]); } };
  const media = (c, p) => { const v = l.map((a) => val(a, c, p)).filter((x) => x > 1); return v.length ? (v.reduce((s, x) => s + x, 0) / v.length).toFixed(1) : ''; };
  return (
    <>
      <div className="cc-ev-cab"><p><b>{total - faltan} de {total}</b> calificaciones de marzo. Escribe el número y el cursor baja solo.</p><i style={{ '--v': (total - faltan) / total }} /><Enviar e={e} g={g} de={de} faltan={faltan} /></div>
      {chico && <Opciones nombre="Campo formativo" className="cc-ev-campos" valor={campo} alCambiar={setCampo} opciones={CAMPOS.map((c) => ({ id: c.id, nombre: c.nombre.split(',')[0].split(' y ')[0] }))} />}
      <table className="cc-ev" ref={tabla}>
        <thead><tr><th scope="col"><span className="cc-oculto">Alumno</span></th>{cols.map((c) => <th scope="col" key={c.id}>{c.nombre}</th>)}</tr></thead>
        <tbody>
          {l.map((a, f) => (
            <tr key={a.id}><th scope="row"><span style={{ background: g.claro }}><Retrato a={a} chico alt="" /></span>{a.nombre}</th>
              {cols.map((c, k) => { const v = evaluacion(e, a, c.id, P); const n = val(a, c, 0); return (
                <td key={c.id}><input data-c={`${f}-${k}`} inputMode="numeric" value={v || ''} onChange={(ev) => escribe(a, c, f, k, ev.target.value)} onKeyDown={(ev) => flecha(ev, f, k)} onFocus={(ev) => ev.target.select()} aria-label={`${a.nombre}, ${c.nombre}. En noviembre: ${n}`} /><small className={Number(v) > 1 && Number(v) < n ? 'baja' : ''}>{n} en nov</small></td>
              ); })}
            </tr>
          ))}
        </tbody>
        <tfoot><tr><th scope="row">Promedio del grupo</th>{cols.map((c) => <td key={c.id}><b>{media(c, P) || '–'}</b><small>{media(c, 0)} en nov</small></td>)}</tr></tfoot>
      </table>
    </>
  );
}

// Kínder no lleva números: se escribe qué ya puede hacer cada quien.
function Notas({ e, g, de }) {
  const l = delGrupo(e, g.id); const [id, setId] = useState(l[0].id); const a = l.find((x) => x.id === id);
  const listas = (x) => CAMPOS.filter((c) => String(evaluacion(e, x, c.id, P)).trim()).length; const faltan = l.reduce((n, x) => n + CAMPOS.length - listas(x), 0);
  const i = l.indexOf(a); const sigue = l[(i + 1) % l.length];
  return (
    <>
      <div className="cc-ev-cab"><p><b>En kínder no hay calificaciones.</b> Escribe qué ya puede hacer cada quien. {faltan ? `Faltan ${plural(faltan, 'nota', 'notas')}.` : 'Todo listo.'}</p><i style={{ '--v': 1 - faltan / (l.length * 4) }} /><Enviar e={e} g={g} de={de} faltan={faltan} /></div>
      <div className="cc-nt">
        <ul className="cc-nt-caras">{l.map((x) => <li key={x.id}><button type="button" aria-pressed={x.id === id} onClick={() => setId(x.id)}><span style={{ background: g.claro }}><Retrato a={x} chico alt="" /></span><b>{x.nombre}</b><small>{listas(x)} de 4</small></button></li>)}</ul>
        <div className="cc-nt-hoja" key={id}>
          <h2>{a.nombre}</h2>
          {CAMPOS.map((c) => { const v = String(evaluacion(e, a, c.id, P)); const pon = (t) => ponerEval(a.id, c.id, P, t); return (
            <section key={c.id}><label htmlFor={`nt-${c.id}`}>{c.nombre}</label><p>En noviembre: {evaluacion(e, a, c.id, 0)}</p>
              <textarea id={`nt-${c.id}`} rows={2} value={v} maxLength={280} placeholder="Ahora ya…" onChange={(ev) => pon(ev.target.value)} />
              {!v && <div>{FRASES[c.id].map((f) => <button key={f} type="button" onClick={() => pon(f)}>{f}</button>)}</div>}
            </section>
          ); })}
          <button type="button" className="cc-boton claro" onClick={() => { setId(sigue.id); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Seguir con {sigue.nombre}</button>
        </div>
      </div>
    </>
  );
}

export default function Evaluar({ e, g, de }) { return g.nivel === 'kinder' ? <Notas e={e} g={g} de={de} /> : <Numeros e={e} g={g} de={de} />; }
