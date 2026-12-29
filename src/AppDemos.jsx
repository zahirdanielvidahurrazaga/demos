import { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './index.css';
import { AuthProvider } from './context/AuthContext';
import Puerta, { EntrarConCodigo } from './demo/acceso/Puerta';

// ─────────────────────────────────────────────────────────────────────────────
// APLICACIÓN DEL DESPLIEGUE DE MAQUETAS
//
// Entrada SEPARADA de App.jsx a propósito. Bastaba con partir el árbol de rutas
// para que las pantallas del estudio cliente fueran inalcanzables, pero seguían
// COMPILÁNDOSE: los `lazy(() => import(...))` de App.jsx corren al cargar el
// módulo, aunque la rama que los usa esté muerta, así que Rollup conservaba los
// chunks de Landing, Admin y todo lo demás. Con una entrada propia, esos
// archivos ni existen en este despliegue.
//
// AuthProvider va SOLO en la ruta de la maqueta: entra con cuentas de prueba a
// la base de DEMOSTRACIONES (.env.demos), nunca a la de Be Fit Lab. El índice
// no necesita sesión.
//
// Todo pasa por la Puerta (src/demo/acceso): sin código de acceso válido solo
// se ve el candado.
// ─────────────────────────────────────────────────────────────────────────────

const IndiceDemos = lazy(() => import('./pages/IndiceDemos'));
const Demo = lazy(() => import('./pages/Demo'));
const PedidosDemo = lazy(() => import('./demo/pedidos/PedidosDemo'));
const GimnasioDemo = lazy(() => import('./demo/gimnasio/GimnasioDemo'));
const SantuarioDemo = lazy(() => import('./demo/santuario/SantuarioDemo'));
const SorteosDemo = lazy(() => import('./demo/sorteos/SorteosDemo'));
const ModelosDemo = lazy(() => import('./demo/modelos/ModelosDemo'));
const AutocinemaDemo = lazy(() => import('./demo/autocinema/AutocinemaDemo'));
const FloreriasDemo = lazy(() => import('./demo/florerias/FloreriasDemo'));
const RepartoDemo = lazy(() => import('./demo/reparto/RepartoDemo'));
const ClinicaDemo = lazy(() => import('./demo/clinica/ClinicaDemo'));
const RealEstateDemo = lazy(() => import('./demo/realestate/RealEstateDemo'));
const BuenBocadoDemo = lazy(() => import('./demo/bocado/BuenBocadoDemo'));
const BaristaDemo = lazy(() => import('./demo/cafeteria/BaristaDemo'));
const SafariDemo = lazy(() => import('./demo/safari/SafariDemo'));
const ArdaDemo = lazy(() => import('./demo/arda/ArdaDemo'));
const EscuelaDemo = lazy(() => import('./demo/escuela/EscuelaDemo'));

// Regreso de la pasarela de prueba (src/demo/PasarelaPrueba.jsx): el pago se
// "cobra" dentro de la maqueta de la que salió la compra.
function RegresoPago() {
  const orden = new URLSearchParams(window.location.search).get('orden') || '';
  let estudio = 'alma';
  try { estudio = sessionStorage.getItem('demo_actual') || 'alma'; } catch { /* sin almacenamiento */ }
  return <Navigate to={`/demo/${encodeURIComponent(estudio)}?pago=${encodeURIComponent(orden)}`} replace />;
}

export default function AppDemos() {
  return (
    <Router>
      <Suspense fallback={
        <div style={{
          height: '100vh', display: 'flex', alignItems: 'center',
          justifyContent: 'center', background: '#12161A', color: '#8E9BA8',
          fontFamily: "'Avenir Next', system-ui, sans-serif",
        }}>
          Cargando…
        </div>
      }>
        <Routes>
          {/* Link personal de cada prospecto: valida el código y lo manda a su demo. */}
          <Route path="/d/:codigo" element={<EntrarConCodigo />} />
          {/* Todo lo demás, índice incluido, pasa por el candado (src/demo/acceso). */}
          <Route path="*" element={
            <Puerta>
              <Routes>
                <Route path="/" element={<IndiceDemos />} />
                <Route path="/demo/:estudio" element={<AuthProvider><Demo /></AuthProvider>} />
                <Route path="/pago-prueba" element={<RegresoPago />} />
                {/* Pedidos en línea (cafeterías y restaurantes). Sin AuthProvider de
                    Be Fit: la maqueta lleva su propia sesión por rol. */}
                <Route path="/pedidos/:negocio" element={<PedidosDemo />} />
                {/* Gimnasio: control de acceso con QR y aforo en vivo. También con
                    sesión propia por rol, sin el AuthProvider de Be Fit. */}
                <Route path="/gimnasio/:negocio" element={<GimnasioDemo />} />
                {/* Santuario, calistenia en Puebla (prospecto real): su propia demo, sin base de datos. Va por encima de la de Atlas. */}
                <Route path="/gimnasio/santuario" element={<SantuarioDemo />} />
                {/* Sorteos con boletos: sin base de datos, todo en el navegador. */}
                <Route path="/sorteos/:negocio" element={<SorteosDemo />} />
                {/* Agencia de modelos: también sin base de datos. */}
                <Route path="/modelos/:negocio" element={<ModelosDemo />} />
                {/* Autocinema: también sin base de datos. */}
                <Route path="/autocinema/:negocio" element={<AutocinemaDemo />} />
                {/* Florería: también sin base de datos. */}
                <Route path="/florerias/:negocio" element={<FloreriasDemo />} />
                {/* Reparto de cerveza a restaurantes: también sin base de datos. */}
                <Route path="/reparto/:negocio" element={<RepartoDemo />} />
                {/* Clínica (nutrición, médico, dentista): también sin base de datos. */}
                <Route path="/clinica/:negocio" element={<ClinicaDemo />} />
                {/* Real estate (EE.UU., en inglés y sin marca KaiZen): solo scroll, sin base de datos. */}
                <Route path="/realestate/:negocio" element={<RealEstateDemo />} />
                {/* El Buen Bocado (proyecto de la uni): exposición con app, local 3D y marca, sin base de datos. */}
                <Route path="/comida/:negocio" element={<BuenBocadoDemo />} />
                {/* Barista Coffee Club (prospecto real): club con café gratis, POS, barra y app, sin base de datos. */}
                <Route path="/cafeteria/:negocio" element={<BaristaDemo />} />
                {/* Africam Safari (prospecto real): recorrido 3D con scroll y compra, página estática en un iframe. */}
                <Route path="/safari/:negocio" element={<SafariDemo />} />
                {/* Casa Arda (prospecto real): reservas, invitación que abre la puerta, anfitrión y dueño, sin base de datos. */}
                <Route path="/eventos/:negocio" element={<ArdaDemo />} />
                {/* Cri Cri, kínder y primaria en Apizaco (prospecto real): sitio, credenciales, puerta, salón y familias, sin base de datos. */}
                <Route path="/escuelas/:negocio" element={<EscuelaDemo />} />
                {/* Cualquier otra dirección regresa al índice: si una prospecta borra
                    el path del link, aterriza en algo tuyo y no en otra marca. */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Puerta>
          } />
        </Routes>
      </Suspense>
    </Router>
  );
}
