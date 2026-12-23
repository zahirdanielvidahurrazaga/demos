import { useEffect, useState } from 'react';
import { alCambiar, apagar, prender, sonando } from './sonido';

// Textos que comparten las versiones (A y C se reusan en la E).
export const CAPITULOS = [
  { nombre: 'La calle', texto: ['Puebla, jueves.', 'Ocho cuarenta de la noche.'] },
  { nombre: 'La puerta', texto: ['No tiene letrero.', 'La dirección te llega cuando reservas.'] },
  { nombre: 'La subida', texto: ['Tres pisos de escalera.', 'Arriba ya se oye la música.'] },
  { nombre: 'La Estrella', texto: ['Y entonces la ves,', 'a la altura de los ojos.'] },
  { nombre: 'El lienzo', texto: ['Nadie sabe pintar cuando llega.', 'Alguien te enseña, trazo por trazo.'] },
  { nombre: 'La cena', texto: ['Tres tiempos, una copa', 'y las velas que no se apagan.'] },
  { nombre: 'Epílogo', texto: ['A las doce te vas', 'con tu noche bajo el brazo.'] },
];

export const SALAS = [
  {
    tipo: 'mirador', titulo: ['El', 'mirador'], linea: 'La Estrella de Puebla a la altura de tu copa.', dias: 'Todas las noches · 8 a 12', objeto: 'estrella',
    frase: 'Ochenta metros de rueda, 54 cabinas y miles de luces que cambian mientras cenas. Desde el barandal la tienes de frente, sin nada en medio.',
    incluye: ['Mesas de orilla: se apartan primero', 'Las luces cambian de patrón cada pocos minutos', 'Popocatépetl e Iztaccíhuatl al fondo en noches claras'],
  },
  {
    tipo: 'arte', titulo: ['Noche', 'de Arte'], linea: 'Una obra distinta cada noche, de cara a la Estrella.', dias: 'Martes a sábado · 8 a 12', objeto: 'caballete',
    incluye: ['Desde $397 por persona: lienzo, caballete y materiales', 'No necesitas saber pintar: la guía va paso a paso', 'Te vas con tu obra… y con un premio'],
  },
  {
    tipo: 'neon', titulo: ['Noche', 'Neón'], linea: 'Apagamos la luz y entras a otra dimensión: luz negra y pintura que brilla.', dias: 'Jueves · 8 a 12', objeto: 'neon',
    incluye: ['Pintura fluorescente y luz negra', 'La misma terraza, otra noche', 'Ven de blanco: también brilla'],
  },
  {
    tipo: 'taller', titulo: ['Talleres', 'gastroculturales'], linea: 'No venimos a enseñar recetas: venimos a despertar sentidos.', dias: 'Sábados · y ronqueo de atún en fechas especiales', objeto: 'olla',
    frase: 'Hay noches en que llega un atún entero a la terraza y se corta frente a ti: el ronqueo. Cada lomo se explica, se prueba y se cocina ahí mismo.',
    incluye: ['Ronqueo de atún en vivo (fechas especiales)', 'Cocinas con un chef invitado y te comes lo que hiciste', 'La historia detrás de cada corte y cada platillo'],
  },
  {
    tipo: 'privada', titulo: ['Terraza', 'privada'], linea: 'Toda la terraza para ustedes, desde 12 personas.', dias: 'Cualquier noche, con fecha', objeto: 'copa',
    frase: 'Tu propia noche en la terraza: cena, obra guiada para todos y la Estrella de fondo. Cumpleaños, pedidas, equipos de trabajo.',
    incluye: ['Desde 12 personas', 'Obra a escoger y cena de tres tiempos', 'Cotización en el momento'],
  },
];

export const VERSIONES = [
  { id: 'a', nombre: 'La noche en 7 capítulos', ref: 'Ivress' },
  { id: 'b', nombre: 'El lienzo', ref: 'Oryzo' },
  { id: 'c', nombre: 'El pabellón', ref: 'Cartier' },
  { id: 'd', nombre: 'Caer en la noche', ref: 'Sleep Well' },
  { id: 'e', nombre: 'La mezcla', ref: 'las cuatro' },
];

export function useSonido() {
  const [on, setOn] = useState(sonando());
  useEffect(() => alCambiar(setOn), []);
  return [on, () => (on ? apagar() : prender())];
}

// pantalla completa: se pide desde la entrada (antes de entrar) y desde la cabecera. El iPhone no la tiene, y el navegador
// de adentro de otras apps (Instagram, WhatsApp) la bloquea: ahí `puede` es false y el botón no sale.
const enGrande = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
export function useGrande() {
  const [grande, setGrande] = useState(enGrande);
  useEffect(() => {
    const f = () => setGrande(enGrande()); const avisos = ['fullscreenchange', 'webkitfullscreenchange'];
    avisos.forEach((a) => document.addEventListener(a, f));
    return () => avisos.forEach((a) => document.removeEventListener(a, f));
  }, []);
  const raiz = document.documentElement; const pedir = raiz.requestFullscreen || raiz.webkitRequestFullscreen;
  const alternar = () => {
    if (enGrande()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else pedir?.call(raiz)?.catch?.(() => {});
  };
  return { grande, alternar, puede: !!pedir && (document.fullscreenEnabled ?? document.webkitFullscreenEnabled) !== false };
}

// letras para escoger en el pabellón (?letra=instrument|bodoni|cormorant|gloock)
export const LETRAS = {
  instrument: { nombre: 'Instrument Serif', familia: "'Instrument Serif', Georgia, serif", url: 'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap' },
  bodoni: { nombre: 'Bodoni Moda', familia: "'Bodoni Moda', Georgia, serif", url: 'https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400;1,6..96,400&display=swap' },
  cormorant: { nombre: 'Cormorant', familia: "'Cormorant', 'Times New Roman', serif", url: 'https://fonts.googleapis.com/css2?family=Cormorant:wght@500;600&display=swap' },
  gloock: { nombre: 'Gloock', familia: "'Gloock', Georgia, serif", url: 'https://fonts.googleapis.com/css2?family=Gloock&display=swap' },
};
