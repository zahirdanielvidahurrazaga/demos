import { useMemo, useState } from 'react';
import { Download, Plus, Search } from 'lucide-react';
import { ESCUELA, GRADOS, NIVELES, adulto, alumnosDe, canalDe, completo, dia, diasDeClase, edadHoy, gradoPara, grado, historial, hora, inscribir, plural, solicitar } from '../datos';
import { bajarArchivo, decir, useALaVista } from '../util';
import { Ventana } from '../comun';
import { Amigo, Retrato } from '../marca';

const llano = (t) => t.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
const DIAS = diasDeClase(20);

function hoyDice(e, a, min) {
  const d = dia(e, a, min);
  if (d.salio !== null) { const q = d.con === 'solo' ? 'solo' : adulto(e, d.con)?.nombre.split(' ')[0]; return ['fue', `Salió ${hora(d.salio)}`, q === 'solo' ? 'por su cuenta' : q ? `con ${q}` : '']; }
  if (d.falta || d.aviso) return ['falta', 'No viene', d.motivo || 'sin aviso'];
  if (d.entro !== null) return [d.tarde ? 'tarde' : 'dentro', `Entró ${hora(d.entro)}`, d.tarde ? 'con retardo' : ''];
  return ['espera', 'Por llegar', ''];
}

function Nuevo({ alCerrar, alAbrir }) {
  const [f, setF] = useState({ nombre: '', apellidos: '', nac: '', adulto: '', tel: '' }); const [tocado, setTocado] = useState(false);
  const pon = (k) => (ev) => setF({ ...f, [k]: ev.target.value }); const g = gradoPara(f.nac, 2026);
  const falta = { nombre: !f.nombre.trim(), apellidos: !f.apellidos.trim(), nac: !g?.grado, adulto: !f.adulto.trim(), tel: f.tel.replace(/\D/g, '').length < 10 };
  const manda = (ev) => { ev.preventDefault(); setTocado(true); if (Object.values(falta).some(Boolean)) return; const id = inscribir(solicitar({ nino: f.nombre.trim(), apellidos: f.apellidos.trim(), nacimiento: f.nac, grado: g.grado.id, adulto: f.adulto.trim(), tel: f.tel, etapa: 'papeles', papeles: [] })); decir(`${f.nombre.trim()} ya está en la lista de ${g.grado.nombre}.`); alCerrar(); alAbrir(id); };
  const c = (k, t, extra = {}) => <label className={`cc-campo ${tocado && falta[k] ? 'mal' : ''}`}>{t}<input value={f[k]} onChange={pon(k)} {...extra} />{tocado && falta[k] && <span className="falla">{k === 'nac' ? 'Falta la fecha, o la edad no es de kínder ni primaria.' : k === 'tel' ? 'Van 10 números.' : 'Falta este dato.'}</span>}</label>;
  return (
    <Ventana titulo="Nuevo alumno" sub="Con esto queda en su grupo, con matrícula y credencial." alCerrar={alCerrar} ancho={600}>
      <form className="cc-pila" onSubmit={manda} noValidate>
        <div className="cc-dos">{c('nombre', 'Nombre', { 'data-foco': true })}{c('apellidos', 'Apellidos')}</div>
        <div className="cc-dos cc-nuevo-nac">{c('nac', 'Nació el', { type: 'date', max: '2023-12-31', min: '2013-01-01' })}{g?.grado ? <p className="cc-nuevo-grado" style={{ '--p': g.grado.claro }}><Amigo de={g.grado.animal} /><span><b>{g.grado.nombre}</b>{g.grado.plural}</span></p> : <p className="cc-nuevo-nota">El grado sale solo de la fecha: edad cumplida al 31 de diciembre.</p>}</div>
        <div className="cc-dos">{c('adulto', 'Mamá, papá o tutor')}{c('tel', 'Su WhatsApp', { inputMode: 'tel', placeholder: '241 000 0000' })}</div>
        <button type="submit" className="cc-boton">Dar de alta</button>
      </form>
    </Ventana>
  );
}

export default function Alumnos({ e, min, alAbrir, busca }) {
  const [q, setQ] = useState(busca || ''); const [g, setG] = useState(''); const tira = useALaVista(g); const [solo, setSolo] = useState(''); const [nuevo, setNuevo] = useState(false);
  const todos = useMemo(() => alumnosDe(e), [e]);
  const lista = useMemo(() => { const t = llano(q.trim()); return todos.filter((a) => (!g || a.grado === g) && (!t || llano(`${completo(a)} ${a.matricula} ${a.recogen.map((id) => adulto(e, id)?.nombre).join(' ')}`).includes(t)) && (!solo || (solo === 'salud' ? a.salud : solo === 'foto' ? !a.foto : solo === 'app' ? canalDe(e, a) !== 'app' : a.solo))); }, [todos, q, g, solo, e]);
  const excel = () => {
    const c = (t) => { const x = String(t ?? ''); return `"${(/^[=+\-@]/.test(x) ? `'${x}` : x).replace(/"/g, '""')}"`; };
    const filas = lista.map((a) => { const h = historial(a, DIAS); const t = adulto(e, a.tutor); return [a.matricula, a.nombre, a.apellidos, grado(a.grado).nombre, a.nacimiento, edadHoy(a.nacimiento), a.sangre, a.salud, t?.nombre, t?.tel, h.filter((x) => x.v === 'F').length, h.filter((x) => x.v === 'R').length].map(c).join(','); });
    bajarArchivo(`alumnos-${g || 'todos'}.csv`, `\ufeff${['Matrícula', 'Nombre', 'Apellidos', 'Grado', 'Nacimiento', 'Edad', 'Sangre', 'Salud', 'Tutor', 'Teléfono', 'Faltas (20 días)', 'Retardos (20 días)'].map(c).join(',')}\n${filas.join('\n')}`, 'text/csv');
    decir(`Se bajó la lista de ${plural(lista.length, 'alumno', 'alumnos')} para Excel.`);
  };
  return (
    <div className="cc-al">
      <header className="cc-p-cab"><h1>Alumnos</h1><div className="cc-p-acc"><button type="button" className="cc-boton claro" onClick={excel}><Download size={18} /> Excel</button><button type="button" className="cc-boton" onClick={() => setNuevo(true)}><Plus size={19} /> Nuevo alumno</button></div></header>
      <div className="cc-al-filtros">
        <label className="cc-busca"><Search size={19} /><input value={q} onChange={(ev) => setQ(ev.target.value)} placeholder="Nombre, matrícula o quien recoge" aria-label="Buscar" /></label>
        <div className="cc-al-solo" role="group" aria-label="Ver solo">{[['salud', 'Con cuidados'], ['foto', 'Sin foto'], ['app', 'Sin app'], ['solo', 'Salen solos']].map(([id, t]) => <button key={id} type="button" aria-pressed={solo === id} onClick={() => setSolo(solo === id ? '' : id)}>{t}</button>)}</div>
      </div>
      <div className="cc-al-grados" role="group" aria-label="Grado" ref={tira}><button type="button" className="todos" aria-pressed={!g} onClick={() => setG('')}>Todos</button>{GRADOS.map((x) => <button key={x.id} type="button" aria-pressed={g === x.id} onClick={() => setG(g === x.id ? '' : x.id)} style={{ '--p': x.claro }} title={`${x.nombre}, ${x.plural}`}><Amigo de={x.animal} alt={x.nombre} /><span><b>{x.n}°</b> {NIVELES[x.nivel].toLowerCase()}</span></button>)}</div>
      {lista.length === 0 ? <p className="cc-vacio">Nadie con eso. <button type="button" className="cc-enlace" onClick={() => { setQ(''); setG(''); setSolo(''); }}>Ver a todos</button></p> : (
        <ul className="cc-al-lista cc-caja">
          {lista.map((a) => {
            const x = grado(a.grado); const [est, uno, dos] = hoyDice(e, a, min); const h = historial(a, DIAS); const fue = h.filter((y) => y.v === 'A' || y.v === 'R').length;
            return (
              <li key={a.id}><button type="button" onClick={() => alAbrir(a.id)}>
                <span className="cc-al-cara" style={{ background: x.claro }}><Retrato a={a} chico alt="" /></span>
                <span className="cc-al-nom"><b>{completo(a)}</b><small className="cc-mono">{a.matricula}</small></span>
                <span className="cc-al-gr"><i style={{ background: x.papel }} />{x.nombre}</span>
                <span className={`cc-al-hoy ${est}`}><b>{uno}</b><small>{dos}</small></span>
                <span className="cc-al-asis" title="Últimos 20 días de clase"><span aria-hidden="true">{h.map((y) => <i key={y.k} className={y.v} />)}</span><small>{a.alta ? 'nuevo' : `${Math.round((fue / h.length) * 100)} %`}</small></span>
                <span className="cc-al-salud">{solo === 'app' ? <i>{canalDe(e, a) === 'papel' ? 'Avisos en papel' : 'Avisos por llamada'}</i> : a.salud}</span>
              </button></li>
            );
          })}
        </ul>
      )}
      <p className="cc-al-pie">{plural(lista.length, 'alumno', 'alumnos')}{g ? ` en ${grado(g).nombre}` : ''}. {ESCUELA.porGrupo} lugares por grupo.</p>
      {nuevo && <Nuevo alCerrar={() => setNuevo(false)} alAbrir={alAbrir} />}
    </div>
  );
}
