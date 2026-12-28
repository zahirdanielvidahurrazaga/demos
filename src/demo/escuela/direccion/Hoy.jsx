import { useMemo, useState } from 'react';
import { ArrowRight, Siren } from 'lucide-react';
import { GRADOS, adulto, adeudo, alumno, alumnosDe, bitacora, conteo, credencial, delGrupo, deClave, dia, fechaCorta, grado, hora, momentoDe, plural, HOY_K, proximos } from '../datos';
import { Amigo, Retrato } from '../marca';
import Momento from './Momento';
import Simulacro from './Simulacro';

const estadoDe = (d) => (d.falta || d.aviso ? 'falta' : d.salio !== null ? 'salio' : d.entro !== null ? (d.llamado ? 'dentro llamado' : d.tarde ? 'dentro tarde' : 'dentro') : 'espera');
const DICE = { dentro: 'adentro', 'dentro tarde': 'adentro, llegó tarde', 'dentro llamado': 'lo están recogiendo', falta: 'no viene', salio: 'ya salió', espera: 'por llegar' };

function Fila({ e, g, min, alAbrir }) {
  const l = delGrupo(e, g.id); const c = conteo(e, l, min);
  return (
    <li className="cc-tab-fila" style={{ '--p': g.claro }}>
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
const DE_FUERA = { rechazo: () => 'no está autorizado, no se entregó', equipo: () => 'registró su entrada', visita: (x) => `vino a ${x.motivo?.toLowerCase() || 'visita'}` };

export default function Hoy({ e, min, alAbrir, ir, alRol }) {
  const [sale, setSale] = useState(false);
  const todos = useMemo(() => alumnosDe(e), [e]); const c = conteo(e, todos, min); const m = momentoDe(min); const [n, que, y] = titular(c, m);
  const listas = todos.filter((a) => credencial(e, a).estado === 'lista').length; const sinFoto = todos.filter((a) => !a.foto).length;
  const vencidas = todos.filter((a) => adeudo(e, a).some((x) => x.vencido)).length;
  const nuevas = e.solicitudes.filter((s) => s.etapa === 'nueva'); const completas = e.solicitudes.filter((s) => s.etapa === 'papeles' && s.papeles.length >= 6);
  const visitas = e.solicitudes.filter((s) => s.etapa === 'visita' && s.cita); const rechazos = e.puerta.filter((x) => x.tipo === 'rechazo');
  const sigue = proximos(8).find((x) => x.f > HOY_K);
  const toca = [
    ...rechazos.slice(0, 1).map((x) => ({ id: x.id, t: `${x.nombre} quiso recoger a ${x.alumnos.map((i) => alumno(e, i)?.nombre).join(' y ')}`, s: 'No está en su lista. Habla con la familia.', hace: () => alAbrir(x.alumnos[0]), mal: true })),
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
        <div className="cc-hoy-der"><button type="button" className="cc-boton claro chico" onClick={() => setSale(true)}><Siren size={18} /> Si hay que salir</button><Momento min={min} /></div>
      </header>
      <div className="cc-hoy-cuerpo">
        <section className="cc-tablero" aria-label="La escuela, grupo por grupo">
          <ul>{[...GRADOS].reverse().map((g) => <Fila key={g.id} e={e} g={g} min={min} alAbrir={alAbrir} />)}</ul>
          <p className="cc-tab-pie"><span>{y}.</span><span className="cc-tab-claves"><i className="dentro" />adentro<i className="tarde" />llegó tarde<i className="espera" />{m === 'entrada' ? 'por llegar' : 'afuera'}<i className="falta" />no viene</span></p>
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
                  <p><b>{a ? a.nombre : x.nombre}</b> {a ? <>{VERBO[x.tipo].toLowerCase()}{x.tipo === 'salio' ? (quien ? ` con ${quien.corto || quien.nombre.split(' ')[0]}` : ' por su cuenta') : ''}</> : DE_FUERA[x.tipo]?.(x)}</p>
                </li>
              ); })}
            </ul>
          </section>
          {sigue && <button type="button" className="cc-sigue" onClick={() => ir('calendario')}><b>{fechaCorta(deClave(sigue.f))}</b><span>{sigue.t}</span></button>}
        </div>
      </div>
      {sale && <Simulacro e={e} min={min} alCerrar={() => setSale(false)} />}
    </div>
  );
}
