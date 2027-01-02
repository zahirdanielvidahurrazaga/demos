import { useEffect, useMemo, useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { FileText, History, LogOut, Maximize, ReceiptText, Search, ShoppingBag, UserPlus, Volume2, VolumeX, Wallet, X } from 'lucide-react';
import { useLector } from '../../escuela/util';
import { enSilencio, ponerSilencio, sonar } from '../../escuela/puerta/sonido';
import { SUCURSALES, hora, pesos, visitasDe } from '../sucursales';
import { clasesDe, enMin, proxima, useAhora } from '../sitio/piezas';
import { COACHES, FORMAS, PRECIO } from './datos';
import { cobra, entra, horaDe, saleDe, socios, useSeguimiento } from './almacen';
import { QR_VISITA, agenda, cuando, pagaCita, ponCita } from './agenda';
import { arqueo } from './caja';
import { hoyK } from './dia';
import { sesion } from './cuentas';
import { historialDe } from './historial';
import { atraso, debe as debeYa, reactiva } from './membresia';
import { fichaDe, lugarDe, pendiente, porValidar, valida } from './registro';
import { andaEn, checa, primero } from './equipo';
import { entrega, llegaInvitado, nombraTodo, porEntregar, quienInvita, sub as suma } from './tienda';
import { mandaPapel } from './enviados';
import { docCarta, docRecibo } from '../papeles/docs';
import { VerPapel } from '../papeles/Papel';
import { VentanaAlta } from './direccion/Clientes';
import { FichaAparte } from './direccion/piezas';
import Caja from './Caja';
import Vender from './Vender';
import './direccion/direccion.css';
import './direccion/caras.css';
import './direccion/fina.css';
import './recepcion.css';

// RECEPCIÓN de una sucursal. Un lector de QR conectado por USB escribe el código solo, sin tocar nada antes. Nunca se usa la cámara. No hay cupos, así que aquí no se pasa lista: se ve quién entró, si va al corriente y a qué viene.
// El mismo lector sirve para todo: un cliente, una visita agendada (VISITA:), alguien del equipo (EQUIPO:) o a quién se le vende.
// Para cobrar tiene que estar abierta la caja de la sucursal (Caja.jsx). Inscribir usa los mismos pasos que el sitio y la app, y la ficha de cada cliente es la misma que ve Dirección, con su historial de entradas.
const TRES = [['elite', 'Elite'], ['santuario', 'Santuario'], ['cancun', 'Cancún']]; const nom = (k) => TRES.find((x) => x[0] === k)[1];

// para verla sin lector: alguien al corriente, alguien que debe y alguien con su carta por validar, de la misma sucursal
const PRUEBA = { elite: [['daniel', 'sofia', 'ines'], ['daniel', 'rodrigo', 'lorena']], santuario: [['camila', 'renata', 'andres'], ['camila', 'mateo', 'hugo']], cancun: [['paola', 'gael', 'ximena'], ['paola', 'gael', 'ximena']] };

const Cobro = ({ t, monto, caja, alCaja, alCobrar, de }) => (caja ? <div className="sr-cobro"><p>{t || `¿Cómo paga ${pesos(monto)}?`}</p><div>{FORMAS.map((f) => <button key={f} type="button" onClick={() => { alCobrar(f); sonar('entra', [5]); }}>{f}</button>)}</div></div> : <div className="sr-cobro"><p>Para cobrar, primero abre la caja de {lugarDe(de)}.</p><div><button type="button" onClick={alCaja}>Abrir la caja</button></div></div>);

function Nueva({ de, caja, alCaja, alCerrar, alEntrar }) {
  const s = useSeguimiento(); const tipos = visitasDe(de); const [v, setV] = useState({ nombre: '', cel: '', tipo: tipos[0].id, codigo: '' }); const trae = quienInvita(s, v.codigo); const tipo = tipos.find((x) => x.id === v.tipo); const monto = trae ? 0 : tipo.precio; const listo = v.nombre.trim().length > 2; const pon = (k) => (e) => setV({ ...v, [k]: e.target.value });
  const registra = (forma) => { if (!listo) return; if (trae) llegaInvitado(trae.id, v.nombre.trim()); const c = agenda({ nombre: v.nombre.trim(), cel: v.cel, de, tipo: tipo.id, que: tipo.nombre, k: hoyK(), hora: '', monto }); if (monto) pagaCita(c.id, forma); alEntrar(c); };
  return (
    <form className="sr-nueva" onSubmit={(e) => { e.preventDefault(); if (!monto) registra(); }}>
      <h2>Registrar una visita en {lugarDe(de)}</h2><p>Para quien llega sin haber agendado. Si ya agendó en el sitio, pasa su código por el lector.</p>
      <div className="sr-par"><label>Nombre<input autoFocus value={v.nombre} onChange={pon('nombre')} autoComplete="off" /></label><label>WhatsApp, para darle seguimiento<input value={v.cel} onChange={(e) => setV({ ...v, cel: e.target.value.replace(/\D/g, '').slice(0, 10) })} inputMode="tel" autoComplete="off" /></label></div>
      <ul className="sr-tipos">{tipos.map((x) => <li key={x.id}><button type="button" aria-pressed={v.tipo === x.id} onClick={() => setV({ ...v, tipo: x.id })}><b>{x.nombre}</b><em>{x.precio ? pesos(x.precio) : 'Gratis'}</em><span>{x.dice}</span></button></li>)}</ul>
      <label>Código de quien lo invitó, si trae uno<input value={v.codigo} onChange={pon('codigo')} autoComplete="off" spellCheck={false} />{trae && <span className="sr-trae">Lo invitó {trae.nombre}. Su primera clase es gratis.</span>}</label>
      {!listo ? <p className="sr-falta">Escribe su nombre para continuar.</p> : monto ? <Cobro t={`Cobrar ${pesos(monto)} y registrar su entrada. ¿Cómo paga?`} caja={caja} alCaja={alCaja} de={de} alCobrar={registra} /> : <div className="sr-junto"><button type="submit">Registrar su entrada, sin costo</button></div>}<button type="button" className="sq-liga" onClick={alCerrar}>Cancelar</button>
    </form>
  );
}

export default function Recepcion() {
  const s = useSeguimiento(); const t = useAhora(); const [de, setDe] = useState('elite'); const [busca, setBusca] = useState(''); const [quien, setQuien] = useState(null); const [mal, setMal] = useState(''); const [hace, setHace] = useState(''); const [comprador, setComprador] = useState(null); const [vendido, setVendido] = useState(null); const [callada, setCallada] = useState(enSilencio); const [ficha, setFicha] = useState(null); const [alta, setAlta] = useState(null); const [papel, setPapel] = useState(null); const reloj = useRef(0);
  const caja = s.caja[de].abierta; const quienEs = (id) => socios(s).find((q) => q.id === id); const abre = (k) => { setHace(k); setQuien(null); setVendido(null); setMal(''); setComprador(null); setBusca(''); }; const nueva = (x) => setQuien((q) => ({ ...x, n: (q?.n || 0) + 1 }));
  const pasa = (texto) => {
    const limpio = texto.trim(); const id = limpio.replace(/^SANTUARIO.?/i, '').toLowerCase(); setBusca('');
    // vendiendo, el código es de quien compra: no se registra su entrada
    if (hace === 'vender') { if (quienEs(id)) { setComprador(id); setMal(''); sonar('entra', [5]); } else { setMal('Ese código no es de un cliente.'); sonar('no'); } return; }
    clearTimeout(reloj.current); setHace(''); setVendido(null);
    const suyo = /^EQUIPO.?/i.test(limpio) && s.equipo.find((e) => e.id === limpio.replace(/^EQUIPO.?/i, '').toLowerCase()); if (suyo) { const l = s.llegadas[suyo.id]; const sale = l && (l.sale ?? null) === null; checa(suyo.id, t.min); setMal(''); nueva({ id: suyo.id, equipo: suyo, sale }); sonar(sale ? 'sale' : 'entra', [5]); return; }
    const cita = /^VISITA.?/i.test(limpio) && s.citas.find((c) => String(c.folio) === limpio.replace(/^VISITA.?/i, '')); if (cita) { setMal(''); nueva({ id: cita.id, cita: cita.id }); sonar(cita.estado === 'agendada' && (!cita.monto || cita.pago) ? 'entra' : 'llama', [5]); return; }
    const x = quienEs(id); if (!x) { setMal('Ese código no es de ningún cliente ni de una visita. Búscalo por su nombre.'); setQuien(null); sonar('no'); return; }
    // sin carta validada o sin su primer pago no entra: se ve qué falta y se resuelve aquí mismo
    const falta = pendiente(s, x.id); const dentro = s.entradas.find((e) => e.id === x.id && e.sale === null); setMal(''); const sale = dentro && t.min - dentro.min >= 10; if (sale) saleDe(x.id); else if (!dentro && !falta && !debeYa(s, x.id) && s.membresias[x.id]?.estado !== 'pausa' && !(x.usa && x.usa[0] >= x.usa[1] && !s.pagos[x.id])) entra(x.id, null, de); // con algo por resolver no se registra la entrada: se registra al pagar
    nueva({ id: x.id, sale }); sonar(sale ? 'sale' : falta || debeYa(s, x.id) || (x.usa && x.usa[0] >= x.usa[1]) ? 'llama' : 'entra', [4]);
  };
  useLector(pasa); useEffect(() => () => clearTimeout(reloj.current), []);
  const halla = useMemo(() => { const limpia = (q) => q.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); const n = limpia(busca.trim()); return n.length < 2 ? [] : socios(s).filter((q) => limpia(q.nombre).includes(n)).sort((a, b) => (b.de === de) - (a.de === de)).slice(0, 5); }, [busca, s, de]);
  const cita = quien?.cita && s.citas.find((c) => c.id === quien.cita); const x = quien && !cita && !quien.equipo && quienEs(quien.id); const falta = x && pendiente(s, x.id); const debe = x && !falta && debeYa(s, x.id); const quieta = x && s.membresias[x.id]?.estado === 'pausa'; const usadas = x?.usa && x.usa[0] >= x.usa[1]; const suc = x && SUCURSALES[x.de]; const clase = suc?.clases && proxima(suc, t); const suya = x?.coach && COACHES.some((q) => q.id === x.coach) && s.semanas[x.id] && sesion(s, x.id, t.dia); const pago = x && s.pagos[x.id]; const h = x && historialDe(s, x);
  const todos = s.entradas.map((e) => ({ ...e, q: e.visita || quienEs(e.id) })).filter((e) => e.q && (e.en || e.q.de) === de); const dentro = todos.filter((e) => e.sale === null); const salieron = todos.length - dentro.length; const clases = proxima(SUCURSALES[de].clases ? SUCURSALES[de] : SUCURSALES.santuario, t); const enCurso = SUCURSALES[de].clases && clasesDe(SUCURSALES[de], t.dia).find(([a, b]) => enMin(a) <= t.min && enMin(b) > t.min);
  const espera = porEntregar(s).filter((p) => p.quien.de === de); const vis = s.citas.filter((c) => c.estado === 'agendada' && c.de === de).sort((a, b) => (a.k < b.k ? -1 : 1)); const revisar = porValidar(s, [de]); const pasaVisita = (c) => { ponCita(c.id, 'vino'); entra(c.id, { id: c.id, nombre: c.nombre, plan: c.que, de: c.de }); sonar('entra', [6]); };
  const verCarta = (sol) => setPapel({ doc: docCarta({ ...sol, k: sol.k }), id: `carta-${sol.socio}`, sol }); const ticket = (id) => { const p = s.tienda.pedidos.find((q) => q.id === id); const f = quienEs(p.quien.id) && fichaDe(s, quienEs(p.quien.id)); return { id: `t${id}`, correo: f?.correo, cel: f?.cel, doc: docRecibo({ folio: id, nombre: p.quien.nombre, de, k: p.k, hora: p.hora, lineas: [...p.lineas.map((l) => [nombraTodo({ lineas: [l] }), suma([l])]), ...(p.menos ? [[`Cupón ${p.cupon}`, -p.menos]] : []), ...(p.saldo ? [['Saldo a favor', -p.saldo]] : [])], total: p.total, forma: p.forma }) }; };
  const prueba = PRUEBA[de][hace === 'vender' ? 1 : 0]; const citaDe = vis[0];
  return (
    <>
      {alta && <VentanaAlta arranca={alta} origen="recepcion" alCerrar={() => setAlta(null)} alListo={(id) => { setAlta(null); setHace(''); nueva({ id }); }} />}{papel && <VerPapel doc={papel.doc} correo={papel.correo} cel={papel.cel} alCerrar={() => setPapel(null)} alMandar={(por) => mandaPapel(papel.id, por)}>{papel.sol && <div><button type="button" onClick={() => { valida(papel.sol.id, 'Recepción'); setPapel(null); sonar('entra', [5]); }}>Validar la carta</button></div>}</VerPapel>}
      {ficha && <FichaAparte key={ficha} s={s} id={ficha} quien="Recepción" alCerrar={() => setFicha(null)} />}
      <div className="sr rn" data-de={de}>
      <section className="sr-lee">
        <header><div><h1>Recepción de {lugarDe(de)}</h1><p>Pasa el código por el lector. Si alguien no lo trae, busca su nombre.</p></div>
          <div className="sr-util"><button type="button" aria-pressed={callada} aria-label={callada ? 'Activar el sonido' : 'Quitar el sonido'} onClick={() => { ponerSilencio(!callada); setCallada(!callada); }}>{callada ? <VolumeX size={19} /> : <Volume2 size={19} />}</button>{typeof document !== 'undefined' && document.documentElement.requestFullscreen && <button type="button" aria-label="Pantalla completa" onClick={() => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {})}><Maximize size={18} /></button>}<button type="button" className={caja ? 'si' : 'no'} aria-pressed={hace === 'caja'} onClick={() => abre('caja')}><Wallet size={19} />{caja ? 'Caja abierta' : 'Abrir la caja'}</button></div></header>
        <div className="sr-busca"><Search size={21} /><input data-lector value={busca} onChange={(e) => { setBusca(e.target.value); setMal(''); }} onKeyDown={(e) => { if (e.key === 'Enter' && halla[0] && !/^(SANTUARIO|VISITA|EQUIPO)/i.test(busca)) pasa(`SANTUARIO:${halla[0].id}`); }} placeholder="Buscar por nombre" aria-label="Buscar por nombre" autoComplete="off" spellCheck={false} />
          {halla.length > 0 && <ul>{halla.map((q) => <li key={q.id}><button type="button" onClick={() => pasa(`SANTUARIO:${q.id}`)}><b>{q.nombre}</b><span>{s.membresias[q.id].plan}, {nom(q.de)}</span><em>{pendiente(s, q.id)?.t || (debeYa(s, q.id) ? 'Debe su mes' : s.membresias[q.id]?.estado === 'pausa' ? 'En pausa' : 'Al corriente')}</em></button></li>)}</ul>}</div>
        <nav className="sr-hace" aria-label="Qué quieres hacer"><button type="button" aria-pressed={hace === 'visita'} onClick={() => abre('visita')}><UserPlus size={19} />Registrar visita</button><button type="button" onClick={() => { abre(''); setAlta({ de }); }}><FileText size={19} />Inscribir</button><button type="button" aria-pressed={hace === 'vender'} onClick={() => abre('vender')}><ShoppingBag size={19} />Vender</button></nav>
        {mal && <p role="alert" className="sr-mal">{mal}</p>}
        {hace === 'caja' ? <Caja key={de} s={s} de={de} alCerrar={() => abre('')} /> : hace === 'vender' ? <Vender key={de} de={de} lugar={lugarDe(de)} comprador={comprador} alQuitar={() => setComprador(null)} caja={!!caja} alCaja={() => abre('caja')} alCerrar={() => abre('')} alVender={(v) => { abre(''); setVendido(v); }} />
          : vendido ? <article className="bien" aria-live="polite"><i className="st-tubo" /><h2>Venta registrada</h2><p>{vendido.nombre}</p><strong>{pesos(vendido.total)}</strong><p>{vendido.texto[0].toUpperCase() + vendido.texto.slice(1)}. Pagó con {vendido.forma.toLowerCase()} en {lugarDe(de)}.</p><div className="sr-mas"><button type="button" onClick={() => setPapel(ticket(vendido.id))}><ReceiptText size={18} />Ver y enviar comprobante</button><button type="button" onClick={() => abre('vender')}><ShoppingBag size={18} />Otra venta</button></div></article>
          : hace === 'visita' ? <Nueva key={de} de={de} caja={!!caja} alCaja={() => abre('caja')} alCerrar={() => abre('')} alEntrar={(c) => { pasaVisita(c); setHace(''); nueva({ id: c.id, cita: c.id }); }} />
          : quien?.equipo ? <article key={quien.n} className={quien.sale ? 'sale' : 'bien'} aria-live="polite"><i className="st-tubo" /><h2>{quien.equipo.nombre}</h2><p>{quien.equipo.puesto}, {nom(quien.equipo.de)}</p><strong>{quien.sale ? 'Hasta luego' : 'Buen turno'}</strong><p>{quien.sale ? 'Quedó registrada su salida.' : `Quedó registrada su llegada. Su turno termina a las ${hora(quien.equipo.sale)}`}</p></article>
          : cita ? (
            <article key={quien.n} className={cita.estado === 'vino' ? 'bien' : 'ojo'} aria-live="polite"><i className="st-tubo" /><h2>{cita.nombre}</h2><p>Visita, folio {cita.folio}. {cita.que} en {lugarDe(cita.de)}</p><strong>{cita.estado === 'quedó' ? 'Ya se inscribió' : cita.estado === 'vino' ? 'Adelante' : cita.monto && !cita.pago ? `Paga ${pesos(cita.monto)}` : 'Visita confirmada'}</strong>
              <p>{cuando(cita)} {cita.monto ? (cita.pago ? `Pagó ${pesos(cita.monto)} con ${cita.pago.toLowerCase()}.` : 'Su visita está apartada y paga al llegar.') : 'Su visita no tiene costo.'}{cita.plan ? ` Le interesa ${cita.plan.toLowerCase()}.` : ''}</p>
              {cita.estado === 'agendada' && (cita.monto && !cita.pago ? <Cobro monto={cita.monto} caja={!!s.caja[cita.de].abierta} de={cita.de} alCaja={() => { setDe(cita.de); abre('caja'); }} alCobrar={(f) => { pagaCita(cita.id, f); pasaVisita(cita); }} /> : <div className="sr-cobro"><div><button type="button" onClick={() => pasaVisita(cita)}>Registrar su entrada</button></div></div>)}
              {cita.estado === 'vino' && <div className="sr-mas"><button type="button" onClick={() => setAlta({ de: cita.de, plan: cita.plan, nombre: cita.nombre, correo: cita.correo, cel: cita.cel, cita: cita.id })}><FileText size={18} />Inscribir a {primero(cita.nombre)}</button></div>}</article>
          ) : x ? (
            <article key={quien.n} className={quien.sale ? 'sale' : falta || debe || usadas || quieta ? 'ojo' : 'bien'} aria-live="polite">
              <i className="st-tubo" /><h2>{x.nombre}</h2><p>{s.membresias[x.id].plan}, {nom(x.de)}{x.de !== de ? '. Su plan es de otra sucursal' : ''}</p>
              <strong>{quien.sale ? 'Hasta luego' : falta ? (falta.que === 'pago' ? `Paga ${pesos(falta.monto)}` : 'Carta responsiva') : debe ? `Debe ${pesos(PRECIO[s.membresias[x.id].plan])}` : quieta ? 'En pausa' : usadas ? 'Ya usó sus clases' : 'Adelante'}</strong>
              <p>{quien.sale ? 'Quedó registrada su salida.' : falta ? (falta.que === 'pago' ? 'Ya está inscrito. Su pase se activa al hacer su primer pago.' : falta.que === 'revision' ? 'Ya la firmó. Revísala y valídala para que pueda entrar.' : 'Todavía no la firma. Puede firmarla aquí, en su ficha.') : debe ? (s.membresias[x.id].estado === 'rechazada' ? 'El banco rechazó su pago automático. Su entrada se registra al pagar.' : `Su pago venció hace ${atraso(s, x.id)} días. Su entrada se registra al pagar.`) : quieta ? 'Su membresía está en pausa. Al reactivarla recupera sus días.' : usadas ? `Esta semana usó ${h.semana} de ${h.tope || x.usa[1]} clases. Puede pagar una visita de ${pesos(visitasDe(x.de)[0].precio)}.` : pago ? `Pagó ${pesos(pago.monto)} con ${pago.forma.toLowerCase()} a las ${pago.hora}` : suya ? `Hoy le toca ${suya.titulo.toLowerCase()} con ${COACHES.find((q) => q.id === x.coach).nombre}.` : clase?.faltan === 0 ? `La próxima clase es a las ${hora(clase.clase[0])}` : 'Quedó registrada su entrada.'}</p>
              {porEntregar(s, x.id).map((p) => <div key={p.id} className="sr-pedido"><ShoppingBag size={22} /><p><b>Tiene un pedido por recoger</b>{nombraTodo(p)}. {p.debe ? `Falta cobrar ${pesos(p.total)}.` : 'Ya está pagado.'}</p>{p.debe ? <span className="sr-cobra">{['Efectivo', 'Tarjeta'].map((f) => <button key={f} type="button" onClick={() => { entrega(p.id, f); sonar('entra', [5]); }}>{f}</button>)}</span> : <button type="button" onClick={() => { entrega(p.id); sonar('entra', [5]); }}>Entregar</button>}</div>)}
              {!quien.sale && falta?.que === 'revision' && <div className="sr-cobro"><div><button type="button" onClick={() => verCarta(falta.sol)}>Revisar y validar</button></div></div>}{!quien.sale && falta?.que === 'pago' && <Cobro monto={falta.monto} caja={!!caja} de={de} alCaja={() => abre('caja')} alCobrar={(f) => { cobra(x.id, falta.monto, f, 'recepción', f, de); if (!s.solicitudes.some((q) => q.socio === x.id && q.estado !== 'validada')) entra(x.id, null, de); }} />}{!quien.sale && falta && ['firma', 'corregir'].includes(falta.que) && <div className="sr-cobro"><div><button type="button" onClick={() => setFicha(x.id)}>Abrir su ficha para firmar</button></div></div>}
              {!quien.sale && quieta && <div className="sr-cobro"><div><button type="button" onClick={() => { reactiva(x.id); entra(x.id, null, de); sonar('entra', [5]); }}>Reactivar y registrar su entrada</button></div></div>}{!quien.sale && debe && <Cobro monto={PRECIO[s.membresias[x.id].plan]} caja={!!caja} de={de} alCaja={() => abre('caja')} alCobrar={(f) => { cobra(x.id, PRECIO[s.membresias[x.id].plan], f, 'recepción', f, de); entra(x.id, null, de); }} />}{!quien.sale && !debe && !falta && usadas && !pago && <Cobro monto={visitasDe(x.de)[0].precio} caja={!!caja} de={de} alCaja={() => abre('caja')} alCobrar={(f) => { cobra(x.id, visitasDe(x.de)[0].precio, f, 'recepción', f, de); entra(x.id, null, de); }} />}{!quien.sale && !falta && !debe && !quieta && !(usadas && !pago) && !s.entradas.some((q) => q.id === x.id && q.sale === null) && <div className="sr-cobro"><div><button type="button" onClick={() => { entra(x.id, null, de); sonar('entra', [5]); }}>Registrar su entrada</button></div></div>}
              <div className="sr-mas"><button type="button" onClick={() => setFicha(x.id)}><History size={18} />Ver ficha e historial</button></div>
            </article>
          ) : <div className="sr-vacio"><h2>Lista para recibir</h2><p>{caja ? (clases?.faltan === 0 ? `La próxima clase en ${nom(de)} es a las ${hora(clases.clase[0])}` : 'En cuanto pases un código, aquí aparece quién es y si puede entrar.') : 'La caja está cerrada. Ábrela para poder cobrar.'}</p></div>}
        <div className="sr-prueba"><p>Códigos de prueba, para verla sin lector</p><div className="sr-pases">{prueba.map((id) => { const q = quienEs(id); return q && <button key={id} type="button" onClick={() => pasa(`SANTUARIO:${id}`)}><QRCodeSVG value={`SANTUARIO:${id}`} size={58} bgColor="#fff" fgColor="#0d0d0e" /><span><b>{q.nombre}</b>{pendiente(s, q.id) ? 'Carta por validar' : debeYa(s, q.id) ? 'Debe su mes' : 'Al corriente'}</span></button>; })}{hace !== 'vender' && citaDe && <button type="button" onClick={() => pasa(QR_VISITA(citaDe))}><QRCodeSVG value={QR_VISITA(citaDe)} size={58} bgColor="#fff" fgColor="#0d0d0e" /><span><b>{citaDe.nombre}</b>Visita agendada</span></button>}</div></div>
      </section>
      <aside>
        <div className="sr-suc" role="group" aria-label="Sucursal">{TRES.map(([k, n]) => <button key={k} type="button" aria-pressed={de === k} onClick={() => { setDe(k); if (['caja', 'vender', 'visita'].includes(hace)) abre(hace); }}>{n}</button>)}</div>
        <header><h2>Adentro ahora</h2><strong>{dentro.length}</strong><p>En {lugarDe(de)}. {enCurso ? `Hay clase hasta las ${hora(enCurso[1])} ` : ''}{t.min < 360 ? 'Hoy todavía no abren.' : salieron ? (salieron === 1 ? 'Hoy ya salió una persona.' : `Hoy ya salieron ${salieron} personas.`) : 'Nadie ha salido todavía.'}</p></header>
        <ul>{dentro.map((e) => <li key={e.id}><b>{e.q.nombre}</b><span>{e.q.plan}</span><time>{horaDe(e.min)}</time><button type="button" aria-label={`Registrar salida de ${e.q.nombre}`} onClick={() => { saleDe(e.id); sonar('sale', [4]); }}><LogOut size={17} /></button></li>)}{!dentro.length && <li className="nada">No hay nadie adentro.</li>}</ul>
        {caja && <><header><h2>Caja de hoy</h2><p>{caja.quien}, desde las {caja.hora} Cobrado en recepción: <b>{pesos(arqueo(s, socios(s), de).cobrado)}</b></p></header><button type="button" className="sr-ancho" onClick={() => abre('caja')}>Ver la caja y el corte</button></>}
        {revisar.length > 0 && <><header><h2>Cartas por validar</h2><p>Se inscribieron y ya firmaron. Al validarlas pueden entrar.</p></header><ul>{revisar.map((q) => <li key={q.id}><b>{q.nombre}</b><span>{q.plan}</span><button type="button" className="texto" onClick={() => verCarta(q)}>Revisar</button></li>)}</ul></>}
        {espera.length > 0 && <><header><h2>Pedidos por entregar</h2><p>Los compraron en la app. Se entregan al pasar su código.</p></header><ul>{espera.map((p) => <li key={p.id}><b>{p.quien.nombre}</b><span>{nombraTodo(p)}{p.debe ? `. Falta cobrar ${pesos(p.total)}` : ''}</span><button type="button" className="texto" onClick={() => { entrega(p.id); sonar('entra', [4]); }}>{p.debe ? 'Cobrar y entregar' : 'Entregar'}</button></li>)}</ul></>}
        <header><h2>Visitas agendadas</h2><p>Las que apartan en el sitio para {lugarDe(de)}.</p></header>
        <ul>{vis.slice(0, 6).map((v) => <li key={v.id}><b>{v.nombre}</b><span>{cuando(v)} {v.que}</span><button type="button" className="texto" onClick={() => pasa(QR_VISITA(v))}>Recibir</button></li>)}{!vis.length && <li className="nada">Todavía no hay visitas.</li>}</ul>
        <header><h2>Equipo en turno</h2><p>Registran su llegada con su código, en este mismo lector.</p></header>
        <ul>{s.equipo.filter((e) => e.de === de && andaEn(s, e, t).tono !== 'gris').map((e) => { const a = andaEn(s, e, t); return <li key={e.id}><b>{primero(e.nombre)}</b><span>{e.puesto}</span><time>{a.tono === 'mal' ? 'No ha llegado' : a.t.replace('Llegó a las ', '')}</time></li>; })}{!s.equipo.some((e) => e.de === de && andaEn(s, e, t).tono !== 'gris') && <li className="nada">Nadie en turno. <button type="button" onClick={() => pasa(`EQUIPO:${s.equipo.find((e) => e.de === de)?.id}`)}>Probar con el código de {primero(s.equipo.find((e) => e.de === de)?.nombre || '')}</button></li>}</ul>
      </aside>
      </div>
    </>
  );
}
