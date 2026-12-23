import { useState } from 'react';
import { ChevronRight, QrCode, Users } from 'lucide-react';
import {
  EXPERIENCIAS, PAQUETES, aceptarOferta, ahora, declinarOferta, fechaCorta, fechaLarga, fotosDe, horario, inicioDe, isoDe, libres, misEsperas, nochePorId, obrasDe,
  pesos, precioDe, proximas, puntosDe, soltarCandado, tomarCandado,
} from '../datos';
import CuadroVivo from '../centro/CuadroVivo';
import { mayus } from '../centro/cuentas';
import { Flama } from '../marca';
import { Cuadro, Obra } from '../piezas';
import { origenDe, useApp, tonosDe } from './contexto';
import { isla, toque, useTic } from './nativo';
import { Carrusel, Falta, Gente, Seccion, Vista } from './partes';
import Vivo from './Vivo';

const otra = (n) => (n.tipo === 'neon' ? 'arte' : 'neon'); // la experiencia que le falta probar

export default function Hoy({ on, alRodar }) {
  const { c, f } = useApp();
  if (f.fase === 'adentro') return <Vivo on={on} alRodar={alRodar} />;
  const dia = f.fase === 'ayer' && new Date(ahora()).getHours() < 13;
  return (
    <Vista on={on} alRodar={alRodar} corto="Hoy" chico={mayus(fechaLarga(isoDe(ahora())))} titulo={`${dia ? 'Buenos días' : 'Hola'}, ${c.nombre.split(' ')[0]}`} derecha={<Nivel />}>
      {f.fase === 'ayer' ? <Anoche /> : f.r ? <MiCarta /> : <SinNoche />}
      {f.fase !== 'ayer' && f.r?.grupo && <Mesa r={f.r} />}
      <Oferta />
      <Noches menos={f.fase === 'ayer' ? otra(f.n) : ''} />
      <SoloAqui />
      <Seccion titulo="Para alguien más"><ParaAlguien /></Seccion>
    </Vista>
  );
}

// tu flama: el anillo es lo que llevas para el siguiente nivel
function Nivel() {
  const { c, ir } = useApp(); const p = puntosDe(c);
  return (
    <button type="button" className="ap-nivel" onClick={() => ir('yo')} aria-label={`Nivel ${p.nivel.nombre}. ${p.saldo} puntos`} style={{ '--p': p.avance }}>
      <svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" /><circle className="va" cx="24" cy="24" r="22" pathLength="1" /></svg><Flama alto={22} />
    </button>
  );
}

// ── TU NOCHE: la obra en su pared. A lápiz hasta tres semanas antes; ese día ya está pintada ──
function MiCarta() {
  const { f, abrir, hoja } = useApp(); const { r, n, fase } = f;
  const exp = EXPERIENCIAS[n.tipo];
  const p = fase === 'cerca' ? 1 : 1 - Math.min(0.88, (inicioDe(n) - ahora()) / (21 * 86400000));
  return (
    <article className={`ap-pared t-${n.tipo}`} style={tonosDe(n.obra)}>
      <button type="button" className="ap-pared-obra" onClick={(ev) => { toque(); abrir('minoche', { id: r.id }, origenDe(ev)); }}>
        <span data-origen><CuadroVivo obra={n.obra} tipo={n.tipo} p={p} talla="medio" /></span>
        <span className="tx">
          <small>{fase === 'cerca' ? 'Ya puedes subir' : <Falta n={n} />}</small>
          <b>{n.obra.nombre}</b>
          <span>{mayus(fechaCorta(n.fecha))}, {horario(exp)}</span>
          <span>{exp.nombre}, para {r.personas}</span>
        </span>
      </button>
      <div className="ap-pared-pie">
        <button type="button" className="ap-boton claro" onClick={() => { toque(); hoja('pase'); }}><QrCode size={18} /> Tu pase</button>
        <button type="button" className="ap-boton vidrio" onClick={(ev) => { toque(); abrir('minoche', { id: r.id }, origenDe({ currentTarget: ev.currentTarget.closest('article') })); }}><Users size={18} /> Tu mesa</button>
      </div>
    </article>
  );
}

function SinNoche() {
  const { e, ir } = useApp(); const n = proximas(e).find((x) => libres(e, x) > 0 && x.tipo === 'arte');
  return (
    <button type="button" className="ap-pared sola" onClick={() => ir('fechas')} style={{ '--a1': '#4A2C1C', '--a2': '#C98A4B' }}>
      <span className="ap-pared-obra"><CuadroVivo obra={n.obra} tipo="arte" p={0} talla="medio" /><span className="tx"><small>Tu lienzo te espera</small><b>Escoge tu próxima obra</b><span>Desde {pesos(PAQUETES.lienzo.precio)} por persona</span></span></span>
    </button>
  );
}

// tu mesa: quién ya puso su parte
function Mesa({ r }) {
  const { abrir } = useApp(); const { pagaron, partes, cubrio } = r.grupo; const van = pagaron.length;
  return (
    <button type="button" className="ap-carta ap-mesa" onClick={() => { toque(); abrir('minoche', { id: r.id }); }}>
      <Gente nombres={pagaron.map((x) => x.nombre)} faltan={partes - van} />
      <span className="tx"><b>{cubrio || van >= partes ? 'Tu mesa está completa' : `${van} de ${partes} ya pagaron su parte`}</b><small>{cubrio || van >= partes ? 'Cada quien puso su parte' : `Cada quien paga ${pesos(r.grupo.parte)}. Recuérdales con un toque`}</small></span>
      <ChevronRight size={18} />
    </button>
  );
}

// ── se liberó un lugar: es tuyo mientras corre el aro ──
function Oferta() {
  const { e, cartera } = useApp(); useTic(20000); const [sale, setSale] = useState(null);
  const o = sale || misEsperas(e).find((x) => x.estado === 'oferta' && x.ofertaVence > ahora());
  const n = o && nochePorId(e, o.nocheId); if (!n) return null;
  const min = Math.max(1, Math.ceil((o.ofertaVence - ahora()) / 60000));
  const mitad = Math.round(precioDe(o.paquete, n.tipo, o.personas) / 2);
  const cerrar = (hacer) => { setSale(o); setTimeout(() => { hacer(); setSale(null); }, 420); };
  const apartar = () => {
    if (!tomarCandado()) return; toque(20); isla({ k: 'cara' });
    setTimeout(() => {
      cerrar(() => { const ok = aceptarOferta(o.id); isla(ok ? { k: 'listo', t: 'El lugar es tuyo', s: `${pesos(mitad)} con ${cartera}` } : { k: 'mal', t: 'Se venció', s: 'No se cobró nada' }, 2600); toque(30); soltarCandado(); });
    }, 1150);
  };
  return (
    <article className={`ap-carta ap-oferta ${sale ? 'sale' : ''}`}>
      <span className="aro" style={{ '--p': Math.min(1, min / 120) }}><svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="27" /><circle className="va" cx="30" cy="30" r="27" pathLength="1" /></svg><b>{min}</b><small>min</small></span>
      <div className="tx"><b>Se liberó un lugar</b><span>{n.obra.nombre}, {fechaCorta(n.fecha)}. {o.personas} personas, {PAQUETES[o.paquete].nombre.toLowerCase()}.</span></div>
      <div className="bots"><button type="button" className="ap-boton" onClick={apartar}>Apartar con {pesos(mitad)}</button><button type="button" className="ap-boton suave" onClick={() => { toque(); cerrar(() => declinarOferta(o.id)); }}>Que pase al siguiente</button></div>
    </article>
  );
}

// ── próximas noches, colgadas ──
function Noches({ tipo, menos, titulo = 'Próximas noches' }) {
  const { e, f, abrir, ir } = useApp();
  const mias = new Set(f.todas.map(({ n }) => n.id));
  const lista = proximas(e).filter((n) => libres(e, n) > 0 && !mias.has(n.id) && (!tipo || n.tipo === tipo) && n.tipo !== menos).slice(0, 7);
  return (
    <Seccion titulo={titulo} boton={<button type="button" className="ap-liga" onClick={() => ir('fechas')}>Ver todas</button>}>
      <Carrusel clase="colgados">
        {lista.map((n) => { const q = libres(e, n); return (
          <button key={n.id} type="button" className="ap-colgado" onClick={(ev) => { toque(); abrir('noche', { id: n.id }, origenDe(ev)); }}>
            <span data-origen><Cuadro tipo={n.tipo}><Obra obra={n.obra} /></Cuadro></span>
            <b>{n.obra.nombre}</b><span>{mayus(fechaCorta(n.fecha))}</span>{q <= 6 && <small>{q === 1 ? 'Queda 1 lugar' : `Quedan ${q} lugares`}</small>}
          </button>
        ); })}
      </Carrusel>
    </Seccion>
  );
}

// ── lo que solo existe aquí, cada cosa con su dibujo ──
function SoloAqui() {
  const { e, c, f, ir, abrir } = useApp(); const p = puntosDe(c); const n = f.n || proximas(e)[0]; const copas = Math.floor(p.saldo / 250);
  const enero = proximas(e).filter((x) => x.fecha.startsWith('2027-01')).slice(0, 3);
  return (
    <Seccion titulo="Solo en la app">
      <Carrusel>
        {p.nivel.id !== 'chispa' && (
          <button type="button" className="ap-solo preventa" onClick={() => ir('fechas')}>
            <span className="vis">{enero.map((x) => <i key={x.id}><Obra obra={x.obra} chico /></i>)}</span><b>Preventa de enero</b><span>Para ti, tres días antes que en Instagram</span>
          </button>
        )}
        <button type="button" className="ap-solo guia" onClick={() => abrir('guia', { id: n.id })}>
          <span className="vis"><CuadroVivo obra={n.obra} tipo={n.tipo} p={0.5} /></span><b>Tu obra, paso a paso</b><span>Mira cómo se pinta antes de venir</span>
        </button>
        <button type="button" className="ap-solo puntos" onClick={() => ir('yo')}>
          <span className="vis"><Flama alto={64} /><strong>{p.saldo.toLocaleString('es-MX')}</strong></span><b>Tus puntos</b><span>{copas ? `Ya te alcanzan para ${copas === 1 ? 'una copa' : `${copas} copas`}` : `Te faltan ${250 - p.saldo} para una copa`}</span>
        </button>
      </Carrusel>
    </Seccion>
  );
}

function ParaAlguien() {
  const { abrir } = useApp();
  return (
    <div className="ap-dos">
      <button type="button" className="ap-foto" style={{ backgroundImage: 'url(/arda/invitacion/envuelto.webp)' }} onClick={() => { toque(); abrir('regalar'); }}><b>Regala una noche</b><span>Le llega envuelta</span></button>
      <button type="button" className="ap-foto" style={{ backgroundImage: 'url(/arda/act-privada.webp)' }} onClick={() => { toque(); abrir('privada'); }}><b>La terraza para ustedes</b><span>Cotiza aquí mismo</span></button>
    </div>
  );
}

// ── A LA MAÑANA SIGUIENTE ───────────────────────────────────────────────────
function Anoche() {
  const { e, c, f, abrir, ir } = useApp(); const { n, r } = f;
  const fotos = fotosDe(e, n.id); const num = obrasDe(e, c).length;
  const pts = c.movs.filter((m) => m.ref === r.id).reduce((s, m) => s + m.pts, 0);
  return (
    <>
      <article className={`ap-pared manana t-${n.tipo}`} style={tonosDe(n.obra)}>
        <button type="button" className="ap-pared-obra" onClick={(ev) => { toque(); abrir('obra', { id: n.id }, origenDe(ev)); }}>
          <span data-origen><Cuadro tipo={n.tipo}><Obra obra={n.obra} /></Cuadro></span>
          <span className="tx"><small>Lo de anoche</small><b>{n.obra.nombre}</b><span>Es la número {num} de tu colección</span>{pts > 0 && <span className="pts"><Flama alto={14} /> {pts} puntos</span>}</span>
        </button>
      </article>
      {fotos.length > 0 && (
        <Seccion titulo={`${fotos.length} fotos de la mesa`} boton={<button type="button" className="ap-liga" onClick={() => ir('coleccion', 'fotos')}>Ver todas</button>}>
          <Carrusel clase="fotos">
            {fotos.map((x, i) => <button key={x.id} type="button" onClick={(ev) => { toque(); abrir('fotos', { noche: n.id, i }, ev.currentTarget.querySelector('img')); }}><img src={x.src} alt={`Foto de ${x.autor}`} loading="lazy" /></button>)}
          </Carrusel>
        </Seccion>
      )}
      <Noches tipo={otra(n)} titulo={n.tipo === 'neon' ? 'Ahora con velas' : 'Ahora con la luz apagada'} />
    </>
  );
}
