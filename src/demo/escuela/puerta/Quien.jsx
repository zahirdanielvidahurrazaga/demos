import { useEffect, useState } from 'react';
import { ArrowLeft, Ban, Check, Footprints, Phone } from 'lucide-react';
import { adulto, alumno, apartar, dia, grado, hermanosDe, titular } from '../datos';
import { Retrato } from '../marca';
import { Ventana } from '../comun';
import { Cara } from './Pantallas';
import { contactosDe, cortoDe, juntos, nombresDe, vaEn } from './lectura';

const PARIENTES = ['Tía', 'Tío', 'Abuela', 'Abuelo', 'Mamá', 'Papá', 'Vecina', 'Chofer'];
const llano = (t) => t.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

// ¿Con quién se va? Se toca la foto de quien está enfrente y se entrega: esa es la revisión, no el papel ni el código.
// Sus hermanos que siguen adentro ya vienen palomeados. De quien no hay foto, se pide identificación.
export default function Quien({ e, min, id, alEntregar, alLlamar, alOtro, alVetado, alCerrar }) {
  const a = alumno(e, id); const g = grado(a.grado); const va = vaEn(dia(e, a, min));
  const [casa] = useState(() => hermanosDe(e, a).filter((x) => { const d = dia(e, x, min); return x.id !== id && d.entro !== null && d.salio === null; }).map((x) => x.id));
  const [van, setVan] = useState(() => [id, ...casa]); const [pide, setPide] = useState(null); const [otro, setOtro] = useState(null);
  useEffect(() => { apartar([id, ...casa]); }, [id, casa]);
  const pases = e.pases.filter((p) => !p.usado && p.alumnos.some((i) => van.includes(i))); const l = van.map((i) => alumno(e, i));
  const gente = [...new Set([...l.flatMap((x) => x.recogen), ...pases.map((p) => p.id)])]; const vetados = [...new Map(l.flatMap((x) => (x.no || []).map((n) => [n.id, { ...n, a: x }]))).values()];
  const suyos = (q) => van.filter((i) => alumno(e, i).recogen.includes(q) || pases.some((p) => p.id === q && p.alumnos.includes(i)));
  const llamado = va === 'llamado' || va === 'viene'; const tutor = adulto(e, contactosDe(e, a)[0]); const ella = a.sexo === 'F';
  const cambia = (i) => setVan((v) => (v.includes(i) ? v.filter((x) => x !== i) : [...v, i]));

  if (pide) {
    const ad = adulto(e, pide); const su = suyos(pide).map((i) => alumno(e, i));
    return (
      <Ventana titulo={`Pídele su identificación a ${cortoDe(ad)}`} sub="No tenemos su foto. Fíjate que diga este nombre y que la cara sea la suya." alCerrar={alCerrar} ancho={560} className="cc-qn">
        <p className="cc-qn-id" style={{ background: g.suave, color: g.tinta }}><small>{ad.parentesco} de {nombresDe(su)}</small>{ad.nombre}</p>
        <div className="cc-pila">
          <button type="button" data-foco className="cc-boton verde ancho" onClick={() => alEntregar(su.map((x) => x.id), pide)}>Sí es, entregar a {nombresDe(su)}</button>
          <button type="button" className="cc-boton claro ancho" onClick={() => alOtro({ quien: pide, nombre: ad.nombre, parentesco: ad.parentesco, alumnos: su.map((x) => x.id), motivo: 'id' })}>No trae identificación</button>
          <button type="button" className="cc-enlace" onClick={() => setPide(null)}><ArrowLeft size={17} /> Es otra persona</button>
        </div>
      </Ventana>
    );
  }
  if (otro) {
    // si es alguien a quien no se le entrega, no se pregunta ni se llama
    const manda = (ev) => { ev.preventDefault(); const n = otro.nombre.trim(); if (!n || !otro.parentesco) return; const v = vetados.find((x) => { const y = adulto(e, x.id); return llano(y.nombre).split(' ')[0] === llano(n).split(' ')[0] || (y.parentesco === otro.parentesco && ['Mamá', 'Papá'].includes(y.parentesco)); }); if (v) alVetado(v); else alOtro({ nombre: n, parentesco: otro.parentesco, alumnos: van }); };
    return (
      <Ventana titulo="¿Quién es?" sub={`No está en la lista de ${nombresDe(l)}. Primero se pregunta en su casa.`} alCerrar={alCerrar} ancho={560} className="cc-qn">
        <form className="cc-pila" onSubmit={manda}>
          <label className="cc-campo">Nombre, como en su identificación<input data-foco autoFocus required value={otro.nombre} onChange={(ev) => setOtro({ ...otro, nombre: ev.target.value })} autoComplete="off" /></label>
          <div className="cc-opciones" role="group" aria-label="Qué es del niño">{PARIENTES.map((x) => <button key={x} type="button" aria-pressed={otro.parentesco === x} onClick={() => setOtro({ ...otro, parentesco: x })}>{x}</button>)}</div>
          <button className="cc-boton" type="submit" disabled={!otro.nombre.trim() || !otro.parentesco}>Seguir</button>
          <button type="button" className="cc-enlace" onClick={() => setOtro(null)}><ArrowLeft size={17} /> Regresar</button>
        </form>
      </Ventana>
    );
  }
  return (
    <Ventana titulo={`¿Con quién se va${van.length > 1 ? 'n' : ''} ${nombresDe(l)}?`} sub="Toca a quien tienes enfrente. Que la cara sea la de la foto." alCerrar={alCerrar} ancho={720} className="cc-qn"
      pie={<>{llamado ? <p>{va === 'viene' ? `${titular(a.grado).corto} ya ${ella ? 'la' : 'lo'} mandó para acá.` : `Ya le avisamos a ${titular(a.grado).corto}.`}</p> : <button type="button" className="cc-boton claro" onClick={() => alLlamar(van)}>Que vaya{van.length > 1 ? 'n' : ''} saliendo</button>}{tutor && <a className="cc-boton claro" href={`tel:${tutor.tel.replace(/\s/g, '')}`}><Phone size={18} /> {cortoDe(tutor)}</a>}</>}>
      {casa.length > 0 && <div className="cc-qn-van" role="group" aria-label="Quiénes se van">{[id, ...casa].map((i) => { const x = alumno(e, i); const si = van.includes(i); return <button key={i} type="button" aria-pressed={si} disabled={si && van.length === 1} style={{ '--p': grado(x.grado).suave }} onClick={() => cambia(i)}><span><Retrato a={x} chico alt="" /></span><b>{x.nombre}</b><i>{si && <Check size={14} strokeWidth={4} />}</i></button>; })}</div>}
      <ul className="cc-caras">
        {gente.map((i) => { const ad = adulto(e, i); const su = suyos(i); return <li key={i}><button type="button" onClick={() => (ad.foto ? alEntregar(su, i) : setPide(i))}><span style={{ background: g.suave, color: g.tinta }}><Cara ad={ad} g={g} /></span><b>{cortoDe(ad)}</b><small>{su.length < van.length ? `Solo por ${juntos(su.map((x) => alumno(e, x).nombre))}` : pases.some((p) => p.id === i) ? 'Permiso por hoy' : ad.parentesco}{ad.foto ? '' : ', sin foto'}</small></button></li>; })}
        {van.length === 1 && a.solo && <li className="otro"><button type="button" onClick={() => alEntregar([id], 'solo')}><span><Footprints size={40} /></span><b>Se va por su cuenta</b><small>Tiene permiso firmado</small></button></li>}
        <li className="otro"><button type="button" onClick={() => setOtro({ nombre: '', parentesco: '' })}><span>Otra<br />persona</span><b>No está aquí</b><small>Se pregunta en su casa</small></button></li>
      </ul>
      {vetados.map((v) => <button key={v.id} type="button" className="cc-qn-no" onClick={() => alVetado(v)}><Ban size={20} /><span><b>No entregar a {cortoDe(adulto(e, v.id))}, su {adulto(e, v.id).parentesco.toLowerCase()}</b>{v.nota}</span></button>)}
    </Ventana>
  );
}
