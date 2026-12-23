import { useState } from 'react';
import { ChevronRight, LogOut } from 'lucide-react';
import { CANJES, NIVELES, RETOS, canjear, codigosDe, cuponesDe, fechaCorta, misEsperas, nochePorId, obrasDe, pesos, posicionEspera, puntosDe, salir, yaPaso } from '../datos';
import { mayus } from '../centro/cuentas';
import { KAIZEN, KaizenWordmark } from '../../kaizen/marca';
import { Flama } from '../marca';
import { Cuadro, Obra } from '../piezas';
import { origenDe, useApp, useCerrar } from './contexto';
import { isla, toque } from './nativo';
import { Interruptor, Seccion, Vista } from './partes';

// ── YO: tu flama, lo que puedes pedir con puntos, tus noches y tus avisos ───
const AVISOS = [['lugar', 'Se liberó un lugar', 'Te lo guardamos 2 horas'], ['preventa', 'Preventas', 'Antes que en Instagram'], ['mesa', 'Tu mesa', 'Cuando alguien paga su parte o sale tu pedido'], ['fotos', 'Fotos de tu noche', 'Cuando alguien sube una']];

export default function Yo({ on, alRodar }) {
  const { e, c, f, abrir, hoja, avisos, setAvisos } = useApp(); const p = puntosDe(c);
  const cupones = cuponesDe(c); const saldos = codigosDe(e); const obras = obrasDe(e, c); const esperas = misEsperas(e).filter((x) => x.estado === 'espera');
  const van = { neon: obras.some((o) => o.tipo === 'neon') ? 1 : 0, cinco: Math.min(5, obras.length), temporada: Math.min(3, obras.filter((o) => o.tipo === 'taller').length), invita: 0 };
  const noches = f.todas.filter(({ n }) => !yaPaso(n));
  return (
    <Vista on={on} alRodar={alRodar} clase="yo" chico={`Contigo desde ${obras.length ? new Date(`${obras.at(-1).fecha}T12:00`).toLocaleDateString('es-MX', { month: 'long', year: 'numeric' }) : 'hoy'}`} titulo={c.nombre}>
      <article className={`ap-flama n-${p.nivel.id}`} style={{ '--p': Math.min(1, (NIVELES.findIndex((x) => x.id === p.nivel.id) + p.avance) / (NIVELES.length - 1)) }}>
        <span className="lumbre"><Flama alto={112} /></span>
        <div><p>{p.nivel.nombre}</p><b>{p.saldo.toLocaleString('es-MX')}</b><small>puntos</small></div>
        <ol>{NIVELES.map((x) => <li key={x.id} className={x.id === p.nivel.id ? 'on' : p.ganados >= x.desde ? 'ya' : ''}>{x.nombre}</li>)}</ol>
        <span className="barra"><i /></span>
        {p.sig && <p className="falta">Te faltan {(p.sig.desde - p.ganados).toLocaleString('es-MX')} para {p.sig.nombre}: {p.sig.beneficios[1].toLowerCase()}</p>}
      </article>

      {(cupones.length > 0 || saldos.length > 0) && (
        <Seccion titulo="Para usar">
          {cupones.map((x) => <div key={x.codigo} className="ap-cupon"><b>{x.nombre}</b><span>{f.fase === 'adentro' ? 'Pídelo ya, sale en $0' : 'Lo pides a tu mesa la noche que vengas'}</span></div>)}
          {saldos.map((x) => <div key={x.codigo} className="ap-cupon"><b>{pesos(x.monto - x.usado)}</b><span>{x.nombre}, código {x.codigo}</span></div>)}
        </Seccion>
      )}

      <Seccion titulo="Con tus puntos">
        <ul className="ap-canjes">
          {CANJES.map((x) => { const ya = p.saldo >= x.pts; return (
            <li key={x.id} className={ya ? '' : 'no'}><button type="button" disabled={!ya} onClick={() => { toque(); hoja('canje', { id: x.id }); }}><b>{x.nombre}</b><span>{x.pts.toLocaleString('es-MX')} puntos</span><i style={{ '--p': Math.min(1, p.saldo / x.pts) }} /></button></li>
          ); })}
        </ul>
      </Seccion>

      {(noches.length > 0 || esperas.length > 0) && (
        <Seccion titulo="Tus noches">
          <div className="ap-grupo-lista">
            {noches.map(({ r, n }) => <button key={r.id} type="button" className="ap-renglon" onClick={(ev) => { toque(); abrir('minoche', { id: r.id }, origenDe(ev)); }}><span className="obra" data-origen><Cuadro tipo={n.tipo}><Obra obra={n.obra} chico /></Cuadro></span><span className="tx"><b>{mayus(fechaCorta(n.fecha))}</b><small>{n.obra.nombre}, {r.personas === 1 ? 'para ti' : `para ${r.personas}`}</small></span><ChevronRight size={18} /></button>)}
            {esperas.map((x) => { const n = nochePorId(e, x.nocheId); return <button key={x.id} type="button" className="ap-renglon" onClick={() => { toque(); hoja('espera', { id: n.id }); }}><span className="obra espera"><Cuadro tipo={n.tipo}><Obra obra={n.obra} chico /></Cuadro></span><span className="tx"><b>{mayus(fechaCorta(n.fecha))}</b><small>En la lista, lugar {posicionEspera(e, x)}</small></span><ChevronRight size={18} /></button>; })}
          </div>
        </Seccion>
      )}

      <Seccion titulo="Retos">
        <ul className="ap-retos">
          {RETOS.map((x) => { const meta = x.meta || 1; const v = van[x.id]; return <li key={x.id} className={v >= meta ? 'ya' : ''}><span className="tx"><b>{x.nombre}</b><small>{x.texto}</small></span><span className="v">{v >= meta ? 'Hecho' : `${v} de ${meta}`}<small>{x.pts} puntos</small></span></li>; })}
        </ul>
      </Seccion>

      <Seccion titulo="Avísame de">
        <div className="ap-grupo-lista">
          {AVISOS.map(([k, t, s]) => <button key={k} type="button" className="ap-renglon" role="switch" aria-checked={avisos[k]} onClick={() => { toque(12); setAvisos({ ...avisos, [k]: !avisos[k] }); }}><span className="tx"><b>{t}</b><small>{s}</small></span><Interruptor si={avisos[k]} /></button>)}
        </div>
      </Seccion>
      <button type="button" className="ap-liga sola" onClick={() => { toque(); salir(); }}><LogOut size={17} strokeWidth={1.8} /> Cerrar sesión</button>
      <a className="ap-firma" href={KAIZEN.sitio} target="_blank" rel="noreferrer">Developed by <KaizenWordmark height={9} /></a>
    </Vista>
  );
}

// canjear se confirma: los puntos no regresan
export function Canje({ id }) {
  const { c } = useApp(); const cerrar = useCerrar(); const x = CANJES.find((y) => y.id === id); const p = puntosDe(c); const [saldo] = useState(p.saldo);
  return (
    <div className="ap-canje">
      <p className="queda"><Flama alto={34} /><b>{saldo.toLocaleString('es-MX')}</b><span>te quedan {(saldo - x.pts).toLocaleString('es-MX')}</span></p>
      <p className="ap-nota">{x.monto ? `Queda como saldo de ${pesos(x.monto)} para tu próxima noche.` : 'Queda en tu perfil. Lo pides a tu mesa la noche que vengas y sale en $0.'}</p>
      <div className="ap-hoja-pie"><button type="button" className="ap-boton" onClick={() => { const ok = canjear(id); toque(30); isla(ok ? { k: 'listo', t: x.nombre, s: 'Ya es tuyo' } : { k: 'mal', t: 'No te alcanza', s: 'Tus puntos cambiaron' }, 2300); cerrar(); }}>Canjear {x.pts.toLocaleString('es-MX')} puntos</button></div>
    </div>
  );
}
