/* eslint-disable react-refresh/only-export-components */
import { useEffect, useState } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';

// PANTALLA COMPLETA, igual que en KADE (src/demo/modelos): un botón redondo abajo a la derecha que esconde la barra de demos y el letrero de «personas de ejemplo» y llena la pantalla. El diseño no cambia.
// Safari de iPhone no deja que una página llene la pantalla: ahí también se quitan la barra y el letrero, y la barra del navegador se encoge sola al bajar.
const enGrande = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
export function useCompleta() {
  const [completa, setCompleta] = useState(false);
  useEffect(() => { const f = () => { if (!enGrande()) setCompleta(false); }; const a = ['fullscreenchange', 'webkitfullscreenchange']; a.forEach((x) => document.addEventListener(x, f)); return () => a.forEach((x) => document.removeEventListener(x, f)); }, []);
  const alterna = () => {
    if (completa) { setCompleta(false); if (enGrande()) (document.exitFullscreen || document.webkitExitFullscreen).call(document)?.catch?.(() => {}); return; }
    setCompleta(true); const r = document.documentElement; (r.requestFullscreen || r.webkitRequestFullscreen)?.call(r)?.catch?.(() => {});
  };
  return [completa, alterna];
}
export default function BotonCompleta({ completa, alterna, enApp = false }) {
  const [avisa, setAvisa] = useState(false); const [antes, setAntes] = useState(completa); if (antes !== completa) { setAntes(completa); setAvisa(completa); }
  useEffect(() => { if (!avisa) return undefined; const i = setTimeout(() => setAvisa(false), 3600); return () => clearTimeout(i); }, [avisa]);
  return <button type="button" className={`sn-completa ${avisa ? 'avisa' : ''} ${enApp ? 'app' : ''}`} onClick={alterna} aria-pressed={completa} title={completa ? 'Salir de pantalla completa (Esc)' : 'Ver como sitio, a pantalla completa'}>{completa ? <Minimize2 size={16} /> : <Maximize2 size={16} />}<span>{completa ? 'Salir de pantalla completa' : 'Pantalla completa'}</span></button>;
}
