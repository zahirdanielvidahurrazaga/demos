import { useEffect, useState } from 'react';
import './app.css';
import { useLetra } from './letra';
import Portada from './Portada';
import Inicio from './Inicio';
import Clases from './Clases';
import Yo from './Yo';
import Progreso from './Progreso';
import Barra from './Barra';
import HojaClase from './HojaClase';
import Pase from './Pase';
import Planes from './Planes';
import { HojaAvisos, InsigniaNueva } from './Avisos';

// ─────────────────────────────────────────────────────────────────────────────
// APP DE LA CLIENTA — STUDIO ALMA, en el estilo «A tu ritmo» del sitio (app.css).
// Tu próxima clase pinta la pantalla de su intensidad: soltar rosa, fluir azul y
// activar vino. Todo usa los datos y funciones REALES (useAuth): reservar,
// cancelar, lista de espera y ofertas pasan por las mismas reglas y la misma
// base que en Be Fit. Cafetería, eventos, cumpleaños y nutrición siguen siendo
// las pantallas de Be Fit con esta marca (se abren con `alVista`).
// ─────────────────────────────────────────────────────────────────────────────

const CLAVE_PORTADA = 'alma_portada_vista';
const CLAVE_TEMA = 'alma_tema';
const portadaVista = () => { try { return Boolean(sessionStorage.getItem(CLAVE_PORTADA)); } catch { return false; } };

export default function AlmaApp({ cfg, vista, alVista, altoEncabezado, claseInicial = null, pase, alPase: setPase }) {
  useLetra();
  const [clase, setClase] = useState(claseInicial); // { clase, fecha }; la inicial llega del sitio
  const [portada, setPortada] = useState(() => !portadaVista());
  const [avisos, setAvisos] = useState(false);
  const [planes, setPlanes] = useState(false);
  // El tema es preferencia de quien ve la demo (este navegador).
  const [tema, setTemaEstado] = useState(() => { try { return localStorage.getItem(CLAVE_TEMA) || 'claro'; } catch { return 'claro'; } });
  const setTema = (t) => { setTemaEstado(t); try { localStorage.setItem(CLAVE_TEMA, t); } catch { /* sin almacenamiento */ } };
  const abrirClase = (cl, fecha) => setClase({ clase: cl, fecha });
  const entrar = () => { try { sessionStorage.setItem(CLAVE_PORTADA, '1'); } catch { /* sin almacenamiento */ } setPortada(false); window.scrollTo({ top: 0 }); };

  // Desde afuera del teléfono (telefono/Escenario.jsx) se pide otra pantalla: se cierra lo que estuviera abierto.
  useEffect(() => { const f = () => { setPortada(false); setClase(null); setAvisos(false); setPlanes(false); }; window.addEventListener('alma-despeja', f); return () => window.removeEventListener('alma-despeja', f); }, []);

  return (
    <div className="alma-app ak" data-tema={tema} style={{ '--alto': `${altoEncabezado}px` }}>
      {portada ? <Portada cfg={cfg} alEntrar={entrar} /> : (
        <>
          {vista === 'portal' && <Inicio cfg={cfg} alAbrirClase={abrirClase} alPase={() => setPase(true)} alIr={alVista} alAvisos={() => setAvisos(true)} alPlanes={() => setPlanes(true)} />}
          {vista === 'agenda' && <Clases alAbrirClase={abrirClase} />}
          {vista === 'evolucion' && <Progreso />}
          {vista === 'yo' && <Yo cfg={cfg} alAbrirClase={abrirClase} alPlanes={() => setPlanes(true)} tema={tema} alTema={setTema} />}
          <Barra vista={vista} alIr={alVista} alPase={() => setPase(true)} />
        </>
      )}
      {/* Capa de hojas: por encima de la barra y con las variables del tema (ver Hoja en piezas.jsx). */}
      <div id="alma-hojas" style={{ position: 'relative', zIndex: 9400 }} />
      {clase && <HojaClase clase={clase.clase} fecha={clase.fecha} cfg={cfg} alCerrar={() => setClase(null)} alPlanes={() => { setClase(null); setPlanes(true); }} alVerPase={() => { setClase(null); setPase(true); }} />}
      <Pase abierto={pase} alCerrar={() => setPase(false)} />
      <HojaAvisos abierta={avisos} alCerrar={() => setAvisos(false)} />
      <Planes abierta={planes} alCerrar={() => setPlanes(false)} />
      <InsigniaNueva />
    </div>
  );
}
