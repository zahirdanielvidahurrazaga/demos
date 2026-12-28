import { useEffect, useMemo, useRef, useState } from 'react';
import { cuandoTexto } from '../datos';
import { lugaresTexto } from './usos';
import { Letra, Onda } from './marcaPiezas';
import { RITMOS, ritmoDe } from './marcaRitmos';
import { CLASES, INTENSIDAD, coachDe } from './marcaTextos';

// HORARIOS DE K — tres vistas (día, semana, mes). Tocar una clase la abre ahí mismo: qué se hace, qué se trabaja y quién la da.
// La vista de mes son cinco semanas desde el lunes de ésta. Lo que la base todavía no trae (publica dos semanas) se pinta con el horario
// de siempre, sin poder apartarse: «Se aparta desde el…».
// Tocar su símbolo deja solo las de esa intensidad (otra vez, regresan todas). Tocar a la coach abre su perfil.
const VISTAS = [['dia', 'Día'], ['semana', 'Semana'], ['mes', 'Mes']];
const LARGO = new Intl.DateTimeFormat('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }); const CORTO = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short' }); const de = (f) => new Date(`${f}T12:00:00`); const may = (t) => t[0].toUpperCase() + t.slice(1);
const desde = (c) => { const d = de(c.fecha); d.setDate(d.getDate() - 13); return CORTO.format(d); }; const cupo = (c) => (c.estado === 'pronto' ? `Se aparta desde el ${desde(c)}` : lugaresTexto(c));
const mia = (c) => ['mia', 'espera', 'oferta'].includes(c.estado);

function Detalle({ c, alCoach, alEscoger, alApp }) {
  const q = CLASES[c.titulo] || { haces: c.cruda.description || '', trabajas: [], para: c.nivel }; const k = coachDe(c.coach); const r = ritmoDe(c.titulo);
  return (
    <div className="mk-det" data-ritmo={r.id}>
      <div><h4>Qué se hace</h4><p>{q.haces}</p></div>
      <div><h4>Qué se trabaja</h4><ul>{q.trabajas.map((t) => <li key={t}>{t}</li>)}</ul><p className="mk-datos">{INTENSIDAD[r.id].nivel}, 50 minutos. {q.para}.</p></div>
      <div><button type="button" className="mk-det-coach" onClick={() => alCoach(c.coach)}><Letra n={c.coach} /><span><b>{c.coach}</b><small>{k.que}</small><em>Ver su perfil</em></span></button>
      <button type="button" className="mk-boton" disabled={c.estado === 'pronto'} onClick={() => (mia(c) ? alApp(c) : alEscoger(c))}>{c.estado === 'pronto' ? cupo(c) : mia(c) ? 'Verla en la app' : c.lugares === 0 ? 'Formarme en la lista de espera' : 'Escoger mi lugar'}</button></div>
    </div>
  );
}

function Lista({ clases, abre, setAbre, vacio, filtro, setFiltro, ...p }) {
  return (
    <ul className="mk-lista">
      {clases.map((c, i) => { const r = ritmoDe(c.titulo); const si = abre === c.id; return (
        <li key={c.id} style={{ '--i': i }} data-ritmo={r.id} data-abre={si}>
          <div className="mk-fila" onClick={(e) => { if (!e.target.closest('button')) setAbre(si ? null : c.id); }}>
            <b>{c.hora} <small>{c.sufijo}</small></b>
            <button type="button" className="mk-simbolo" aria-pressed={filtro === r.id} title={filtro === r.id ? 'Ver todas las clases' : `Ver solo las de ${r.nombre.toLowerCase()}`} onClick={() => setFiltro(filtro === r.id ? 'todas' : r.id)}><Onda r={r} w={34} h={18} grueso={3} /></button>
            <button type="button" className="mk-nom" aria-expanded={si} onClick={() => setAbre(si ? null : c.id)}><strong>{c.titulo}</strong><small>{r.nombre}, {INTENSIDAD[r.id].nivel.toLowerCase()}</small></button>
            <button type="button" className="mk-con" onClick={() => p.alCoach(c.coach)}>Con {c.coach}</button>
            <em>{cupo(c)}</em>
            {c.estado === 'pronto' ? <span /> : <button type="button" className="mk-ir" onClick={() => (mia(c) ? p.alApp(c) : p.alEscoger(c))}>{mia(c) ? 'Verla' : c.lugares === 0 ? 'Formarme' : 'Escoger lugar'}</button>}
            <i className="mk-mas" aria-hidden="true">+</i>
          </div>
          <div className="mk-pliegue" inert={!si}><div>{si || clases.length < 12 ? <Detalle c={c} {...p} /> : null}</div></div>
        </li>); })}
      {clases.length === 0 && <li className="mk-nada"><span>{vacio}</span>{filtro !== 'todas' && <button type="button" className="mk-ir" onClick={() => setFiltro('todas')}>Ver todas</button>}</li>}
    </ul>
  );
}

export default function Horario({ dias: publicados, proxima, ahora, filtro, setFiltro, alEscoger, alCoach, alApp }) {
  const [vista, setVista] = useState('dia'); const [dia, setDia] = useState(null); const [tramo, setTramo] = useState(0); const [abre, setAbre] = useState(null); const suelta = useRef(null);
  const dias = useMemo(() => { const u = publicados.reduce((a, d, i) => (d.clases.length ? i : a), -1); if (u < 7) return publicados; return publicados.map((d, i) => { if (i <= u) return d; let j = i; while (j > u) j -= 7; const inicio = (c) => { const f = de(d.fecha); f.setHours(c.inicio.getHours(), c.inicio.getMinutes(), 0, 0); return f; }; return { ...d, clases: publicados[j].clases.map((c) => ({ ...c, id: `${c.cruda.id}-${d.fecha}`, fecha: d.fecha, inicio: inicio(c), estado: 'pronto', lugares: c.cupo })) }; }); }, [publicados]);
  useEffect(() => { if (vista === 'semana' && abre) suelta.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, [abre, vista]);
  const pasa = (c) => c.estado !== 'paso' && (filtro === 'todas' || ritmoDe(c.titulo).id === filtro); const tope = useMemo(() => Math.max(7, 1 + dias.reduce((a, d, i) => (d.clases.length ? i : a), 0)), [dias]);
  const hay = (d) => d.clases.some(pasa); const hoy = dias.find((d) => d.fecha === dia && hay(d)) || dias.find(hay) || dias[0];   // siempre un día que sí tenga de lo que se filtra
  const semana = dias.slice(tramo * 7, tramo * 7 + 7); const abierta = dias.flatMap((d) => d.clases).find((c) => c.id === abre);
  const enTramo = Math.floor((hoy?.i || 0) / 7); const [visto, setVisto] = useState(filtro); if (visto !== filtro) { setVisto(filtro); if (enTramo !== tramo && vista === 'dia') setTramo(enTramo); }
  const cambiaVista = (v) => { setVista(v); setAbre(null); if (hoy) setTramo(Math.floor(hoy.i / 7)); };
  const mueve = (n) => { const t = tramo + n; setTramo(t); setAbre(null); const d = dias.slice(t * 7, t * 7 + 7).find((q) => q.clases.some(pasa)); setDia(d ? d.fecha : dias[t * 7]?.fecha); };
  // cinco semanas, de lunes a domingo; los días que ya pasaron van apagados
  const cuadro = useMemo(() => { if (!dias.length) return []; const a = de(dias[0].fecha); const antes = (a.getDay() + 6) % 7; return Array.from({ length: 35 }, (_, i) => { if (i >= antes) return dias[i - antes]; const f = new Date(a); f.setDate(a.getDate() - antes + i); return { num: f.getDate(), fecha: `x${i}`, clases: [] }; }).filter(Boolean); }, [dias]); const fin = cuadro[cuadro.length - 1];
  const nada = !dias.some((d) => d.clases.length) ? 'Cargando las clases…' : filtro === 'todas' ? 'Ese día no hay clases.' : `Ese día no hay clases de ${filtro}.`; const lista = { abre, setAbre, filtro, setFiltro, alEscoger, alCoach, alApp, vacio: nada };
  return (
    <div className="mk-horario" data-tono="papel">
      <div className="mk-horario-cab">
        <div className="mk-horario-tit"><h2>Horarios</h2></div>
        <div className="mk-vistas" role="radiogroup" aria-label="Cómo ver el horario">{VISTAS.map(([v, t]) => <button key={v} type="button" role="radio" aria-checked={vista === v} onClick={() => cambiaVista(v)}>{t}</button>)}</div>
      </div>
      <div className="mk-barra">
        <div className="mk-filtro" role="group" aria-label="Filtrar por intensidad"><button type="button" aria-pressed={filtro === 'todas'} onClick={() => setFiltro('todas')}>Todas</button>{RITMOS.map((r) => <button key={r.id} type="button" data-ritmo={r.id} aria-pressed={filtro === r.id} onClick={() => setFiltro(filtro === r.id ? 'todas' : r.id)}><Onda r={r} w={30} h={16} grueso={2.6} />{r.nombre}<small>{INTENSIDAD[r.id].corto.toLowerCase()}</small></button>)}</div>
        <div className="mk-pasa">{vista === 'mes' ? <b>{fin && `Del ${dias[0].num} ${dias[0].mes} al ${fin.num} ${fin.mes}`}</b> : <><b>{semana[0] && `${semana[0].num} ${semana[0].mes} al ${semana[semana.length - 1].num} ${semana[semana.length - 1].mes}`}</b><button type="button" aria-label="Semana anterior" disabled={tramo === 0} onClick={() => mueve(-1)}>‹</button><button type="button" aria-label="Semana siguiente" disabled={(tramo + 1) * 7 >= tope} onClick={() => mueve(1)}>›</button></>}</div>
      </div>

      {vista === 'dia' && <><div className="mk-dias" role="group" aria-label="Día">{semana.map((d) => <button key={d.fecha} type="button" aria-pressed={d === hoy} disabled={!hay(d)} onClick={() => { setDia(d.fecha); setAbre(null); }}><span>{d.i === 0 ? 'Hoy' : d.dia}</span><b>{d.num}</b></button>)}</div><Lista key={`${hoy?.fecha}${filtro}`} clases={(hoy?.clases || []).filter(pasa)} {...lista} /></>}

      {vista === 'semana' && <><div className="mk-semana">{semana.map((d) => <div key={d.fecha}><h3><span>{d.i === 0 ? 'Hoy' : d.dia}</span> {d.num}</h3>{d.clases.filter(pasa).map((c) => <button key={c.id} type="button" data-ritmo={ritmoDe(c.titulo).id} aria-pressed={abre === c.id} data-llena={c.lugares === 0} onClick={() => setAbre(abre === c.id ? null : c.id)}><b>{c.hora} <small>{c.sufijo}</small></b><span>{c.titulo}</span><small>{c.coach}</small></button>)}{!d.clases.some(pasa) && <p>Sin clases</p>}</div>)}</div>
        {abierta ? <div className="mk-suelta" ref={suelta} key={abierta.id}><h3>{abierta.titulo}<small>{may(LARGO.format(de(abierta.fecha)))}, {abierta.hora} {abierta.sufijo}. {cupo(abierta)}</small></h3><Detalle c={abierta} alCoach={alCoach} alEscoger={alEscoger} alApp={alApp} /></div> : <p className="mk-ayuda">Toca una clase para ver qué se hace y apartar tu lugar.</p>}</>}

      {vista === 'mes' && <><div className="mk-mes"><div className="mk-mes-dias" aria-hidden="true">{['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map((d) => <span key={d}>{d}</span>)}</div><div className="mk-mes-red">
        {cuadro.map((d, i) => { const x = d.clases.filter(pasa); return <button key={d.fecha} type="button" data-pronto={x[0]?.estado === 'pronto'} aria-pressed={d === hoy} disabled={!x.length} onClick={() => { setDia(d.fecha); setAbre(null); }}><b>{d.num}{(i === 0 || d.num === 1) && d.mes ? <small> {d.mes}</small> : null}</b><span>{RITMOS.map((r) => { const n = x.filter((c) => ritmoDe(c.titulo).id === r.id).length; return n ? <i key={r.id} data-ritmo={r.id} title={`${n} de ${r.nombre.toLowerCase()}`}><Onda r={r} w={22} h={12} grueso={2.4} />{n}</i> : null; })}</span></button>; })}
      </div></div><p className="mk-ayuda">Toca un día para ver sus clases. Las que van en contorno se abren dos semanas antes.</p>
        <h3 className="mk-titdia">{hoy && may(LARGO.format(de(hoy.fecha)))}</h3><Lista key={`${hoy?.fecha}${filtro}`} clases={(hoy?.clases || []).filter(pasa)} {...lista} /></>}
      <div className="mk-pronto-lugar">{proxima && <button type="button" className="mk-pronto" onClick={() => alEscoger(proxima)}><Onda r={ritmoDe(proxima.titulo)} w={34} h={18} grueso={3} /><span><small>La próxima empieza {cuandoTexto(proxima.inicio, ahora)}</small><b>{proxima.titulo}</b></span></button>}</div>
    </div>
  );
}
