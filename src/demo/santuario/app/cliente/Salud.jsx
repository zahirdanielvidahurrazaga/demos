import { useState } from 'react';
import { ChevronLeft, Check, Moon, Watch } from 'lucide-react';
import { toque } from '../../../arda/app/nativo';
import { DIAS } from '../../sucursales';
import { useAhora } from '../../sitio/piezas';
import { useSeguimiento } from '../almacen';
import { COMPARTE, FORMA, RELOJES, amanecio, conecta, desconecta, etapas, hm, viaDe } from '../salud';
import { Interruptor } from '../Nativo';
import { Encima } from '../Encima';
import Tendencia from '../Tendencia';
import '../salud.css';

const DIBUJO = (r) => `/santuario/reloj/t-${FORMA[r] || 'cuadrado'}.webp`;
// RELOJ Y SALUD. Se conecta una vez y llega solo: cómo durmió, su pulso y lo que se movió. Todo se compara contra su propio promedio, no contra nadie más.
function Conecta({ yo, coach, tenia, alListo }) {
  const [reloj, setReloj] = useState(tenia?.reloj || null); const [ve, setVe] = useState(tenia?.ve || COMPARTE.map(([k]) => k)); const [va, setVa] = useState(0); const visto = reloj || 'Apple Watch';
  const sigue = () => { toque(); setVa(1); setTimeout(() => setVa(2), 1100); setTimeout(() => { setVa(3); toque(); }, 2300); setTimeout(() => { conecta(yo.id, reloj, ve); alListo?.(); }, 3100); };
  return (
    <><h1>Conecta tu reloj</h1><p>Tu sueño, tu pulso y tus pasos llegan solos a la app{coach ? `, para que ${coach} ajuste tu sesión` : ''}.</p><div className="hl-conecta"><div className={`hl-escena v${va} ${reloj ? 'con' : ''}`} role="status"><i /><i /><i /><img key={FORMA[visto]} src={DIBUJO(visto)} alt="" draggable="false" />{va > 0 && <p key={va}>{va === 3 ? <><Check size={17} strokeWidth={3} />Listo</> : va === 2 ? 'Leyendo tus últimos siete días' : `Buscando tu ${reloj}`}</p>}</div><h2>¿Qué reloj usas?</h2><div className="hl-relojes">{RELOJES.map((r) => <button key={r} type="button" aria-pressed={reloj === r} disabled={va > 0} onClick={() => { toque(); setReloj(r); }}>{r}</button>)}</div>
      <h2>Qué compartes{coach ? ` con ${coach}` : ''}</h2><div className="cp-inters">{COMPARTE.map(([k, t, d]) => <Interruptor key={k} si={ve.includes(k)} nota={d} alCambiar={(x) => setVe(x ? [...ve, k] : ve.filter((q) => q !== k))}>{t}</Interruptor>)}</div>
      <button type="button" className="sc-boton" disabled={!reloj || !ve.length || va > 0} onClick={sigue}>{va ? 'Conectando' : reloj ? `Conectar mi ${reloj}` : 'Conectar'}</button>
      <p>{reloj ? `Tu ${reloj} guarda sus datos en ${viaDe(reloj)}, y la app los lee de ahí con tu permiso.` : 'Lo conectas una vez y los datos llegan solos.'} Puedes quitarlo cuando quieras.</p></div></>
  );
}
function Noche({ m }) { return <div className="hl-noche"><div aria-hidden="true">{etapas(m).map(([n, v]) => <i key={n} className={n.toLowerCase()} style={{ flexGrow: v }} />)}</div><ul>{etapas(m).map(([n, v]) => <li key={n} className={n.toLowerCase()}><i />{n}<b>{hm(v)}</b></li>)}</ul></div>; }

export default function Salud({ yo, coach, alCerrar }) {
  const s = useSeguimiento(); const { dia } = useAhora(); const mio = s.salud[yo.id]; const [cambia, setCambia] = useState(false); const x = amanecio(yo.id); const ve = (k) => mio.ve.includes(k);
  return (
    <section className="hl" role="dialog" aria-modal="true" aria-label="Reloj y salud"><header><button type="button" aria-label="Regresar" onClick={alCerrar}><ChevronLeft size={26} strokeWidth={2.2} /></button></header>
      <div data-rollo className="hl-in" key={mio ? 'v' : 'c'}>{!mio ? <Conecta yo={yo} coach={coach} />
        : <><h1>{x.dice}</h1><p>{['Tu cuerpo todavía se está recuperando. Baja el peso o quita una serie.', 'Tus números están como siempre.', 'Dormiste bien y tu pulso está mejor que tu promedio.'][x.nivel]}</p>
          {ve('sueno') && <article className="hl-carta"><header><h2><Moon size={19} />Sueño</h2><strong>{hm(x.hoy.sueno)}</strong></header><Noche m={x.hoy.sueno} /><div className="hl-siete" role="img" aria-label={`Sueño de siete noches: ${x.sueno.map(hm).join(', ')}`}>{x.sueno.map((v, i) => <i key={i} className={i === 6 ? 'hoy' : ''} style={{ '--v': v / 520 }}><span>{i === 6 ? 'Hoy' : DIAS[(dia + i + 1) % 7][0]}</span></i>)}<em style={{ '--m': 420 / 520 }}><span>7 h</span></em></div></article>}
          <div className="hl-dos">{ve('pulso') && <article className="hl-carta"><h2>Pulso en reposo</h2><strong>{x.hoy.pulso}<small> por minuto</small></strong><Tendencia valores={x.pulso} usual={x.usual.pulso} nombre="Pulso en reposo" unidad="por minuto" /><p>Tu promedio es {x.usual.pulso}</p></article>}{ve('hrv') && <article className="hl-carta"><h2>Variabilidad</h2><strong>{x.hoy.hrv}<small> ms</small></strong><Tendencia valores={x.hrv} usual={x.usual.hrv} nombre="Variabilidad del pulso" unidad="milisegundos" /><p>Tu promedio es {x.usual.hrv}</p></article>}</div>
          {ve('pasos') && <article className="hl-carta"><header><h2>Pasos de hoy</h2><strong>{x.hoy.pasos.toLocaleString('es-MX')}</strong></header><i className="sa-llena"><i style={{ transform: `scaleX(${Math.min(1, x.hoy.pasos / 9000)})` }} /></i><p>De 9,000 al día</p></article>}
          {ve('entrenos') && x.entrenos.length > 0 && <article className="hl-carta"><h2>Fuera del gimnasio</h2><ul className="hl-entrenos">{x.entrenos.map(([n, d, t, c]) => <li key={n}><b>{n}</b><span>{[d, t].filter(Boolean).join(', ')}</span><em>{c}</em></li>)}</ul></article>}
          <article className="hl-carta hl-de"><img src={DIBUJO(mio.reloj)} alt="" draggable="false" /><div><b>{mio.reloj}</b><span><Check size={14} strokeWidth={3} />Llega por {viaDe(mio.reloj)}</span></div><button type="button" onClick={() => setCambia(true)}>Cambiar</button><button type="button" onClick={() => { toque(); desconecta(yo.id); }}>Quitar</button></article>
          <p className="hl-pie">{coach ? `${coach} ve lo mismo que tú. ` : ''}Son datos de tu reloj, no un diagnóstico médico. En esta demo son de ejemplo.</p></>}</div>
      <Encima abierta={cambia} alCerrar={() => setCambia(false)}><section className="hl" role="dialog" aria-modal="true" aria-label="Cambiar de reloj"><header><button type="button" aria-label="Regresar" onClick={() => setCambia(false)}><ChevronLeft size={26} strokeWidth={2.2} /></button></header><div data-rollo className="hl-in"><Conecta yo={yo} coach={coach} tenia={mio} alListo={() => setCambia(false)} /></div></section></Encima></section>
  );
}
/** El resumen que va en Hoy. */
export function SaludHoy({ yo, s, alAbrir }) {
  const mio = s.salud[yo.id]; const x = amanecio(yo.id);
  if (!mio) return <button type="button" data-pieza className="ch-ficha sin" onClick={() => { toque(); alAbrir(); }}><Watch size={24} strokeWidth={1.6} /><b>Conecta tu reloj</b><em>Tu sueño, tu pulso y tus pasos llegan solos</em></button>;
  const [h, min] = [Math.floor(x.hoy.sueno / 60), x.hoy.sueno % 60]; const duerme = mio.ve.includes('sueno');
  return <button type="button" data-pieza className="ch-ficha" onClick={() => { toque(); alAbrir(); }}><span>{duerme ? 'Sueño' : 'Pulso en reposo'}</span><strong>{duerme ? <>{h}<small>h</small> {String(min).padStart(2, '0')}<small>min</small></> : <>{x.hoy.pulso}<small>por minuto</small></>}</strong><Tendencia valores={duerme ? x.sueno : x.pulso} usual={duerme ? 420 : x.usual.pulso} nombre={duerme ? 'Sueño' : 'Pulso'} unidad={duerme ? 'minutos' : 'por minuto'} /><em>{x.dice}</em></button>;
}
