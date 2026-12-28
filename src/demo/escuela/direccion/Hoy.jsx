import { useMemo, useState } from 'react';
import { ArrowRight, Printer, Siren } from 'lucide-react';
import { GRADOS, YA_ES_TARDE, adulto, adeudo, alumno, alumnosDe, bitacora, conteo, credencial, cuentaAviso, delGrupo, deClave, dia, fechaCorta, grado, hora, juntos, momentoDe, plural, HOY_K, proximos } from '../datos';
import { Amigo, Retrato } from '../marca';
import Momento from './Momento';
import Simulacro from './Simulacro';
import ListaDelDia from './ListaDelDia';

const estadoDe = (d) => (d.falta || d.aviso ? 'falta' : d.salio !== null ? 'salio' : d.entro !== null ? (d.llamado ? 'dentro llamado' : d.tarde ? 'dentro tarde' : 'dentro') : 'espera');
const DICE = { dentro: 'adentro', 'dentro tarde': 'adentro, llegó tarde', 'dentro llamado': 'lo están recogiendo', falta: 'no viene', salio: 'ya salió', espera: 'por llegar' };

function Fila({ e, g, min, alAbrir }) {
  const l = delGrupo(e, g.id); const c = conteo(e, l, min);
  return (
    <li className="cc-tab-fila" style={{ '--p': g.claro, '--n': Math.max(6, l.length) }}>
      <span className="cc-tab-animal"><Amigo de={g.animal} cara /></span>
      <span className="cc-tab-nom"><b>{g.nombre}</b><small>{g.plural}</small></span>
      <span className="cc-tab-caras">
        {l.map((a) => { const d = dia(e, a, min); const s = estadoDe(d); return <button key={a.id} type="button" className={`cc-cara ${s}`} onClick={() => alAbrir(a.id)} title={`${a.nombre}: ${DICE[s]}${d.entro !== null && s.startsWith('dentro') ? ` desde las ${hora(d.entro)}` : ''}`} aria-label={`${a.nombre}, ${DICE[s]}`}><span><Retrato a={a} chico alt="" /></span></button>; })}
      </span>
      <span className="cc-tab-cuenta" aria-label={`${c.adentro} de ${l.length} adentro`}><b>{c.adentro}</b><small>/{l.length}</small></span>
    </li>
  );
}

function titular(c, momento) {
  if (momento === 'entrada') return [c.adentro, c.adentro === 1 ? 'ya está adentro' : 'ya están adentro', `${plural(c.espera, 'viene', 'vienen')} en camino`];
  if (momento === 'clases') return [c.adentro, 'en clases', `${plural(c.falta, 'no vino', 'no vinieron')} y ${plural(c.tarde, 'llegó tarde', 'llegaron tarde')}`];
  return [c.adentro, c.adentro === 1 ? 'sigue adentro' : 'siguen adentro', `${plural(c.salio, 'ya va', 'ya van')} a su casa`];
}

const VERBO = { entro: 'Entró', tarde: 'Llegó tarde', salio: 'Salió' };
// lo que se arregló por teléfono dice quién dio el permiso y quién tomó la llamada
const DE_FUERA = {
  rechazo: (x) => (x.via ? `no se lo llevó. ${x.dio} dijo que no por teléfono, tomó la llamada ${x.recibio}` : x.vetado ? 'vino y no se le entregó, por la orden del juzgado' : 'no está autorizado, no se entregó'), equipo: () => 'registró su entrada', visita: (x) => `vino a ${x.motivo?.toLowerCase() || 'visita'}`,
  permiso: (x, n) => `puede llevarse a ${n}. ${x.dio} lo dijo por teléfono, tomó la llamada ${x.recibio}`, casa: (x, n) => (x.que === 'viene' ? `ya viene por ${n}, tomó la llamada ${x.recibio}` : `no contestó, ${n} ${x.alumnos.length > 1 ? 'siguen' : 'sigue'} aquí`),
};

export default function Hoy({ e, min, alAbrir, ir, alRol }) {
  const [sale, setSale] = useState(false); const [papel, setPapel] = useState(false); const nombres = (ids) => juntos(ids.map((i) => alumno(e, i)?.nombre));
  const todos = useMemo(() => alumnosDe(e), [e]); const c = conteo(e, todos, min); const m = momentoDe(min); const [n, que, y] = titular(c, m);
  const listas = todos.filter((a) => credencial(e, a).estado === 'lista').length; const sinFoto = todos.filter((a) => !a.foto).length;
  const vencidas = todos.filter((a) => adeudo(e, a).some((x) => x.vencido)).length;
  const nuevas = e.solicitudes.filter((s) => s.etapa === 'nueva'); const completas = e.solicitudes.filter((s) => s.etapa === 'papeles' && s.papeles.length >= 6);
  const visitas = e.solicitudes.filter((s) => s.etapa === 'visita' && s.cita); const rechazos = e.puerta.filter((x) => x.tipo === 'rechazo');
  const sigue = proximos(8).find((x) => x.f > HOY_K);
  const tarde = min >= YA_ES_TARDE ? todos.filter((a) => { const d = dia(e, a, min); return d.entro !== null && d.salio === null && !d.llamado; }) : [];
  const porAvisar = [...new Set(e.avisos.flatMap((x) => cuentaAviso(e, x).sin.filter((f) => !f.estado).map((f) => f.familia)))].length;
  const toca = [
    ...(tarde.length ? [{ id: 'tarde', t: `${tarde.length > 3 ? `${tarde.length} niños siguen` : `${nombres(tarde.map((a) => a.id))} ${tarde.length > 1 ? 'siguen' : 'sigue'}`} aquí`, s: 'Ya pasó la hora. Llama a su casa.', hace: () => alRol('puerta', 'fotos'), mal: true }] : []),
    ...rechazos.slice(0, 1).map((x) => ({ id: x.id, t: `${x.nombre} quiso recoger a ${nombres(x.alumnos)}`, s: x.via ? `${x.dio} dijo que no` : x.vetado ? 'Tiene orden de no entregárselo' : 'No está en su lista. Habla con la familia.', hace: () => alAbrir(x.alumnos[0]), mal: true })),
    ...(m !== 'salida' && e.lista == null ? [{ id: 'lista', t: 'Imprimir la lista del día', s: 'Por si se va la luz o el internet', hace: () => setPapel(true) }] : []),
    ...(porAvisar ? [{ id: 'sinapp', t: `Avisar a ${plural(porAvisar, 'familia', 'familias')} sin app`, s: 'Con su hoja o por llamada', hace: () => ir('avisos') }] : []),
    ...nuevas.map((s) => ({ id: s.id, t: `Llamar a ${s.adulto}`, s: `Pregunta por lugar para ${s.nino}, ${grado(s.grado).nombre}`, hace: () => ir('inscripciones', s.id) })),
    ...completas.map((s) => ({ id: s.id, t: `Inscribir a ${s.nino}`, s: 'Ya entregó todos sus papeles', hace: () => ir('inscripciones', s.id) })),
    ...(listas ? [{ id: 'cred', t: `Imprimir ${plural(listas, 'credencial', 'credenciales')}`, s: 'Ya tienen foto y datos', hace: () => ir('credenciales') }] : []),
    ...(sinFoto ? [{ id: 'foto', t: `Tomar ${plural(sinFoto, 'foto', 'fotos')}`, s: 'Es lo único que les falta', hace: () => ir('credenciales') }] : []),
    ...(vencidas ? [{ id: 'cole', t: `${plural(vencidas, 'colegiatura vencida', 'colegiaturas vencidas')}`, s: 'Recordarles por WhatsApp', hace: () => ir('colegiaturas') }] : []),
    ...visitas.map((s) => { const [k, h] = s.cita.split(' '); return { id: s.id, t: `Visita de ${s.adulto}`, s: `${k === HOY_K ? 'Hoy' : fechaCorta(deClave(k))} a las ${hora(Number(h) * 60)}, por ${s.nino}`, hace: () => ir('inscripciones', s.id) }; }),
  ].slice(0, 6);
  const pasa = bitacora(e, min, 9);

  return (
    <div className="cc-hoy">
      <header className="cc-p-cab">
        <h1 className="cc-hoy-titulo"><b key={n}>{n}</b> <span>{que}</span></h1>
        <div className="cc-hoy-der"><button type="button" className="cc-boton claro chico" onClick={() => setPapel(true)} disabled={papel}><Printer size={18} /> Lista del día</button><button type="button" className="cc-boton claro chico" onClick={() => setSale(true)}><Siren size={18} /> Si hay que salir</button><Momento min={min} /></div>
      </header>
      <div className="cc-hoy-cuerpo">
        <section className="cc-tablero" aria-label="La escuela, grupo por grupo">
          <ul>{GRADOS.map((g) => <Fila key={g.id} e={e} g={g} min={min} alAbrir={alAbrir} />)}
          <li className="cc-tab-pie"><span>{y}.</span><span className="cc-tab-claves"><i className="dentro" />adentro<i className="tarde" />llegó tarde<i className="espera" />{m === 'entrada' ? 'por llegar' : 'afuera'}<i className="falta" />no viene</span></li></ul>
        </section>
        <div className="cc-hoy-lado">
          <section>
            <h2>Lo que te toca</h2>
            <ul className="cc-toca">{toca.map((t) => <li key={t.id}><button type="button" className={t.mal ? 'mal' : ''} onClick={t.hace}><span><b>{t.t}</b><small>{t.s}</small></span><ArrowRight size={18} /></button></li>)}</ul>
          </section>
          <section>
            <h2>En la puerta <button type="button" className="cc-enlace" onClick={() => alRol('puerta')}>Abrirla</button></h2>
            <ul className="cc-bita">
              {pasa.map((x) => { const a = x.a; const quien = x.con && x.con !== 'solo' ? adulto(e, x.con) : null; return (
                <li key={x.id} className={x.tipo}>
                  <time>{hora(x.t)}</time>
                  {a ? <span className="cc-bita-cara" style={{ background: grado(a.grado).claro }}><Retrato a={a} chico alt="" /></span> : <span className="cc-bita-cara vacia" />}
                  <p><b>{a ? a.nombre : x.nombre || x.dio}</b> {a ? <>{VERBO[x.tipo].toLowerCase()}{x.tipo === 'salio' ? (quien ? ` con ${quien.corto || quien.nombre.split(' ')[0]}` : ' por su cuenta') : ''}</> : DE_FUERA[x.tipo]?.(x, x.alumnos && nombres(x.alumnos))}</p>
                </li>
              ); })}
            </ul>
          </section>
          {sigue && <button type="button" className="cc-sigue" onClick={() => ir('calendario')}><b>{fechaCorta(deClave(sigue.f))}</b><span>{sigue.t}</span></button>}
        </div>
      </div>
      {papel && <ListaDelDia e={e} min={min} alTerminar={() => setPapel(false)} />}
      {sale && <Simulacro e={e} min={min} alCerrar={() => setSale(false)} />}
    </div>
  );
}
