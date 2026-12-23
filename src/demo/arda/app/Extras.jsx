import { useMemo, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import {
  EXPERIENCIAS, REGALOS, TIPOS_PRIVADA, ahora, comprarRegalo, estimarPrivada, fechaCorta, fechaLarga, isoDe, nochePorId, pesos, solicitarPrivada, soltarCandado, tomarCandado,
} from '../datos';
import { mayus } from '../centro/cuentas';
import { Cuadro, Obra } from '../piezas';
import { Pantalla } from './Capas';
import { useApp } from './contexto';
import { isla, toque } from './nativo';
import { Carrusel, Interruptor, Pagar, Paso, Segmento } from './partes';
import { whats } from './salidas';
import { Guia } from './Vivo';

// ── LA GUÍA, VISTA DESDE CASA ───────────────────────────────────────────────
export function GuiaEnCasa({ id, ...capa }) {
  const { e } = useApp(); const n = nochePorId(e, id); const [etapa, setEtapa] = useState(0);
  return (
    <Pantalla {...capa} titulo={n.obra.nombre} tono="noche" clase="guia">
      <div className="ap-guia-cab"><h1>{n.obra.nombre}</h1><p>{EXPERIENCIAS[n.tipo].nombre}, {fechaLarga(n.fecha)}</p></div>
      <Guia n={n} etapa={etapa} setEtapa={setEtapa} practica />
    </Pantalla>
  );
}

// ── REGALAR UNA NOCHE: se ve cómo le llega mientras lo escribes ─────────────
const IDEAS = ['Esta noche es tuya. Disfrútala.', 'Feliz cumpleaños.', 'Aparta la fecha que quieras. Yo invito.'];
const OBRAS_REGALO = { lienzo: ['Girasol en azul', 'arte'], cena: ['Copas y velas', 'arte'], cita: ['Noche sobre la Estrella', 'arte'], taller: ['Pasta fresca a mano', 'taller'] };
export function Regalar(capa) {
  const { c, cartera } = useApp(); const campo = useRef(null);
  const [cual, setCual] = useState('lienzo'); const [para, setPara] = useState(''); const [mensaje, setMensaje] = useState(IDEAS[0]); const [abierto, setAbierto] = useState(false); const [fase, setFase] = useState('elige'); const [listo, setListo] = useState(null);
  const x = REGALOS.find((y) => y.id === cual); const [obra, tipo] = OBRAS_REGALO[cual]; const de = c.nombre.split(' ')[0];
  const pagar = () => {
    if (!tomarCandado()) return; setFase('paga'); toque(20); isla({ k: 'cara' });
    setTimeout(() => { const g = comprarRegalo({ regalo: cual, de: c.nombre, para: para.trim(), mensaje: mensaje.trim() }); soltarCandado(); setListo(g); setFase('listo'); toque(34); isla({ k: 'listo', t: 'Regalo listo', s: `${pesos(x.monto)} con ${cartera}` }, 2500); }, 1250);
  };
  const texto = listo && `${para.trim()}, ${de} te regaló ${x.nombre.toLowerCase()} en Casa Arda.\n\n«${mensaje.trim()}»\n\nEscoge tu fecha con este código: ${listo.codigo}`;
  return (
    <Pantalla {...capa} titulo="Regala una noche" clase="regalar" pie={fase === 'listo' ? <a className="ap-boton" href={whats(texto)} target="_blank" rel="noreferrer">Mandárselo por WhatsApp</a>
      : para.trim().length < 2 ? <button type="button" className="ap-boton suave" onClick={() => { toque(); campo.current.focus({ preventScroll: true }); campo.current.scrollIntoView({ block: 'center', behavior: 'smooth' }); }}>¿Para quién es?</button>
      : <Pagar ocupado={fase === 'paga'} onClick={pagar}>Regalar por {pesos(x.monto)} con</Pagar>}>
      <h1 className="ap-h1">{fase === 'listo' ? `Ya es de ${para.trim()}` : 'Regala una noche'}</h1>
      <button type="button" className={`ap-envuelto ${abierto ? 'abierto' : ''}`} onClick={() => { toque(14); setAbierto(!abierto); }} aria-label={abierto ? 'Volver a envolver' : 'Ver cómo lo abre'}>
        <Cuadro tipo={tipo}><Obra obra={{ nombre: obra, colores: ['#4A2C1C', '#C98A4B', '#F2D3A0'] }} /></Cuadro>
        <span className="papel izq" /><span className="papel der" />
        <span className={`etiqueta ${mensaje.length > 40 ? 'larga' : ''}`}><b>{para.trim() ? `Para ${para.trim()}` : 'Para ti'}</b><span>{mensaje}</span><small>De {de}</small></span>
      </button>
      {fase === 'listo' ? <p className="ap-codigo-regalo"><small>Su código</small><b>{listo.codigo}</b><span>{x.nombre}. Escoge la fecha que quiera.</span></p> : (
        <>
          <p className="ap-nota centro">{abierto ? 'Así lo encuentra adentro' : 'Tócalo y ve cómo lo abre'}</p>
          <ul className="ap-paqs dos" role="radiogroup" aria-label="Qué le regalas">{REGALOS.map((y) => <li key={y.id}><button type="button" role="radio" aria-checked={cual === y.id} onClick={() => { toque(); setCual(y.id); }}><i /><b>{y.nombre}</b><span>{pesos(y.monto)}</span><small>Para {y.para}</small></button></li>)}</ul>
          <div className="ap-forma">
            <label><span>Para quién</span><input ref={campo} value={para} maxLength={16} autoComplete="off" onChange={(ev) => { setPara(ev.target.value); setAbierto(false); }} placeholder="Su nombre" /></label>
            <label><span>Tu mensaje</span><textarea rows={2} maxLength={62} value={mensaje} onChange={(ev) => { setMensaje(ev.target.value); setAbierto(false); }} /></label>
          </div>
          <div className="ap-chips">{IDEAS.map((y) => <button key={y} type="button" className={`ap-chip ${y === mensaje ? 'on' : ''}`} onClick={() => { toque(); setMensaje(y); }}>{y}</button>)}</div>
        </>
      )}
    </Pantalla>
  );
}

// ── LA TERRAZA PARA USTEDES: el estimado cambia mientras la arman ───────────
export function Terraza(capa) {
  const { c, ir } = useApp();
  const fechas = useMemo(() => {
    const out = []; const hoy = ahora();
    for (let k = 7; out.length < 14 && k < 60; k += 1) { const d = new Date(hoy + k * 86400000); const iso = isoDe(d); if (d.getDay() > 1 && !(iso >= '2026-12-24' && iso <= '2027-01-05')) out.push(iso); }
    return out;
  }, []);
  const [d, setD] = useState({ tipo: 'Cumpleaños', experiencia: 'arte', personas: 16, cena: true, fecha: fechas[3], nombre: c.nombre, telefono: c.telefono, nota: '' }); const [listo, setListo] = useState(false);
  const total = estimarPrivada(d); const pon = (x) => { toque(); setD({ ...d, ...x }); };
  const pedir = () => { solicitarPrivada({ ...d, estimado: total }); setListo(true); toque(30); isla({ k: 'listo', t: 'Ya la tiene Casa Arda', s: `${d.tipo}, ${d.personas} personas` }, 2500); };
  return (
    <Pantalla {...capa} titulo="La terraza para ustedes" clase="privada" pie={listo ? <button type="button" className="ap-boton" onClick={() => ir('hoy')}>Listo</button>
      : <div className="ap-pie-fila"><span><small>Aproximado</small><b key={total}>{pesos(total)}</b></span><button type="button" className="ap-boton" onClick={pedir}>Pedir cotización</button></div>}>
      <div className="ap-portada" style={{ backgroundImage: 'url(/arda/act-privada.webp)' }}><h1>La terraza para ustedes</h1></div>
      {listo ? (
        <div className="ap-ficha">
          <p className="ap-hecho"><Check size={22} strokeWidth={2.6} /><span><b>Hoy te escriben por WhatsApp</b>Con el menú, la obra que pueden pintar y cómo apartar la fecha.</span></p>
          <dl className="ap-resumen">{[['Qué celebran', d.tipo], ['Van a', { arte: 'Pintar', neon: 'Pintar con neón', taller: 'Cocinar' }[d.experiencia]], ['Son', `${d.personas} personas${d.cena && d.experiencia !== 'taller' ? ', con cena' : ''}`], ['Cuándo', mayus(fechaLarga(d.fecha))], ['Aproximado', pesos(total)]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </div>
      ) : (
        <div className="ap-ficha">
          <p className="ap-et">Qué celebran</p><div className="ap-chips">{TIPOS_PRIVADA.map((t) => <button key={t} type="button" className={`ap-chip ${d.tipo === t ? 'on' : ''}`} aria-pressed={d.tipo === t} onClick={() => pon({ tipo: t })}>{t}</button>)}</div>
          <p className="ap-et">Qué van a hacer</p><Segmento etiqueta="Experiencia" opciones={[['arte', 'Pintar'], ['neon', 'Neón'], ['taller', 'Cocinar']]} valor={d.experiencia} alCambiar={(k) => setD({ ...d, experiencia: k })} />
          <div className="ap-fila-paso"><span><b>Cuántos son</b><small>{d.personas < 12 ? 'De 12 para abajo cuesta igual' : 'Caben hasta 40'}</small></span><Paso v={d.personas} min={6} max={40} dice="personas" alCambiar={(v) => setD({ ...d, personas: v })} /></div>
          {d.experiencia !== 'taller' && <button type="button" className="ap-renglon solo" role="switch" aria-checked={d.cena} onClick={() => pon({ cena: !d.cena })}><span className="tx"><b>Con cena</b><small>Tres tiempos y una copa</small></span><Interruptor si={d.cena} /></button>}
          <p className="ap-et">Cuándo</p>
          <Carrusel clase="dias">{fechas.map((x) => { const [dia, num, mes] = fechaCorta(x).split(' '); return <button key={x} type="button" className={d.fecha === x ? 'on' : ''} aria-pressed={d.fecha === x} onClick={() => pon({ fecha: x })}><small>{mayus(dia)}</small><b>{num}</b><small>{mes}</small></button>; })}</Carrusel>
          <p className="ap-nota">El precio final lo confirma Casa Arda.</p>
        </div>
      )}
    </Pantalla>
  );
}
