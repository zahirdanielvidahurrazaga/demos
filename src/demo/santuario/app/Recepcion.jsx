import { useEffect, useMemo, useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { LogOut, Maximize, Search, ShoppingBag, UserPlus, Volume2, VolumeX } from 'lucide-react';
import { useLector } from '../../escuela/util';
import { enSilencio, ponerSilencio, sonar } from '../../escuela/puerta/sonido';
import { ORDEN, SUCURSALES, hora, pesos } from '../sucursales';
import { clasesDe, enMin, proxima, useAhora } from '../sitio/piezas';
import { COACHES, FORMAS, PRECIO } from './datos';
import { apuntaVisita, cobra, entra, horaDe, ponVisita, saleDe, socios, useSeguimiento, visitas } from './almacen';
import { sesion } from './cuentas';
import { atraso, debe as debeYa, reactiva } from './membresia';
import { andaEn, checa, primero } from './equipo';
import { entrega, llegaInvitado, nombraTodo, porEntregar, quienInvita } from './tienda';
import Vender from './Vender';
import './recepcion.css';

// RECEPCIÓN. Un lector de QR conectado por USB escribe el código solo, sin tocar nada antes. Nunca se usa la cámara. No hay cupos, así que aquí no se pasa lista: se ve quién entró, si va al corriente y a qué viene.
// De la puerta de Cri Cri: el lector que escucha en cualquier parte de la pantalla, los sonidos (se pueden callar), pantalla completa, buscar por nombre a quien no trae su código y registrar una visita.
// De Atlas: quién está adentro, la salida y el cobro en el mostrador con su forma de pago.
const TRES = [['elite', 'Elite'], ['santuario', 'Santuario'], ['cancun', 'Cancún']]; const nom = (k) => TRES.find((x) => x[0] === k)[1];

function Cobro({ x, monto, alListo }) { return <div className="sr-cobro"><p>¿Cómo paga {pesos(monto)}?</p><div>{FORMAS.map((f) => <button key={f} type="button" onClick={() => { cobra(x.id, monto, f); sonar('entra', [5]); alListo?.(); }}>{f}</button>)}</div></div>; }

function Nueva({ de, alCerrar, alEntrar }) {
  const [v, setV] = useState({ nombre: '', abierto: false, forma: 'Efectivo', codigo: '' }); const e = useSeguimiento(); const trae = quienInvita(e, v.codigo); const s = SUCURSALES[de]; const gratis = de === 'cancun' || !!trae; const monto = gratis ? 0 : (v.abierto ? s.sueltos.find(([n]) => /gimnasio abierto/i.test(n)) : s.sueltos.find(([n]) => n === 'Visita'))?.[1] ?? 0; const hayAbierto = s.sueltos?.some(([n]) => /gimnasio abierto/i.test(n));
  return (
    <form className="sr-nueva" onSubmit={(e) => { e.preventDefault(); if (!v.nombre.trim()) return; if (trae) llegaInvitado(trae.id, v.nombre.trim()); alEntrar({ nombre: v.nombre.trim(), de, monto, forma: v.forma }); }}>
      <h2>Registrar visita</h2><label>Nombre<input autoFocus value={v.nombre} onChange={(e) => setV({ ...v, nombre: e.target.value })} autoComplete="off" /></label><label>Código de quien lo invitó, si trae uno<input value={v.codigo} onChange={(x) => setV({ ...v, codigo: x.target.value })} autoComplete="off" spellCheck={false} />{trae && <span className="sr-trae">Lo invitó {trae.nombre}. Su primera clase es gratis.</span>}</label>
      {hayAbierto && <div className="sr-ops">{[[false, 'Una clase'], [true, 'Gimnasio abierto']].map(([k, t]) => <button key={t} type="button" aria-pressed={v.abierto === k} onClick={() => setV({ ...v, abierto: k })}>{t}</button>)}</div>}
      {!gratis && <div className="sr-ops">{FORMAS.map((f) => <button key={f} type="button" aria-pressed={v.forma === f} onClick={() => setV({ ...v, forma: f })}>{f}</button>)}</div>}
      <div className="sr-junto"><button type="submit" disabled={!v.nombre.trim()}>{gratis ? 'Registrar, primera clase gratis' : `Cobrar ${pesos(monto)} y registrar`}</button><button type="button" className="claro" onClick={alCerrar}>Cancelar</button></div>
    </form>
  );
}

export default function Recepcion() {
  const s = useSeguimiento(); const t = useAhora(); const [busca, setBusca] = useState(''); const [quien, setQuien] = useState(null); const [mal, setMal] = useState(''); const [de, setDe] = useState('todas'); const [nueva, setNueva] = useState(false); const [callada, setCallada] = useState(enSilencio); const [vis, setVis] = useState(visitas); const [vende, setVende] = useState(false); const [vendido, setVendido] = useState(null); const reloj = useRef(0);
  const quienEs = (id) => socios(s).find((q) => q.id === id);
  const pasa = (texto) => {
    // el equipo registra su llegada y su salida con el mismo lector
    const suyo = /^EQUIPO.?/i.test(texto.trim()) && s.equipo.find((e) => e.id === texto.trim().replace(/^EQUIPO.?/i, '').toLowerCase()); if (suyo) { const l = s.llegadas[suyo.id]; const sale = l && (l.sale ?? null) === null; checa(suyo.id, t.min); setBusca(''); setNueva(false); setMal(''); setQuien({ id: suyo.id, n: (quien?.n || 0) + 1, equipo: suyo, sale }); sonar(sale ? 'sale' : 'entra', [5]); return; }
    const id = texto.trim().replace(/^SANTUARIO.?/i, '').toLowerCase(); const x = quienEs(id); setBusca(''); setNueva(false); setVende(false); setVendido(null); clearTimeout(reloj.current);
    if (!x) { setMal('Ese código no es de ningún cliente. Búscalo por su nombre.'); setQuien(null); sonar('no'); return; }
    const dentro = s.entradas.find((e) => e.id === x.id && e.sale === null); setMal(''); const sale = dentro && t.min - dentro.min >= 10; if (sale) saleDe(x.id); else if (!dentro) entra(x.id);
    setQuien({ id: x.id, n: (quien?.n || 0) + 1, sale }); sonar(sale ? 'sale' : debeYa(s, x.id) || (x.usa && x.usa[0] >= x.usa[1]) ? 'llama' : 'entra', [4]);
    reloj.current = setTimeout(() => setQuien((q) => (q?.id === x.id && !debeYa(s, x.id) && !porEntregar(s, x.id).length ? null : q)), 14000);
  };
  useLector(pasa); useEffect(() => () => clearTimeout(reloj.current), []);
  const halla = useMemo(() => { const n = busca.trim().toLowerCase(); return n.length < 2 ? [] : socios(s).filter((q) => q.nombre.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').includes(n.normalize('NFD').replace(/[̀-ͯ]/g, ''))).slice(0, 5); }, [busca, s]);
  const x = quien && (quien.visita || quienEs(quien.id)); const debe = !quien?.visita && debeYa(s, x?.id); const quieta = x && s.membresias[x.id]?.estado === 'pausa'; const deEllos = quien?.equipo; const usadas = x?.usa && x.usa[0] >= x.usa[1]; const suc = x && SUCURSALES[x.de]; const clase = suc?.clases && proxima(suc, t); const suya = x?.coach && sesion(s, x.id, t.dia); const pago = x && s.pagos[x.id];
  const filtra = (e) => e.q && (de === 'todas' || e.q.de === de); const todos = s.entradas.map((e) => ({ ...e, q: e.visita || quienEs(e.id) })).filter(filtra); const dentro = todos.filter((e) => e.sale === null); const salieron = todos.length - dentro.length;
  const clases = de === 'todas' ? null : proxima(SUCURSALES[de].clases ? SUCURSALES[de] : SUCURSALES.santuario, t); const enCurso = de !== 'todas' && SUCURSALES[de].clases && clasesDe(SUCURSALES[de], t.dia).find(([a, b]) => enMin(a) <= t.min && enMin(b) > t.min);
  const espera = porEntregar(s).filter((p) => de === 'todas' || p.quien.de === de); const llego = (v) => { ponVisita(v.cuando, 'vino'); const q = { id: v.cuando, nombre: v.nombre, plan: 'Visita', de: v.de }; entra(v.cuando, q); setQuien({ id: q.id, n: (quien?.n || 0) + 1, visita: q }); sonar('entra', [6]); };
  return (
    <div className="sr rn" data-de={de}>
      <section className="sr-lee">
        <header><div><h1>Entrada</h1><p>Pasa el código por el lector. Si alguien no lo trae, busca su nombre.</p></div>
          <div className="sr-util"><button type="button" aria-pressed={callada} onClick={() => { ponerSilencio(!callada); setCallada(!callada); }}>{callada ? <VolumeX size={19} /> : <Volume2 size={19} />}{callada ? 'Sin sonido' : 'Con sonido'}</button>{typeof document !== 'undefined' && document.documentElement.requestFullscreen && <button type="button" onClick={() => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {})}><Maximize size={18} />Pantalla completa</button>}</div></header>
        <div className="sr-busca"><Search size={21} /><input data-lector value={busca} onChange={(e) => { setBusca(e.target.value); setMal(''); }} onKeyDown={(e) => { if (e.key === 'Enter' && halla[0] && !/^SANTUARIO/i.test(busca)) pasa(`SANTUARIO:${halla[0].id}`); }} placeholder="Buscar por nombre" aria-label="Buscar por nombre" autoComplete="off" spellCheck={false} /><button type="button" onClick={() => { setNueva(true); setVende(false); setVendido(null); setQuien(null); }}><UserPlus size={19} />Registrar visita</button><button type="button" onClick={() => { setVende(true); setNueva(false); setVendido(null); setQuien(null); }}><ShoppingBag size={19} />Vender</button>
          {halla.length > 0 && <ul>{halla.map((q) => <li key={q.id}><button type="button" onClick={() => pasa(`SANTUARIO:${q.id}`)}><b>{q.nombre}</b><span>{q.plan}, {nom(q.de)}</span><em>{debeYa(s, q.id) ? 'Debe su mes' : s.membresias[q.id]?.estado === 'pausa' ? 'En pausa' : 'Al corriente'}</em></button></li>)}</ul>}</div>
        {mal && <p role="alert" className="sr-mal">{mal}</p>}
        {vende ? <Vender de={de === 'todas' ? 'elite' : de} alCerrar={() => setVende(false)} alVender={(v) => { setVende(false); setVendido(v); }} /> : vendido ? <article className="bien" aria-live="polite"><i className="st-tubo" /><h2>Vendido</h2><p>{vendido.nombre}</p><strong>{pesos(vendido.total)}</strong><p>{vendido.texto[0].toUpperCase() + vendido.texto.slice(1)}. Pagó con {vendido.forma.toLowerCase()}.</p></article>
          : nueva ? <Nueva de={de === 'todas' ? 'santuario' : de} alCerrar={() => setNueva(false)} alEntrar={(v) => { const id = `v${Date.now()}`; const q = { id, nombre: v.nombre, plan: 'Visita', de: v.de }; entra(id, q); if (v.monto) cobra(id, v.monto, v.forma); setNueva(false); setQuien({ id, n: (quien?.n || 0) + 1, visita: q }); sonar('entra', [6]); }} />
          : deEllos ? <article key={quien.n} className={quien.sale ? 'sale' : 'bien'} aria-live="polite"><i className="st-tubo" /><h2>{deEllos.nombre}</h2><p>{deEllos.puesto}, {nom(deEllos.de)}</p><strong>{quien.sale ? 'Hasta luego' : 'Buen turno'}</strong><p>{quien.sale ? 'Quedó registrada su salida.' : `Quedó registrada su llegada. Su turno acaba a las ${hora(deEllos.sale)}`}</p></article>
          : x ? (
            <article key={quien.n} className={quien.sale ? 'sale' : debe || usadas || quieta ? 'ojo' : 'bien'} aria-live="polite">
              <i className="st-tubo" /><h2>{x.nombre}</h2><p>{x.plan}, {nom(x.de)}</p>
              <strong>{quien.sale ? 'Hasta luego' : debe ? `Debe ${pesos(PRECIO[x.plan])}` : quieta ? 'En pausa' : usadas ? 'Ya usó sus clases' : 'Adelante'}</strong>
              <p>{quien.sale ? 'Quedó registrada su salida.' : debe ? (s.membresias[x.id].estado === 'rechazada' ? 'El banco rechazó su pago automático.' : `Su pago venció hace ${atraso(s, x.id)} días.`) : quieta ? 'Su membresía está en pausa. Al reactivarla recupera sus días.' : usadas ? `Lleva ${x.usa[0]} de ${x.usa[1]} clases esta semana. Puede pagar una visita de ${pesos(200)}.` : pago ? `Pagó ${pesos(pago.monto)} con ${pago.forma.toLowerCase()} a las ${pago.hora}.` : suya ? `Hoy le toca ${suya.titulo.toLowerCase()} con ${COACHES.find((q) => q.id === x.coach).nombre}.` : clase?.faltan === 0 ? `La próxima clase es a las ${hora(clase.clase[0])}.` : x.vence ? `Su plan vence en ${x.vence} días.` : 'Quedó registrada su entrada.'}</p>
              {porEntregar(s, x.id).map((p) => <div key={p.id} className="sr-pedido"><ShoppingBag size={22} /><p><b>Tiene un pedido por recoger</b>{nombraTodo(p)}. Ya está pagado.</p><button type="button" onClick={() => { entrega(p.id); sonar('entra', [5]); }}>Entregar</button></div>)}{!quien.sale && quieta && <div className="sr-cobro"><div><button type="button" onClick={() => { reactiva(x.id); sonar('entra', [5]); }}>Reactivar y pasar</button></div></div>}{!quien.sale && debe && <Cobro x={x} monto={PRECIO[x.plan]} />}{!quien.sale && !debe && usadas && !pago && <Cobro x={x} monto={200} />}
            </article>
          ) : <div className="sr-vacio"><h2>Lista para recibir</h2><p>{clases?.faltan === 0 ? `${nom(de)}: la próxima clase es a las ${hora(clases.clase[0])}.` : 'En cuanto pases un código, aquí sale quién es y si puede entrar.'}</p></div>}
        <div className="sr-prueba"><p>Códigos de prueba, para verla sin lector</p><div className="sr-pases">{['daniel', 'camila', 'renata', 'lucia'].map((id) => { const q = quienEs(id); return <button key={id} type="button" onClick={() => pasa(`SANTUARIO:${id}`)}><QRCodeSVG value={`SANTUARIO:${id}`} size={58} bgColor="#fff" fgColor="#0d0d0e" /><span><b>{q.nombre}</b>{debeYa(s, q.id) ? 'Debe su mes' : q.usa?.[0] >= q.usa?.[1] ? 'Ya usó sus clases' : 'Al corriente'}</span></button>; })}</div></div>
      </section>
      <aside>
        <div className="sr-suc">{[['todas', 'Todas'], ...TRES].map(([k, n]) => <button key={k} type="button" aria-pressed={de === k} onClick={() => setDe(k)}>{n}</button>)}</div>
        <header><h2>Adentro ahora</h2><strong>{dentro.length}</strong><p>{enCurso ? `Hay clase hasta las ${hora(enCurso[1])}. ` : ''}{t.min < 360 ? 'Hoy todavía no abren.' : salieron ? (salieron === 1 ? 'Hoy ya salió una persona.' : `Hoy ya salieron ${salieron} personas.`) : 'Nadie ha salido todavía.'}</p></header>
        <ul>{dentro.map((e) => <li key={e.id}><b>{e.q.nombre}</b><span>{e.q.plan}, {nom(e.q.de)}</span><time>{horaDe(e.min)}</time><button type="button" aria-label={`Registrar salida de ${e.q.nombre}`} onClick={() => { saleDe(e.id); sonar('sale', [4]); }}><LogOut size={17} /></button></li>)}{!dentro.length && <li className="nada">No hay nadie adentro.</li>}</ul>
        {espera.length > 0 && <><header><h2>Pedidos por entregar</h2><p>Los compraron en la app. Se entregan al pasar su código.</p></header><ul>{espera.map((p) => <li key={p.id}><b>{p.quien.nombre}</b><span>{nombraTodo(p)}, {nom(p.quien.de)}</span><button type="button" className="texto" onClick={() => { entrega(p.id); sonar('entra', [4]); }}>Entregar</button></li>)}</ul></>}
        <header><h2>Equipo en turno</h2><p>Registran su llegada con su código, en este mismo lector.</p></header>
        <ul>{s.equipo.filter((e) => (de === 'todas' || e.de === de) && andaEn(s, e, t).tono !== 'gris').sort((a, b) => ORDEN.indexOf(a.de) - ORDEN.indexOf(b.de)).map((e) => { const a = andaEn(s, e, t); return <li key={e.id}><b>{primero(e.nombre)}</b><span>{e.puesto}, {nom(e.de)}</span><time>{a.tono === 'mal' ? 'No ha llegado' : a.t.replace('Llegó a las ', '')}</time></li>; })}{!s.equipo.some((e) => (de === 'todas' || e.de === de) && andaEn(s, e, t).tono !== 'gris') && <li className="nada">Nadie en turno. <button type="button" onClick={() => pasa('EQUIPO:diego')}>Probar con el código de Diego</button></li>}</ul>
        <header><h2>Visitas agendadas</h2><p>Las que apartan en el sitio salen aquí.</p></header>
        <ul>{vis.filter((v) => de === 'todas' || v.de === de).slice(0, 6).map((v) => <li key={v.cuando}><b>{v.nombre}</b><span>{nom(v.de)}. {v.dia}{v.hora ? `, ${hora(v.hora)}` : ''}{v.plan ? `. Le interesa ${v.plan.toLowerCase()}` : ''}</span>{s.visitas[v.cuando] ? <time>Ya vino</time> : <button type="button" className="texto" onClick={() => llego(v)}>Ya llegó</button>}</li>)}{!vis.length && <li className="nada">Todavía no hay visitas. <button type="button" onClick={() => { apuntaVisita({ de: 'santuario', plan: '', dia: 'Hoy', hora: '18:30', nombre: 'Sofía Luna', cel: '2220000000', cuando: new Date().toISOString() }); setVis(visitas()); }}>Poner una de ejemplo</button></li>}</ul>
      </aside>
    </div>
  );
}
