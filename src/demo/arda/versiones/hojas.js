import { LETRAS } from './textos';

// Las hojas claras del pabellón (Ficha, Taquilla, Muro y Familia Arda) van con
// Cormorant, la letra que eligió Zahir (19-dic). La misma etiqueta que pone
// VersionC: si ya está, no se vuelve a pedir.
export function cargarSerif() {
  const L = LETRAS.cormorant;
  const id = `av-letra-${L.nombre}`;
  if (document.getElementById(id)) return;
  const l = document.createElement('link'); l.id = id; l.rel = 'stylesheet'; l.href = L.url; document.head.appendChild(l);
}

// el canal de difusión de Instagram de Casa Arda se llama «Familia Arda»
// (el link directo al canal lo pasan ellos; mientras, su perfil)
export const CANAL_IG = 'https://www.instagram.com/casa.arda/';

// las tres actividades con fecha: las usan la taquilla y el calendario del sitio
export const ACTIVIDADES = [
  { tipo: 'arte', dias: 'Martes a sábado', desde: 397 },
  { tipo: 'neon', dias: 'Jueves', desde: 447 },
  { tipo: 'taller', dias: 'Sábados por la tarde', desde: 650 },
];
