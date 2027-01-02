import { useState } from 'react';
import { ArrowDown, ArrowUp, FileText, LockKeyhole, Minus, Plus, X } from 'lucide-react';
import { pesos } from '../sucursales';
import { BILLETES, MONEDAS, abreCaja, arqueo, cierraCaja, mueveCaja } from './caja';
import { dice, hoyK } from './dia';
import { lugarDe } from './registro';
import { mandaPapel } from './enviados';
import { socios } from './almacen';
import { docCorte } from '../papeles/docs';
import { VerPapel } from '../papeles/Papel';
import './caja.css';

// LA CAJA de una sucursal, en Recepción. El recorrido que ya usamos en pilates: se abre contando el fondo, se cobra, se apunta lo que entra y sale en efectivo y se cierra contando otra vez. Al cerrar se cuenta ANTES de ver cuánto debería haber, para que el corte sea honesto.
const suma = (n) => Object.entries(n).reduce((a, [v, c]) => a + Number(v) * (Number(c) || 0), 0);
// reparte una cantidad en billetes, para el botón de ejemplo
const reparte = (t) => { const n = {}; let q = t; [...BILLETES, ...MONEDAS].forEach((v, i) => { const c = i === 0 && q >= 2000 ? Math.floor(q / v) - 1 : Math.floor(q / v); if (c > 0) { n[v] = c; q -= c * v; } }); return n; };

function Contar({ n, pon }) {
  const toca = (v, c) => pon({ ...n, [v]: Math.max(0, c) });
  return (
    <div className="cj-cuenta">{[['Billetes', BILLETES], ['Monedas', MONEDAS]].map(([t, l]) => <fieldset key={t}><legend>{t}</legend>{l.map((v) => <div key={v}><b>{pesos(v)}</b><button type="button" aria-label={`Uno menos de ${pesos(v)}`} onClick={() => toca(v, (Number(n[v]) || 0) - 1)}><Minus size={16} /></button><input inputMode="numeric" aria-label={`Cuántos de ${pesos(v)}`} value={n[v] || ''} placeholder="0" onChange={(e) => toca(v, Number(e.target.value.replace(/\D/g, '').slice(0, 3)))} /><button type="button" aria-label={`Uno más de ${pesos(v)}`} onClick={() => toca(v, (Number(n[v]) || 0) + 1)}><Plus size={16} /></button><span>{n[v] ? pesos(v * n[v]) : ''}</span></div>)}</fieldset>)}</div>
  );
}

export default function Caja({ s, de, alCerrar }) {
  const c = s.caja[de]; const lista = socios(s); const a = arqueo(s, lista, de); const gente = s.equipo.filter((e) => e.de === de && e.permisos.includes('cobrar')); const [quien, setQuien] = useState(gente[0]?.nombre || 'Dirección'); const [paso, setPaso] = useState('ver'); const [n, setN] = useState({}); const [mov, setMov] = useState(null); const [nota, setNota] = useState(''); const [ve, setVe] = useState(null); const [hecho, setHecho] = useState(null); const total = suma(n); const dif = total - a.esperado; const ayer = c.cortes[0];
  const cab = (t, p) => <header><div><h2>{t}</h2><p>{p}</p></div><button type="button" aria-label="Cerrar" onClick={alCerrar}><X size={22} /></button></header>;
  const papel = ve && <VerPapel doc={docCorte(ve, de)} alCerrar={() => setVe(null)} correo="direccion@ejemplo.mx" alMandar={(por) => mandaPapel(ve.id, por)} />;
  const cortes = <section className="cj-cortes"><h3>Cortes anteriores de {lugarDe(de)}</h3><ul>{c.cortes.slice(0, 5).map((x) => <li key={x.id}><b>{x.k === hoyK() ? 'Hoy' : dice(x.k)}</b><span>{x.quien}. Cobró {pesos(x.efectivo + x.tarjeta + x.transferencia)}</span><em className={x.diferencia ? 'mal' : 'bien'}>{x.diferencia ? `${x.diferencia > 0 ? 'Sobraron' : 'Faltaron'} ${pesos(Math.abs(x.diferencia))}` : 'Cuadró'}</em><button type="button" onClick={() => setVe(x)}><FileText size={17} />Ver corte</button></li>)}</ul></section>;
  if (hecho) { const x = c.cortes.find((q) => q.id === hecho); return <div className="cj">{papel}{cab('Caja cerrada', `${lugarDe(de)}. ${x.quien} cerró a las ${x.cierra}.`)}<div className={`cj-sale ${x.diferencia ? 'ojo' : 'bien'}`}><strong>{x.diferencia ? `${x.diferencia > 0 ? 'Sobran' : 'Faltan'} ${pesos(Math.abs(x.diferencia))}` : 'La caja cuadró'}</strong><p>Se contaron {pesos(x.contado)} en efectivo y debía haber {pesos(x.esperado)}. El corte ya lo puede ver Dirección.</p></div><div className="sr-junto"><button type="button" onClick={() => setVe(x)}>Ver y enviar el corte</button><button type="button" className="claro" onClick={alCerrar}>Terminar</button></div></div>; }
  if (!c.abierta) return (
    <div className="cj">{papel}{cab('Abrir la caja', `${lugarDe(de)}. Cuenta el efectivo con el que empiezas el día. Sin caja abierta no se puede cobrar.`)}
      <div className="sr-ops">{gente.map((e) => <button key={e.id} type="button" aria-pressed={quien === e.nombre} onClick={() => setQuien(e.nombre)}>{e.nombre}</button>)}</div><Contar n={n} pon={setN} />
      <div className="cj-total"><p>Fondo inicial<strong>{pesos(total)}</strong></p>{ayer && <button type="button" className="sq-liga" onClick={() => setN(reparte(ayer.fondo))}>Usar el fondo de ayer, {pesos(ayer.fondo)}</button>}</div><div className="sr-junto"><button type="button" disabled={!total} onClick={() => { abreCaja(de, quien, total); setN({}); }}>Abrir la caja con {pesos(total)}</button></div>{cortes}</div>
  );
  if (paso === 'cuenta') return (
    <div className="cj">{cab('Cerrar la caja', `Paso 1 de 2. Cuenta todo el efectivo que hay en la caja de ${lugarDe(de)}, incluido el fondo.`)}<Contar n={n} pon={setN} />
      <div className="cj-total"><p>Contaste<strong>{pesos(total)}</strong></p><button type="button" className="sq-liga" onClick={() => setN(reparte(a.esperado))}>Usar un conteo de ejemplo</button></div><div className="sr-junto"><button type="button" disabled={!total} onClick={() => setPaso('compara')}>Continuar</button><button type="button" className="claro" onClick={() => { setPaso('ver'); setN({}); }}>Regresar</button></div></div>
  );
  if (paso === 'compara') return (
    <div className="cj">{cab('Cerrar la caja', 'Paso 2 de 2. Compara lo que contaste con lo que debería haber.')}
      <dl className="cj-compara"><div><dt>Fondo inicial</dt><dd>{pesos(a.fondo)}</dd></div><div><dt>Cobros en efectivo</dt><dd>+{pesos(a.efectivo)}</dd></div><div><dt>Entradas de efectivo</dt><dd>+{pesos(a.entradas)}</dd></div><div><dt>Salidas de efectivo</dt><dd>-{pesos(a.salidas)}</dd></div><div className="t"><dt>Debería haber</dt><dd>{pesos(a.esperado)}</dd></div><div className="t"><dt>Contaste</dt><dd>{pesos(total)}</dd></div></dl>
      <div className={`cj-sale ${dif ? 'ojo' : 'bien'}`}><strong>{dif ? `${dif > 0 ? 'Sobran' : 'Faltan'} ${pesos(Math.abs(dif))}` : 'Cuadra'}</strong><p>{dif ? 'Vuelve a contar o escribe qué pasó. Dirección lo ve en el corte.' : 'El efectivo coincide con lo cobrado.'}</p></div>{dif !== 0 && <textarea rows={2} value={nota} onChange={(e) => setNota(e.target.value)} placeholder="Qué pasó" aria-label="Nota del corte" />}
      <div className="sr-junto"><button type="button" disabled={dif !== 0 && !nota.trim()} onClick={() => { setHecho(cierraCaja(de, a, total, nota.trim())); setPaso('ver'); setN({}); setNota(''); }}><LockKeyhole size={17} />Cerrar la caja</button><button type="button" className="claro" onClick={() => setPaso('cuenta')}>Contar otra vez</button></div></div>
  );
  return (
    <div className="cj">{papel}{cab('Caja abierta', `${lugarDe(de)}. ${c.abierta.quien} la abrió ${c.abierta.k === hoyK() ? 'hoy' : 'ayer'} a las ${c.abierta.hora} con ${pesos(c.abierta.fondo)} de fondo.`)}
      <ul className="cj-sumas"><li><span>Cobrado hoy en recepción</span><strong>{pesos(a.cobrado)}</strong></li><li><span>Efectivo</span><b>{pesos(a.efectivo)}</b></li><li><span>Tarjeta</span><b>{pesos(a.tarjeta)}</b></li><li><span>Transferencia</span><b>{pesos(a.transferencia)}</b></li></ul>
      <div className="cj-dos"><section><h3>Cobros de hoy</h3><ul>{a.aqui.map((p) => <li key={p.id}><b>{p.q.nombre}</b><span>{p.forma}, {p.hora}</span><em>{pesos(p.monto)}</em></li>)}{!a.aqui.length && <li className="nada">Todavía no hay cobros en esta caja.</li>}</ul></section>
        <section><h3>Entradas y salidas de efectivo</h3><ul>{c.abierta.movs.map((m) => <li key={m.id}><b>{m.nota}</b><span>{m.tipo === 'entrada' ? 'Entrada' : 'Salida'}, {m.hora}</span><em>{m.tipo === 'entrada' ? '+' : '-'}{pesos(m.monto)}</em></li>)}{!c.abierta.movs.length && !mov && <li className="nada">Por ejemplo, cambio que se trae o un garrafón que se paga.</li>}</ul>
          {mov ? <form onSubmit={(e) => { e.preventDefault(); if (!mov.monto || !mov.nota.trim()) return; mueveCaja(de, mov.tipo, Number(mov.monto), mov.nota.trim()); setMov(null); }}><input autoFocus inputMode="numeric" placeholder="Cantidad" aria-label="Cantidad" value={mov.monto} onChange={(e) => setMov({ ...mov, monto: e.target.value.replace(/\D/g, '').slice(0, 5) })} /><input placeholder="Para qué" aria-label="Para qué" value={mov.nota} onChange={(e) => setMov({ ...mov, nota: e.target.value })} /><div className="sr-junto"><button type="submit" disabled={!mov.monto || !mov.nota.trim()}>Guardar {mov.tipo}</button><button type="button" className="claro" onClick={() => setMov(null)}>Cancelar</button></div></form>
            : <div className="sr-ops"><button type="button" onClick={() => setMov({ tipo: 'entrada', monto: '', nota: '' })}><ArrowDown size={16} />Entró efectivo</button><button type="button" onClick={() => setMov({ tipo: 'salida', monto: '', nota: '' })}><ArrowUp size={16} />Salió efectivo</button></div>}</section></div>
      <div className="sr-junto"><button type="button" onClick={() => { setN({}); setPaso('cuenta'); }}>Cerrar la caja y hacer el corte</button></div>{cortes}</div>
  );
}
