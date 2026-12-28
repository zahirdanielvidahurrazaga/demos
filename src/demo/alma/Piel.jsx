import { useEffect } from 'react';
import { useLetra } from './letra';
import './piel.css';

// Las pantallas que siguen siendo de Be Fit (café, eventos, cumpleaños, nutrición y las secciones de Dirección) se visten con la marca de
// Alma desde fuera: esta pieza solo pone la clase `alma-piel` en <html> mientras una de ellas está abierta. Los colores salen de estudiosDemo.js.
export default function Piel() {
  useLetra();
  useEffect(() => { const h = document.documentElement; h.classList.add('alma-piel'); return () => h.classList.remove('alma-piel'); }, []);
  return null;
}
