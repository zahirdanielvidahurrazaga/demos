import { useMemo, useState } from 'react';
import { Camera, Check, CheckCheck, Printer, RefreshCw, RotateCw } from 'lucide-react';
import { ESTADOS_CRED, GRADOS, alumno, alumnosDe, credencial, marcarCred, plural, ponerDiseno, reponer, useEscuela } from '../datos';
import { decir, useALaVista, useMedia } from '../util';
import { Interruptor, Ventana } from '../comun';
import { Animal, Hojas } from '../marca';
import { Credencial, CredencialViva } from './Credencial';
import { listaDe } from './papel';
import Foto from './Foto';
import Imprimir from './Imprimir';
import './taller.css';

const PLANTILLAS = [{ id: 'asomado', nombre: 'Asomado' }, { id: 'cartel', nombre: 'Cartel' }, { id: 'sello', nombre: 'Sello' }];
const ORDEN = ['foto', 'lista', 'impresa', 'entregada'];
const ROTULO = { foto: 'sin foto', lista: 'listas para imprimir', impresa: 'impresas', entregada: 'entregadas' };

// Una credencial de cerca: se voltea, y aquí mismo se le toma la foto, se repone o se marca entregada
function Detalle({ e, x, alFoto, alImprimir }) {
  const [atras, setAtras] = useState(false); const [pide, setPide] = useState(false); const est = ESTADOS_CRED[x.estado];
  return (
    <div className="am-det">
      <button type="button" className="am-det-cred" onClick={() => setAtras((v) => !v)} aria-label={atras ? 'Ver el frente' : 'Ver el reverso'}><CredencialViva e={e} tipo={x.tipo} de={x.de} volteada={atras} /></button>
      <button type="button" className="am-enlace am-det-voltea" onClick={() => setAtras((v) => !v)}><RotateCw size={16} /> {atras ? 'Ver el frente' : 'Voltear'}</button>
      <p className="am-det-estado"><i style={{ background: est.color }} />{est.nombre}{x.v > 1 && <span>reposición {x.v - 1}</span>}</p>
      <div className="am-det-acc">
        {x.tipo === 'alumno' && x.estado === 'foto' && <button type="button" className="am-boton ancho" onClick={() => alFoto(x.id)}><Camera size={19} /> Poner su foto</button>}
        {x.estado === 'lista' && <button type="button" className="am-boton ancho" onClick={() => alImprimir([x])}><Printer size={19} /> Imprimir esta</button>}
        {x.estado === 'impresa' && <button type="button" className="am-boton ancho" onClick={() => { marcarCred([x.id], 'entregada'); decir(`La credencial de ${x.corto} ya se entregó.`); }}><Check size={19} /> Marcar entregada</button>}
        {x.tipo === 'alumno' && x.estado !== 'foto' && <button type="button" className="am-boton claro ancho" onClick={() => alFoto(x.id)}>Cambiar la foto</button>}
        {x.estado !== 'foto' && !pide && <button type="button" className="am-enlace" onClick={() => setPide(true)}>La perdió</button>}
        {pide && <div className="am-det-pide"><p>Se hace una nueva y la de ahora deja de abrir la puerta en este momento.</p><button type="button" className="am-boton mal chico" onClick={() => { reponer(x.id); setPide(false); setAtras(false); decir(`Credencial nueva para ${x.corto}. La anterior quedó cancelada.`); }}><RefreshCw size={16} /> Cancelar y reponer</button><button type="button" className="am-enlace" onClick={() => setPide(false)}>Mejor no</button></div>}
      </div>
    </div>
  );
}

function Diseno({ e, de }) {
  const d = e.diseno;
  return (
    <section className="am-dis">
      <h3>Diseño para toda la escuela</h3>
      <div className="am-dis-tres" role="radiogroup" aria-label="Diseño de la credencial">
        {PLANTILLAS.map((p) => <button key={p.id} type="button" role="radio" aria-checked={d.plantilla === p.id} onClick={() => ponerDiseno({ plantilla: p.id })}><Credencial e={e} de={de} plantilla={p.id} /><span>{p.nombre}</span></button>)}
      </div>
      <p className="am-dis-atras">Qué lleva atrás</p>
      <Interruptor prendido={d.tel} alCambiar={(x) => ponerDiseno({ tel: x })} nota="Apagado: solo el teléfono del colegio.">Teléfonos de su casa</Interruptor>
      <Interruptor prendido={d.sangre} alCambiar={(x) => ponerDiseno({ sangre: x })}>Tipo de sangre</Interruptor>
      <Interruptor prendido={d.salud} alCambiar={(x) => ponerDiseno({ salud: x })} nota="Es dato sensible: solo si la familia lo autoriza.">Alergias y cuidados</Interruptor>
    </section>
  );
}

export default function Taller({ empieza }) {
  const e = useEscuela(); const chico = useMedia('(max-width: 1080px)');
  const [grupo, setGrupo] = useState(() => (empieza ? alumno(e, empieza)?.grado : null) || 'p3');
  const [filtro, setFiltro] = useState(''); const [marcadas, setMarcadas] = useState([]); const tira = useALaVista(grupo);
  const [sel, setSel] = useState(empieza || null); const [abierta, setAbierta] = useState(!!empieza);
  const [foto, setFoto] = useState(null); const [imprime, setImprime] = useState(null); const [diseno, setDiseno] = useState(false);
  const todos = useMemo(() => alumnosDe(e), [e]);
  const cuenta = useMemo(() => todos.reduce((c, a) => { const s = credencial(e, a).estado; c[s] = (c[s] || 0) + 1; return c; }, {}), [e, todos]);
  const lista = listaDe(e, grupo); const ve = filtro ? lista.filter((x) => x.estado === filtro) : lista;
  const x = lista.find((y) => y.id === sel) || ve[0] || lista[0]; const g = GRADOS.find((y) => y.id === grupo);
  const cambia = (id) => { setGrupo(id); setSel(null); };
  const escoge = (id) => setMarcadas((m) => (m.includes(id) ? m.filter((y) => y !== id) : [...m, id]));
  const todas = [...GRADOS.map((y) => y.id), 'familias', 'personal'].flatMap((y) => listaDe(e, y));
  const aImprimir = () => todas.filter((y) => marcadas.includes(y.id) && y.estado !== 'foto');
  const imprimibles = ve.filter((y) => y.estado !== 'foto'); const grupoMarcado = imprimibles.length > 0 && imprimibles.every((y) => marcadas.includes(y.id));

  return (
    <div className="am-taller">
      <header className="am-p-cab">
        <h1>Credenciales</h1>
        <div className="am-t-estados" role="group" aria-label="Filtrar por estado">
          {ORDEN.map((s) => <button key={s} type="button" aria-pressed={filtro === s} onClick={() => setFiltro(filtro === s ? '' : s)}><b>{cuenta[s] || 0}</b><span><i style={{ background: ESTADOS_CRED[s].color }} />{ROTULO[s]}</span></button>)}
        </div>
      </header>
      <div className="am-t-cuerpo">
        <nav className="am-t-grupos" aria-label="Grupos" ref={tira}>
          {GRADOS.map((y) => {
            const l = todos.filter((a) => a.grado === y.id);
            return (
              <button key={y.id} type="button" aria-pressed={grupo === y.id} onClick={() => cambia(y.id)} style={{ '--p': y.papel }}>
                <span className="am-t-animal"><Animal de={y.animal} /></span>
                <span className="am-t-nom"><b>{y.nombre}</b><span className="am-t-doce" aria-label={plural(l.filter((a) => credencial(e, a).estado === 'entregada').length, 'entregada', 'entregadas')}>{l.map((a) => <i key={a.id} style={{ background: ESTADOS_CRED[credencial(e, a).estado].color }} />)}</span></span>
              </button>
            );
          })}
          <button type="button" aria-pressed={grupo === 'familias'} onClick={() => cambia('familias')} style={{ '--p': '#DDE4FA' }}><span className="am-t-animal hojas"><Hojas size={26} color="#2342D6" /></span><span className="am-t-nom"><b>Quién recoge</b><small>Mamás, papás, abuelos</small></span></button>
          <button type="button" aria-pressed={grupo === 'personal'} onClick={() => cambia('personal')} style={{ '--p': '#2342D6' }}><span className="am-t-animal hojas"><Hojas size={26} color="#fff" /></span><span className="am-t-nom"><b>Personal</b><small>Maestros y puerta</small></span></button>
        </nav>

        <section className="am-t-mesa">
          <div className="am-t-barra">
            <h2>{g ? <>{g.nombre} <span>{g.plural}</span></> : grupo === 'familias' ? 'Quién recoge' : 'Personal'}</h2>
            <div>
              {imprimibles.length > 0 && <button type="button" className="am-enlace" onClick={() => setMarcadas((m) => (grupoMarcado ? m.filter((id) => !imprimibles.some((y) => y.id === id)) : [...new Set([...m, ...imprimibles.map((y) => y.id)])]))}><CheckCheck size={17} /> {grupoMarcado ? 'Quitar la selección' : 'Seleccionar todas'}</button>}
              {chico && <button type="button" className="am-enlace" onClick={() => setDiseno(true)}>Diseño</button>}
            </div>
          </div>
          {ve.length ? (
            <ul className="am-t-lista">
              {ve.map((y, i) => (
                <li key={y.clave} className={`${x?.id === y.id && !chico ? 'vista' : ''} ${marcadas.includes(y.id) ? 'marcada' : ''}`} style={{ '--i': i }}>
                  <button type="button" className="am-t-mini" onClick={() => { setSel(y.id); setAbierta(true); }} aria-label={`Ver la credencial de ${y.nombre}`}><Credencial e={e} tipo={y.tipo} de={y.de} /></button>
                  {y.estado !== 'foto' && <button type="button" className="am-t-marca" aria-pressed={marcadas.includes(y.id)} aria-label={`Seleccionar a ${y.nombre}`} onClick={() => escoge(y.id)}><Check size={17} strokeWidth={3} /></button>}
                  {y.estado === 'foto' && y.tipo === 'alumno' && <button type="button" className="am-t-pon" onClick={() => setFoto(y.id)}><Camera size={16} /> Foto</button>}
                  <p><i style={{ background: ESTADOS_CRED[y.estado].color }} />{ESTADOS_CRED[y.estado].nombre}</p>
                </li>
              ))}
            </ul>
          ) : <p className="am-vacio">En {g?.nombre || 'esta lista'} no hay {ROTULO[filtro]}. <button type="button" className="am-enlace" onClick={() => setFiltro('')}>Ver todas</button></p>}
          {grupo === 'familias' && <p className="am-t-nota">Las demás familias suben su foto desde la app y van apareciendo aquí.</p>}
        </section>

        {!chico && x && <aside className="am-t-lado"><Detalle key={x.id} e={e} x={x} alFoto={setFoto} alImprimir={setImprime} /><Diseno e={e} de={x.tipo === 'alumno' ? x.de : todos.find((a) => a.id === 'k2-0')} /></aside>}
      </div>

      {marcadas.length > 0 && (
        <div className="am-t-pie" role="region" aria-label="Selección">
          <span><b>{marcadas.length}</b> {marcadas.length === 1 ? 'seleccionada' : 'seleccionadas'}</span>
          <button type="button" className="am-enlace" onClick={() => setMarcadas([])}>Quitar</button>
          <button type="button" className="am-boton" onClick={() => setImprime(aImprimir())}><Printer size={19} /> Imprimir</button>
        </div>
      )}
      {marcadas.length === 0 && (cuenta.lista || 0) > 0 && (
        <button type="button" className="am-t-atajo" onClick={() => setImprime(todas.filter((y) => y.tipo === 'alumno' && y.estado === 'lista'))}><Printer size={18} /> Imprimir las {cuenta.lista} que están listas</button>
      )}
      {chico && abierta && x && <Ventana titulo={x.nombre} sub={x.sub} alCerrar={() => setAbierta(false)} ancho={460}><Detalle key={x.id} e={e} x={x} alFoto={setFoto} alImprimir={setImprime} /></Ventana>}
      {chico && diseno && <Ventana titulo="Diseño" alCerrar={() => setDiseno(false)} ancho={520}><Diseno e={e} de={x?.tipo === 'alumno' ? x.de : todos[12]} /></Ventana>}
      {foto && <Foto a={alumno(e, foto)} alCerrar={() => setFoto(null)} />}
      {imprime?.length > 0 && <Imprimir e={e} lista={imprime} alCerrar={(hecho) => { setImprime(null); if (hecho === true) setMarcadas([]); }} />}
    </div>
  );
}
