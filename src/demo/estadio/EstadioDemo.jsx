import { useEffect, useRef, useState } from 'react';
import { crearEstadio, infoZona, planta, posAsiento, ZONAS } from './escena';
import './estadio.css';

// Concepto de KaiZen (no oficial) para el reel "Calificando webs": así se vería
// comprar un boleto del Club Puebla eligiendo tu lugar en el Cuauhtémoc en 3D.
const PASOS = [['zona', 'Zona'], ['lugar', 'Asiento'], ['vista', 'Tu vista']];
const TITULOS = { zona: 'Elige tu zona', lugar: 'Elige tu asiento', vista: 'Así se ve tu lugar' };
const GRUPOS = [['Abajo', ['plus', 'pla-pon', 'pla-ori', 'cab-nor', 'cab-sur']], ['Arriba', ['ram-pon', 'ram-ori', 'ram-nor', 'ram-sur']], ['Especiales', ['lounge', 'disc']]];
const Z = Object.fromEntries(ZONAS.map((z) => [z.id, z]));
const LUGARES = Object.fromEntries(ZONAS.map((z) => [z.id, infoZona(z.id).lugares]));
const PLANTA = planta();
const pesos = (n) => '$' + n.toLocaleString('es-MX');
const FUENTES = 'https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&family=Inter:wght@400;500;600&display=swap';

function Mapa({ zona, punto }) {
  return (
    <svg className="es-mapa" viewBox={PLANTA.caja} role="img" aria-label="Dónde queda tu lugar en el estadio">
      <path d={PLANTA.piel} className="m-piel" />
      <path d={PLANTA.baja} className="m-baja" />
      {PLANTA.altas.map((d, i) => <path key={i} d={d} className="m-alta" />)}
      <rect x="-52.5" y="-34" width="105" height="68" rx="2" className="m-cancha" />
      <line x1="0" y1="-34" x2="0" y2="34" className="m-linea" />
      <circle cx="0" cy="0" r="9" className="m-linea" fill="none" />
      {zona && <path d={PLANTA.zona(zona)} className="m-zona" />}
      {punto && (
        <>
          <circle cx={punto.x} cy={punto.z} r="7" className="m-pulso" />
          <circle cx={punto.x} cy={punto.z} r="5" className="m-punto" />
        </>
      )}
    </svg>
  );
}

function Contador({ etiqueta, valor, max, alCambiar }) {
  return (
    <div className="es-contador">
      <span>{etiqueta}</span>
      <button type="button" onClick={() => alCambiar(Math.max(1, valor - 1))} aria-label={`${etiqueta} anterior`}>−</button>
      <input type="range" min="1" max={max} value={valor} onChange={(e) => alCambiar(+e.target.value)} aria-label={etiqueta} />
      <button type="button" onClick={() => alCambiar(Math.min(max, valor + 1))} aria-label={`${etiqueta} siguiente`}>+</button>
    </div>
  );
}

export default function EstadioDemo() {
  const host = useRef(null), api = useRef(null), vivo = useRef({ paso: 'zona' });
  const [paso, setPaso] = useState('zona');
  const [zona, setZona] = useState(null);
  const [fila, setFila] = useState(1);
  const [asiento, setAsiento] = useState(1);
  const [aviso, setAviso] = useState('');
  const [listo, setListo] = useState(false);

  useEffect(() => { vivo.current = { paso }; });

  useEffect(() => {
    let vivoFx = true, e = null;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = FUENTES;
    // Las letras de las pantallas y el PUEBLA de las butacas se dibujan con Barlow: se espera a la fuente (máx. 1.5 s)
    const fuente = new Promise((ok) => { link.onload = ok; link.onerror = ok; })
      .then(() => Promise.all(['700 38px "Barlow Condensed"', '600 30px "Barlow Condensed"'].map((x) => document.fonts?.load(x))));
    document.head.appendChild(link);
    Promise.race([fuente, new Promise((ok) => setTimeout(ok, 1500))]).catch(() => {}).then(() => {
      if (!vivoFx) return;
      e = crearEstadio(host.current, {
        // Tocar una butaca en el estadio: en "zona" entra a esa zona; en "asiento" la elige
        alTocar: ({ zona: z, fila: f, asiento: n }) => {
          const p = vivo.current.paso;
          if (p === 'vista') return;
          setZona(z); setFila(f); setAsiento(n);
          if (p === 'zona') { setPaso('lugar'); e.verZona(z, f, n); }
          else e.marcar(z, f, n);
        },
      });
      api.current = e;
      setListo(true);
    });
    return () => { vivoFx = false; e?.destruir(); api.current = null; link.remove(); };
  }, []);

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(''), 3200);
    return () => clearTimeout(t);
  }, [aviso]);

  const z = zona ? Z[zona] : null;
  const datos = zona ? infoZona(zona) : null;
  const maxAsiento = datos ? Math.max(1, datos.asientos(fila)) : 1;
  const asientoVis = Math.min(asiento, maxAsiento);
  const punto = zona ? posAsiento(zona, fila, asientoVis) : null;
  const pasoIdx = PASOS.findIndex(([id]) => id === paso);

  function elegirZona(id) {
    const d = infoZona(id), f = Math.ceil(d.filas / 2), n = Math.max(1, Math.ceil(d.asientos(f) / 2));
    setZona(id); setFila(f); setAsiento(n); setPaso('lugar');
    api.current?.verZona(id, f, n);
  }
  function cambiarFila(f) {
    const n = Math.min(asiento, Math.max(1, datos.asientos(f)));
    setFila(f); setAsiento(n);
    api.current?.marcar(zona, f, n);
  }
  function cambiarAsiento(n) {
    setAsiento(n);
    api.current?.marcar(zona, fila, n);
  }
  function verVista() {
    api.current?.verAsiento(zona, fila, asientoVis);
    setPaso('vista');
  }
  function otroLugar() {
    setPaso('lugar');
    api.current?.verZona(zona, fila, asientoVis);
  }
  function aGeneral() {
    setZona(null); setPaso('zona');
    api.current?.general();
  }
  const luz = (id) => () => api.current?.resaltar(id);

  return (
    <div className={`es-raiz es-paso-${paso}`}>
      <div className="es-lienzo" ref={host} />
      {!listo && <div className="es-carga"><span>Armando el estadio…</span></div>}

      <header className="es-cabeza">
        <span className="es-pill">Concepto KaiZen · no oficial</span>
        <small className="es-sobre">Estadio Cuauhtémoc · Puebla</small>
        <h1>{TITULOS[paso]}</h1>
        <ol className="es-pasos">
          {PASOS.map(([id, txt], i) => <li key={id} className={i === pasoIdx ? 'on' : i < pasoIdx ? 'hecho' : ''}>{i + 1} · {txt}</li>)}
        </ol>
      </header>

      <div className="es-ctl" role="group" aria-label="Cámara">
        {paso !== 'vista' && (
          <>
            <button type="button" onClick={() => api.current?.zoom(0.7)} aria-label="Acercar">+</button>
            <button type="button" onClick={() => api.current?.zoom(1.4)} aria-label="Alejar">−</button>
          </>
        )}
        <button type="button" className="es-ctl-txt" onClick={() => api.current?.centrar()}>Centrar</button>
      </div>

      <section className="es-panel" aria-live="polite">
        {paso === 'zona' && (
          <>
            <p className="es-nota">Pasa el cursor por el estadio o por la lista y toca la zona que quieras.</p>
            {GRUPOS.map(([g, ids]) => (
              <div key={g} className="es-grupo">
                <h3>{g}</h3>
                {ids.map((id) => (
                  <button type="button" key={id} className="es-zona" style={{ '--c': Z[id].color }}
                    onClick={() => elegirZona(id)} onMouseEnter={luz(id)} onMouseLeave={luz(null)} onFocus={luz(id)} onBlur={luz(null)}>
                    <i aria-hidden="true" />
                    <span><b>{Z[id].nombre}</b><small>{Z[id].nivel} · {LUGARES[id].toLocaleString('es-MX')} lugares</small></span>
                    <em>{pesos(Z[id].precio)}</em>
                  </button>
                ))}
              </div>
            ))}
          </>
        )}

        {paso === 'lugar' && z && datos && (
          <>
            <div className="es-boleto">
              <div className="es-boleto-arriba">
                <small>{z.nivel}</small>
                <b>{z.nombre}</b>
              </div>
              <div className="es-boleto-datos">
                <div><small>Fila</small><b>{fila}</b></div>
                <div><small>Asiento</small><b>{asientoVis}</b></div>
                <div><small>Precio</small><b>{pesos(z.precio)}</b></div>
              </div>
            </div>
            <p className="es-nota">Muévete con las barras o toca una butaca en el estadio.</p>
            <Contador etiqueta="Fila" valor={fila} max={datos.filas} alCambiar={cambiarFila} />
            <Contador etiqueta="Asiento" valor={asientoVis} max={maxAsiento} alCambiar={cambiarAsiento} />
            <div className="es-pie">
              <Mapa zona={zona} punto={punto} />
              <div className="es-btns">
                <button type="button" className="es-primario" onClick={verVista}>Ver mi vista</button>
                <button type="button" className="es-secundario" onClick={aGeneral}>Cambiar de zona</button>
              </div>
            </div>
          </>
        )}

        {paso === 'vista' && z && (
          <>
            <div className="es-boleto es-boleto-mini">
              <div className="es-boleto-datos">
                <div><small>Zona</small><b>{z.nombre}</b></div>
                <div><small>Fila</small><b>{fila}</b></div>
                <div><small>Asiento</small><b>{asientoVis}</b></div>
              </div>
            </div>
            <p className="es-nota">Arrastra para mirar alrededor.</p>
            <div className="es-pie">
              <Mapa zona={zona} punto={punto} />
              <div className="es-btns">
                <button type="button" className="es-primario" onClick={() => setAviso('Es una demo de KaiZen: aquí seguiría el pago.')}>Comprar · {pesos(z.precio)}</button>
                <button type="button" className="es-secundario" onClick={otroLugar}>Probar otro lugar</button>
                <button type="button" className="es-secundario" onClick={aGeneral}>Vista general</button>
              </div>
            </div>
          </>
        )}
        <footer className="es-firma">Precios de ejemplo · Developed by <a href="https://kaizenstudiomx.com" target="_blank" rel="noreferrer">ΚΛΙΖΣΝ</a></footer>
      </section>

      {aviso && <div className="es-aviso" role="status">{aviso}</div>}
    </div>
  );
}
