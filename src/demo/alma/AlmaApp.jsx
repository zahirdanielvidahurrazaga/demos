import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState } from 'react';
import './app.css';
import './movil/movil.css';
import { useAuth } from '../../context/AuthContext';
import { EN_TELEFONO } from './telefono/enlace';
import { useLetra } from './letra';
import Portada from './Portada';
import Inicio from './Inicio';
import Clases from './Clases';
import Yo from './Yo';
import Progreso from './Progreso';
import HojaClase from './HojaClase';
import Pase from './Pase';
import Planes from './Planes';
import Piel from './Piel';
import { HojaAvisos, InsigniaNueva } from './Avisos';
import { crearRollos, Movil, PESTANAS, toque } from './movil/gestos';
import { Paginas, Pestana } from './movil/Paginas';
import { PantallaBeFit } from './movil/Capas';
import Cafe from './cafe/Cafe';
import Eventos from './eventos/Eventos';
import Cumple from './cumple/Cumple';
import { usePedidos } from './cafe/datos';
import Nota from './movil/Nota';

// ─────────────────────────────────────────────────────────────────────────────
// APP DE LA CLIENTA — STUDIO ALMA, en el estilo «A tu ritmo» del sitio (app.css).
// Tu próxima clase pinta la pantalla de su intensidad: soltar rosa, fluir azul y
// activar vino. Todo usa los datos y funciones REALES (useAuth): reservar,
// cancelar, lista de espera y ofertas pasan por las mismas reglas y la misma
// base que en Be Fit. La cafetería es propia (cafe/). Eventos, cumpleaños y nutrición
// siguen siendo las pantallas de Be Fit con esta marca (`pantallaDe`, abren encima).
// Siempre se ve de teléfono: en compu va adentro del marco (telefono/). Cómo se
// mueve todo (dedo, resortes, hojas) está en movil/.
// ─────────────────────────────────────────────────────────────────────────────

const CLAVE_PORTADA = 'alma_portada_vista';
const CLAVE_TEMA = 'alma_tema';
const portadaVista = () => { try { return Boolean(sessionStorage.getItem(CLAVE_PORTADA)); } catch { return false; } };

export default function AlmaApp({ cfg, vista, alVista, altoEncabezado, claseInicial = null, pase, alPase: setPase, pantallaDe }) {
  useLetra(); const { user, refreshUserData, fetchGlobalClasses } = useAuth(); const misPedidos = usePedidos(user?.id);
  const raiz = useRef(null);
  const [clase, setClase] = useState(claseInicial); // { clase, fecha, origen }; la inicial llega del sitio
  const [portada, setPortada] = useState(() => !portadaVista());
  const [avisos, setAvisos] = useState(false);
  const [planes, setPlanes] = useState(false);
  const [chica, setChica] = useState(false);
  // La pestaña de abajo se queda donde estaba cuando se abre encima café, eventos…; la de encima se queda montada mientras sale.
  const deTab = PESTANAS.includes(vista); const [base, setBase] = useState(deTab ? vista : 'portal'); if (deTab && vista !== base) setBase(vista);
  const [encima, setEncima] = useState(deTab ? null : vista); if (!deTab && encima !== vista) setEncima(vista);
  // Primero la pestaña que se ve; las otras se arman un momento después, para que ya estén al deslizar.
  const [todas, setTodas] = useState(false); useEffect(() => { const t = setTimeout(() => setTodas(true), 500); return () => clearTimeout(t); }, []);
  // El tema es preferencia de quien ve la demo (este navegador).
  const [tema, setTemaEstado] = useState(() => { try { return localStorage.getItem(CLAVE_TEMA) || 'claro'; } catch { return 'claro'; } });
  const setTema = (t) => { setTemaEstado(t); try { localStorage.setItem(CLAVE_TEMA, t); } catch { /* sin almacenamiento */ } };
  const abrirClase = (cl, fecha, origen = null) => setClase({ clase: cl, fecha, origen, k: Date.now() });
  const [seFue, setSeFue] = useState(false); const recuerda = () => { try { sessionStorage.setItem(CLAVE_PORTADA, '1'); } catch { /* sin almacenamiento */ } setSeFue(true); };

  // ── lo que está abierto: el botón de atrás del celular cierra lo de encima, no la demo ──
  const capas = useRef([]); const [abiertas, setAbiertas] = useState(0);
  const registrar = useCallback((f) => { capas.current.push(f); setAbiertas(capas.current.length); return () => { capas.current = capas.current.filter((x) => x !== f); setAbiertas(capas.current.length); }; }, []);
  useAtras(!EN_TELEFONO, abiertas, () => capas.current.at(-1)?.());
  useEffect(() => { const t = (e) => { if (e.key === 'Escape') capas.current.at(-1)?.(); }; window.addEventListener('keydown', t); return () => window.removeEventListener('keydown', t); }, []);
  const ctx = useMemo(() => ({ registrar }), [registrar]);

  // Desde afuera del teléfono (telefono/Escenario.jsx) se pide otra pantalla: se cierra lo que estuviera abierto.
  useEffect(() => { const f = () => { setPortada(false); setClase(null); setAvisos(false); setPlanes(false); setChica(false); [...capas.current].forEach((x) => x()); raiz.current?.querySelectorAll('.ak-tab .ak-rollo').forEach((r) => r.scrollTo(0, 0)); }; window.addEventListener('alma-despeja', f); return () => window.removeEventListener('alma-despeja', f); }, []);

  useEffect(() => { const h = document.documentElement; h.classList.add('en-app'); return () => h.classList.remove('en-app'); }, []);
  // ── deslizar con rebote y jalar para actualizar ──
  const actualiza = useEffectEvent(async () => { toque(12); window.dispatchEvent(new Event('alma-actualiza')); await Promise.all([Promise.resolve(fetchGlobalClasses?.('cliente')).catch(() => {}), Promise.resolve(refreshUserData?.()).catch(() => {}), misPedidos.recarga().catch(() => {}), new Promise((r) => { setTimeout(r, 900); })]); toque(); });
  useEffect(() => crearRollos(raiz.current, { alJalar: () => actualiza() }), []);

  const tab = (id, titulo, hijo, op = {}) => <Pestana key={id} on={base === id} titulo={titulo} alRodar={setChica} {...op}>{(todas || base === id) && hijo}</Pestana>;
  return (
    <Movil value={ctx}>
      <div ref={raiz} className="alma-app ak ak-movil" data-tema={tema} style={{ '--alto': `${altoEncabezado}px` }} onClickCapture={(e) => { if (e.target.closest('button, a, [role="button"], .nav-item')) toque(6); }}>
        <div className="ak-mundo" inert={portada && !seFue}>
          <div className="ak-fondo">
            <Paginas vista={base} alIr={alVista} alMedio={() => setPase(true)} chica={chica} alRodar={setChica}>
              {tab('portal', null, <Inicio cfg={cfg} alAbrirClase={abrirClase} alPase={() => setPase(true)} alIr={alVista} alAvisos={() => setAvisos(true)} alPlanes={() => setPlanes(true)} pedido={misPedidos.activos[0]} />, { actualiza: true })}
              {tab('agenda', 'Clases', <Clases alAbrirClase={abrirClase} />, { actualiza: true })}
              {tab('evolucion', 'Progreso', <Progreso ve={base === 'evolucion'} />)}
              {tab('yo', 'Yo', <Yo cfg={cfg} alAbrirClase={abrirClase} alPlanes={() => setPlanes(true)} tema={tema} alTema={setTema} />)}
            </Paginas>
          </div>
          {encima === 'cafeteria' && <Cafe cfg={cfg} abierta={!deTab} misPedidos={misPedidos} alCerrar={() => alVista(base)} alFin={() => setEncima(null)} />}
          {encima === 'eventos' && <Eventos abierta={!deTab} alCerrar={() => alVista(base)} alFin={() => setEncima(null)} />}
          {encima === 'cumpleanos' && <Cumple abierta={!deTab} alCerrar={() => alVista(base)} alFin={() => setEncima(null)} />}
          {encima && !['cafeteria', 'eventos', 'cumpleanos'].includes(encima) && <PantallaBeFit key={encima} abierta={!deTab} titulo={encima} alCerrar={() => alVista(base)} alFin={() => setEncima(null)}><Piel />{pantallaDe(encima)}</PantallaBeFit>}
          <HojaClase dato={clase} cfg={cfg} alCerrar={() => setClase(null)} alPlanes={() => setPlanes(true)} alVerPase={() => setPase(true)} />
          <div id="alma-pantallas" />
        </div>
        {/* Capa de hojas: por encima de todo y con las variables del tema (ver movil/Capas.jsx). */}
        <div id="alma-hojas" />
        <Pase abierto={pase} alCerrar={() => setPase(false)} />
        <HojaAvisos abierta={avisos} alCerrar={() => setAvisos(false)} />
        <Planes abierta={planes} alCerrar={() => setPlanes(false)} />
        <InsigniaNueva />
        <Nota />
        {portada && <Portada cfg={cfg} alSalir={recuerda} alEntrar={() => setPortada(false)} />}
      </div>
    </Movil>
  );
}

function useAtras(activo, n, cerrar) {
  const puestas = useRef(0); const ignora = useRef(0); const cierra = useEffectEvent(cerrar);
  useEffect(() => {
    if (!activo) return undefined;
    const f = () => { if (ignora.current > 0) { ignora.current -= 1; return; } if (puestas.current > 0) { puestas.current -= 1; cierra(); } };
    window.addEventListener('popstate', f); return () => window.removeEventListener('popstate', f);
  }, [activo]);
  useEffect(() => {
    if (!activo) return;
    while (puestas.current < n) { puestas.current += 1; window.history.pushState({ ...window.history.state, ak: puestas.current }, ''); }
    if (puestas.current > n) { ignora.current += 1; const k = puestas.current - n; puestas.current = n; window.history.go(-k); }
  }, [activo, n]);
}
