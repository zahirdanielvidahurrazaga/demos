import { useState } from 'react';
import { CalendarPlus, ChevronDown, MapPin } from 'lucide-react';
import {
  ALERGIAS, EXPERIENCIAS, EXTRA_NEON, NEGOCIO, OCASIONES, OFERTA_MIN, PAQUETES, cambiarAuto, entrarEspera, fechaCorta, fechaLarga, horario, libres, misEsperas,
  nochePorId, pesos, posicionEspera, precioDe, reservar, salirEspera, soltarCandado, tomarCandado,
} from '../datos';
import { mayus } from '../centro/cuentas';
import { Cuadro, Obra } from '../piezas';
import { Pantalla } from './Capas';
import { useApp, useCerrar, tonosDe } from './contexto';
import { guiaDe } from './guias';
import { isla, toque } from './nativo';
import { Incluye, Interruptor, Pagar, Paso, Seccion, Segmento } from './partes';
import { alCalendario, ligaDe, whats } from './salidas';

const paqsDe = (n) => Object.values(PAQUETES).filter((p) => p.para.includes(n.tipo));

// ── LA NOCHE: el cuadro que tocaste, colgado en su pared ────────────────────
export function Noche({ id, ...capa }) {
  const { e, f, abrir, hoja } = useApp(); const n = nochePorId(e, id);
  const exp = EXPERIENCIAS[n.tipo]; const q = libres(e, n); const guia = guiaDe(n);
  const mia = f.todas.find((x) => x.n.id === n.id); const espera = misEsperas(e).find((x) => x.nocheId === n.id && x.estado === 'espera');
  const pie = mia ? <button type="button" className="ap-boton" onClick={() => abrir('minoche', { id: mia.r.id })}>Ver tu mesa</button>
    : q ? (
      <div className="ap-pie-fila"><span><small>{q <= 6 ? (q === 1 ? 'Queda 1 lugar' : `Quedan ${q} lugares`) : 'Desde'}</small><b>{pesos(paqsDe(n)[0].precio + (n.tipo === 'neon' ? EXTRA_NEON : 0))}</b></span><button type="button" className="ap-boton" onClick={() => { toque(); hoja('apartar', { id: n.id }); }}>Apartar</button></div>
    ) : <button type="button" className={`ap-boton ${espera ? 'suave' : ''}`} onClick={() => { toque(); hoja('espera', { id: n.id }); }}>{espera ? `Estás en la lista, lugar ${posicionEspera(e, espera)}` : 'Entrar a la lista de espera'}</button>;
  return (
    <Pantalla {...capa} titulo={n.obra.nombre} clase={`noche t-${n.tipo}`} pie={pie}>
      <div className={`ap-muro t-${n.tipo}`} style={tonosDe(n.obra)}>
        <span className="cuelga" data-heroe><Cuadro tipo={n.tipo}><Obra obra={n.obra} grande /></Cuadro></span>
      </div>
      <div className="ap-ficha">
        <h1>{n.obra.nombre}</h1>
        <p className="cuando">{mayus(fechaLarga(n.fecha))}, {horario(exp)}</p>
        <p className="frase">{exp.frase}</p>
        <Seccion titulo={n.tipo === 'taller' ? 'Así va la tarde' : 'Así se pinta'}>
          <button type="button" className="ap-tira" onClick={() => { toque(); abrir('guia', { id: n.id }); }} aria-label="Ver la guía paso a paso">
            {guia.map((g, i) => <span key={g.nombre} className={i === 0 ? 'boceto' : ''}><img src={g.img} alt="" loading="lazy" /><b>{g.nombre}</b></span>)}
          </button>
        </Seccion>
        <Seccion titulo="Escoge cómo venir">
          <ul className="ap-paqs lee">
            {paqsDe(n).map((p) => <li key={p.id}><b>{p.nombre}</b><span>{pesos(precioDe(p.id, n.tipo, p.fijo || 1))} por {p.por}</span><small><Incluye de={p.incluye} /></small></li>)}
          </ul>
        </Seccion>
        <p className="ap-lugar"><MapPin size={19} strokeWidth={1.7} /><span><b>{NEGOCIO.zona}</b>La dirección aparece cuando apartas.</span></p>
      </div>
    </Pantalla>
  );
}

// ── APARTAR ─────────────────────────────────────────────────────────────────
export function Apartar({ id }) {
  const { e, c, abrir, cartera } = useApp(); const cerrar = useCerrar(); const n = nochePorId(e, id); const q = libres(e, n);
  const paqs = paqsDe(n);
  const [paq, setPaq] = useState(paqs[0].id); const [gente, setGente] = useState(() => Math.max(1, Math.min(2, q)));
  const [como, setComo] = useState('total'); const [mas, setMas] = useState(false); const [alergia, setAlergia] = useState('Ninguna'); const [ocasion, setOcasion] = useState('');
  const [fase, setFase] = useState('elige'); const [mia, setMia] = useState(null);
  const P = PAQUETES[paq]; const personas = P.fijo || gente; const total = precioDe(paq, n.tipo, personas);
  const pago = como === 'grupo' && personas < 3 ? 'total' : como;
  const hoy = pago === 'total' ? total : pago === 'mitad' ? Math.round(total / 2) : Math.round(total / personas);
  const cabe = personas <= q;
  const pagar = () => {
    if (!tomarCandado()) return; setFase('paga'); toque(20); isla({ k: 'cara' });
    setTimeout(() => {
      const r = reservar({ nocheId: n.id, paquete: paq, personas, nombre: c.nombre, telefono: c.telefono, correo: c.correo, ocasion, alergias: alergia === 'Ninguna' ? [] : [alergia], pago });
      soltarCandado(); toque(36);
      if (r) { setMia(r); setFase('listo'); isla({ k: 'listo', t: 'Noche apartada', s: `${pesos(hoy)} con ${cartera}` }, 2600); } else { setFase('ocupado'); isla({ k: 'mal', t: 'Se ocupó', s: 'No se cobró nada' }, 2600); }
    }, 1350);
  };
  if (fase === 'listo') {
    const falta = mia.total - mia.pagado;
    const texto = `Ya aparté nuestra noche en Casa Arda: ${fechaLarga(n.fecha)}, ${n.obra.nombre}. Tu parte son ${pesos(mia.grupo?.parte || 0)}: ${ligaDe(mia)}`;
    return (
      <div className="ap-listo">
        <span className="obra"><Cuadro tipo={n.tipo}><Obra obra={n.obra} /></Cuadro><i className="punto" /></span>
        <h2>Nos vemos el {fechaCorta(n.fecha)}</h2>
        <p>{mia.grupo ? `Tu parte ya está. Falta que ${personas - 1 === 1 ? 'alguien' : `${personas - 1} personas`} pague lo suyo.` : falta ? `Quedan ${pesos(falta)} por pagar, antes o al llegar.` : 'Tu pase y la dirección ya están en la app.'}</p>
        {mia.grupo && <a className="ap-boton" href={whats(texto)} target="_blank" rel="noreferrer">Mandarles su parte</a>}
        <button type="button" className={`ap-boton ${mia.grupo ? 'suave' : ''}`} onClick={() => { cerrar(); setTimeout(() => abrir('minoche', { id: mia.id }), 260); }}>Ver mi noche</button>
        <button type="button" className="ap-liga sola" onClick={() => alCalendario(n)}><CalendarPlus size={17} strokeWidth={1.8} /> Guardar en mi calendario</button>
      </div>
    );
  }
  return (
    <div className="ap-apartar">
      <div className="ap-apartar-cab"><span className="obra"><Cuadro tipo={n.tipo}><Obra obra={n.obra} chico /></Cuadro></span><span><b>{n.obra.nombre}</b><small>{mayus(fechaCorta(n.fecha))}, {horario(EXPERIENCIAS[n.tipo])}</small></span></div>
      <ul className="ap-paqs" role="radiogroup" aria-label="Paquete">
        {paqs.map((p) => <li key={p.id}><button type="button" role="radio" aria-checked={paq === p.id} onClick={() => { toque(); setPaq(p.id); }}><i /><b>{p.nombre}</b><span>{pesos(precioDe(p.id, n.tipo, p.fijo || 1))} <small>por {p.por}</small></span><small><Incluye de={p.incluye} /></small></button></li>)}
      </ul>
      {!P.fijo && <div className="ap-fila-paso"><span><b>Personas</b><small>{q <= 8 ? `Quedan ${q}` : 'Hasta 8 por mesa'}</small></span><Paso v={gente} min={1} max={Math.max(1, Math.min(8, q))} dice="personas" alCambiar={setGente} /></div>}
      <p className="ap-et">Cómo pagan</p>
      <Segmento etiqueta="Cómo pagan" opciones={[['total', 'Todo'], ['mitad', 'La mitad'], ...(personas > 2 ? [['grupo', 'Cada quien']] : [])]} valor={pago} alCambiar={setComo} />
      <p className="ap-nota">{pago === 'total' ? 'Queda pagada: solo llegas.' : pago === 'mitad' ? 'El resto lo pagas antes o al llegar.' : `Pagas tu parte y a cada quien le llega la suya, ${pesos(Math.round(total / personas))}.`}</p>
      <button type="button" className="ap-plegado" aria-expanded={mas} onClick={() => { toque(); setMas(!mas); }}><span><b>Alergias y ocasión</b><small>{[alergia !== 'Ninguna' && alergia, ocasion].filter(Boolean).join(', ') || 'Para que la cocina y tu mesa lo sepan'}</small></span><ChevronDown size={19} /></button>
      {mas && (
        <div className="ap-mas-in">
          <div className="ap-chips" role="group" aria-label="Alergias">{ALERGIAS.map((x) => <button key={x} type="button" className={`ap-chip ${alergia === x ? 'on' : ''}`} aria-pressed={alergia === x} onClick={() => { toque(); setAlergia(x); }}>{x}</button>)}</div>
          <div className="ap-chips" role="group" aria-label="Ocasión">{OCASIONES.map((x) => <button key={x} type="button" className={`ap-chip ${ocasion === x ? 'on' : ''}`} aria-pressed={ocasion === x} onClick={() => { toque(); setOcasion(ocasion === x ? '' : x); }}>{x}</button>)}</div>
        </div>
      )}
      <div className="ap-hoja-pie">
        <p className="ap-total"><span>{pago === 'total' ? 'Total' : 'Hoy pagas'}</span><b>{pesos(hoy)}</b>{pago !== 'total' && <small>de {pesos(total)}</small>}</p>
        <Pagar ocupado={fase === 'paga'} disabled={!cabe} onClick={pagar} />
        <p className="ap-nota">{fase === 'ocupado' ? 'Se ocupó mientras pagabas. No se cobró nada.' : cabe ? 'Pago de prueba' : `Solo queda${q === 1 ? '' : 'n'} ${q} para este paquete.`}</p>
      </div>
    </div>
  );
}

// ── LISTA DE ESPERA: te avisa, o te lo aparta sola ──────────────────────────
export function Espera({ id }) {
  const { e, c } = useApp(); const cerrar = useCerrar(); const n = nochePorId(e, id);
  const x = misEsperas(e).find((y) => y.nocheId === id);
  const [gente, setGente] = useState(2); const [auto, setAuto] = useState(false); const paquete = paqsDe(n)[0].id;
  const si = x ? x.auto : auto; const cambia = () => { toque(); if (x) cambiarAuto(x.id, !x.auto); else setAuto(!auto); };
  const mitad = Math.round(precioDe(x?.paquete || paquete, n.tipo, x?.personas || gente) / 2);
  return (
    <div className="ap-espera">
      <div className="ap-apartar-cab"><span className="obra"><Cuadro tipo={n.tipo}><Obra obra={n.obra} chico /></Cuadro></span><span><b>{n.obra.nombre}</b><small>{mayus(fechaCorta(n.fecha))}, {horario(EXPERIENCIAS[n.tipo])}</small></span></div>
      {x ? <p className="ap-turno"><b>{posicionEspera(e, x)}</b><span>{posicionEspera(e, x) === 1 ? 'Sigues tú' : `Hay ${posicionEspera(e, x) - 1} antes`}<small>Para {x.personas} {x.personas === 1 ? 'persona' : 'personas'}</small></span></p>
        : <div className="ap-fila-paso"><span><b>Personas</b><small>No se cobra por formarte</small></span><Paso v={gente} min={1} max={6} dice="personas" alCambiar={setGente} /></div>}
      <button type="button" className="ap-renglon" role="switch" aria-checked={si} onClick={cambia}><span className="tx"><b>Apártamelo solo</b><small>{si ? `Si se libera, se cobran ${pesos(mitad)} y el lugar es tuyo` : `Si se libera, te aviso y tienes ${OFERTA_MIN / 60} horas para decidir`}</small></span><Interruptor si={si} /></button>
      <div className="ap-hoja-pie">
        {x ? <button type="button" className="ap-boton suave" onClick={() => { toque(); salirEspera(x.id); cerrar(); }}>Salir de la lista</button>
          : <button type="button" className="ap-boton" onClick={() => { toque(20); entrarEspera({ nocheId: id, paquete, personas: gente, nombre: c.nombre, telefono: c.telefono, auto }); isla({ k: 'listo', t: 'Ya estás en la lista', s: n.obra.nombre }, 2200); }}>Entrar a la lista</button>}
      </div>
    </div>
  );
}
