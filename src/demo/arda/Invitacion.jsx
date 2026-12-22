import { useEffect, useRef, useState } from 'react';
import {
  EXPERIENCIAS, NEGOCIO, PAQUETES, ahora, fechaLarga, horaDe, horario, liquidar, nocheDeHoy, nochePorId,
  pesos, proximas, reservaPorId, reservasDe, simularNoche, tocarTimbre, useArda, ventanaPuerta,
} from './datos';
import { Flama, Palabra } from './marca';

// ─────────────────────────────────────────────────────────────────────────────
// LA INVITACIÓN — lo que le llega a la invitada al pagar. Es su boleto, su
// mapa y su llave:
//   1. Sobre cerrado con el sello de la flama → se rompe → sale la carta.
//   2. La dirección (secreta en todo internet) se revela aquí.
//   3. La noche que viene, "Ya llegué" (se mantiene presionado) abre la puerta
//      del edificio: nadie la recibe abajo. Según el modo de la puerta, se abre
//      sola o le avisa al anfitrión, que abre desde arriba.
// ─────────────────────────────────────────────────────────────────────────────

function useReloj(ms = 1000) {
  const [, setT] = useState(0);
  useEffect(() => { const id = setInterval(() => setT((x) => x + 1), ms); return () => clearInterval(id); }, [ms]);
  return ahora();
}

export default function Invitacion({ reservaId = null }) {
  const e = useArda();
  // la que pidieron (desde Mi Arda); si no, la última hecha aquí; si no, una de ejemplo
  const mia = (reservaId && reservaPorId(e, reservaId)) || e.mias.map((id) => reservaPorId(e, id)).find(Boolean);
  const ejemplo = (() => {
    const n = nocheDeHoy(e) || proximas(e).find((x) => x.tipo !== 'taller');
    return n && reservasDe(e, n.id).find((x) => x.paquete === 'cita' && !x.llegada);
  })();
  const r = mia || ejemplo;
  const [abierta, setAbierta] = useState(false);
  if (!r) return <div className="ar-inv-vacia"><Flama alto={40} /><p>Aún no tienes invitación.</p></div>;
  const noche = nochePorId(e, r.nocheId);

  return (
    <div className="ar-inv">
      {!mia && <p className="ar-inv-aviso">Invitación de ejemplo · reserva en el Sitio para ver la tuya</p>}
      {!abierta ? <Sobre r={r} alAbrir={() => setAbierta(true)} /> : <Carta r={r} noche={noche} e={e} />}
    </div>
  );
}

function Sobre({ r, alAbrir }) {
  const [rompe, setRompe] = useState(false);
  const abrir = () => { if (rompe) return; setRompe(true); setTimeout(alAbrir, 1300); };
  return (
    <button type="button" className={`ar-sobre ${rompe ? 'rompe' : ''}`} onClick={abrir} aria-label="Abrir la invitación">
      <span className="ar-sobre-solapa" />
      <span className="ar-sobre-para">Para {r.nombre.split(' ')[0]}</span>
      <span className="ar-sello"><Flama alto={34} /><i /><i /></span>
      <span className="ar-sobre-pista">Rompe el sello</span>
    </button>
  );
}

function Carta({ r, noche, e }) {
  const exp = EXPERIENCIAS[noche.tipo];
  const resta = r.total - r.pagado;
  return (
    <article className="ar-carta">
      <header className="ar-carta-cab">
        <Flama alto={46} />
        <Palabra alto={15} />
      </header>
      <p className="ar-carta-te">{r.nombre.split(' ')[0]}, te esperamos en</p>
      <h1 className="ar-carta-titulo">{exp.nombre}</h1>
      <p className="ar-carta-fecha">{fechaLarga(noche.fecha)}<br />{horario(exp)}</p>
      <div className="ar-carta-obra">
        <span>{noche.tipo === 'taller' ? `Capítulo ${noche.capitulo} · Temporada ${noche.temporada}` : 'La obra de esta noche'}</span>
        <b>{noche.obra.nombre}</b>
        <i>{noche.obra.colores.map((c) => <em key={c} style={{ background: c }} />)}</i>
      </div>
      <dl className="ar-carta-datos">
        <div><dt>Mesa</dt><dd>{r.personas} {r.personas === 1 ? 'persona' : 'personas'}</dd></div>
        <div><dt>Paquete</dt><dd>{PAQUETES[r.paquete].nombre}</dd></div>
        <div><dt>Código</dt><dd>{r.codigo}</dd></div>
      </dl>
      {r.dedicatoria && <p className="ar-carta-dedica">“{r.dedicatoria}”</p>}

      <Direccion />
      <Puerta r={r} noche={noche} e={e} />

      <div className="ar-carta-pago">
        {resta > 0 ? (
          <>
            <p>Pagaste {pesos(r.pagado)} de {pesos(r.total)}. Faltan <b>{pesos(resta)}</b>; puedes pagarlos ahí o ahora.</p>
            <button type="button" className="ar-boton fino" onClick={() => liquidar(r.id)}>Liquidar {pesos(resta)}</button>
          </>
        ) : <p>Todo pagado ({pesos(r.total)}). Solo llega y disfruta.</p>}
      </div>
      <p className="ar-carta-pie">Nos vemos en la terraza.</p>
    </article>
  );
}

function Direccion() {
  const [ver, setVer] = useState(false);
  const { lat, lng } = NEGOCIO;
  const caja = `${lng - 0.006},${lat - 0.0035},${lng + 0.006},${lat + 0.0035}`;
  return (
    <section className={`ar-dir ${ver ? 'ver' : ''}`}>
      <p className="ar-dir-et">Dónde</p>
      {!ver ? (
        <button type="button" className="ar-dir-tapa" onClick={() => setVer(true)}>
          <span className="tachado">████████ ██, ███████ ████████</span>
          <span className="pista">{NEGOCIO.zona}. Toca para revelar la dirección</span>
        </button>
      ) : (
        <>
          <p className="ar-dir-calle">{NEGOCIO.direccion}</p>
          <p className="ar-dir-piso">{NEGOCIO.piso} · <i>dirección de ejemplo</i></p>
          <div className="ar-dir-mapa">
            <iframe title="Mapa" loading="lazy" src={`https://www.openstreetmap.org/export/embed.html?bbox=${caja}&layer=mapnik&marker=${lat},${lng}`} />
          </div>
          <p className="ar-dir-nota">Abajo no hay recepción ni timbre: tu invitación abre la puerta.</p>
        </>
      )}
    </section>
  );
}

// "Ya llegué": se mantiene presionado 1 s para no abrir por accidente
function Puerta({ r, noche }) {
  const t = useReloj(500);
  const v = ventanaPuerta(noche, t);
  const ll = r.llegada;
  const abiertaHace = ll?.abierta ? (t - ll.abierta) / 1000 : null;
  const [carga, setCarga] = useState(0);
  const tiempo = useRef(null);

  const soltar = () => { cancelAnimationFrame(tiempo.current); setCarga(0); };
  const presionar = () => {
    const ini = performance.now();
    const paso = (ts) => {
      const p = Math.min(1, (ts - ini) / 1000); setCarga(p);
      if (p >= 1) { tocarTimbre(r.id); setCarga(0); return; }
      tiempo.current = requestAnimationFrame(paso);
    };
    tiempo.current = requestAnimationFrame(paso);
  };

  let cuerpo;
  if (t > v.cierra && !ll) {
    cuerpo = <p className="ar-puerta-txt">Esta noche ya pasó.</p>;
  } else if (!v.abierta && !ll) {
    const h = Math.floor(v.falta / 3600000); const m = Math.floor((v.falta % 3600000) / 60000);
    cuerpo = (
      <>
        <p className="ar-puerta-txt">Tu invitación abre la puerta desde las {horaDe(v.abre)}{v.falta < 86400000 ? ` · faltan ${h ? `${h} h ` : ''}${m} min` : ''}.</p>
        <button type="button" className="ar-boton fino" onClick={simularNoche}>Simular que ya es la noche</button>
      </>
    );
  } else if (!ll) {
    cuerpo = (
      <>
        <p className="ar-puerta-txt">¿Ya estás abajo? Mantén presionado para abrir la puerta del edificio.</p>
        <button type="button" className="ar-llegue" style={{ '--c': carga }}
          onPointerDown={presionar} onPointerUp={soltar} onPointerLeave={soltar} onContextMenu={(ev) => ev.preventDefault()}>
          <svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="56" /><circle cx="60" cy="60" r="56" className="aro" /></svg>
          <span>Ya llegué</span>
        </button>
      </>
    );
  } else if (!ll.abierta) {
    cuerpo = <p className="ar-puerta-txt espera"><i />Le avisamos a {NEGOCIO.anfitrion}. Te abre en un momento desde arriba.</p>;
  } else if (abiertaHace !== null && abiertaHace < 0) {
    cuerpo = <p className="ar-puerta-txt espera"><i />Abriendo…</p>;
  } else if (abiertaHace !== null && abiertaHace < 12) {
    cuerpo = (
      <div className="ar-abierta">
        <b>La puerta está abierta</b>
        <span>Empuja ahora · {Math.max(0, Math.ceil(12 - abiertaHace))} s</span>
      </div>
    );
  } else {
    cuerpo = <p className="ar-puerta-txt">Entraste a las {horaDe(ll.abierta)}. Sube al {NEGOCIO.piso.toLowerCase()}: te esperamos.</p>;
  }

  return (
    <section className="ar-puerta">
      <p className="ar-dir-et">La puerta</p>
      {cuerpo}
    </section>
  );
}
