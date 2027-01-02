import { useEffect, useState } from 'react';
import { EJERCICIOS } from './datos';
import { cambia, hora, useSeguimiento } from './almacen';
import { hoyK } from './dia';
import { borraArchivo, guardaArchivo, traeArchivo } from './archivos';
import { HAY } from './clips';

export { HAY };

// LA BIBLIOTECA DE VIDEOS. Un clip por ejercicio, con el mismo atleta hecho en 3D de la portada (scripts/santuario/videos): aquí no sale nadie real.
// El coach puede cambiar cualquiera por uno suyo: en la demo se queda en este navegador (IndexedDB); en un gimnasio real se sube a la nube y le llega a sus clientes.
export const CLIP = (id) => `/santuario/ejercicios/${id}`;
/** Dónde pasa el movimiento en los que no ocupan todo el cuadro. */
export const MARCO = { femoral: 'piso', hollow: 'piso', lagartija: 'piso', plancha: 'piso', pike: 'piso', remo: 'piso', frontAhora: 'alto' };
export const TRABAJA = {
  dominada: ['Espalda', 'Bíceps'], dominadaSola: ['Espalda', 'Bíceps'], dominadaLenta: ['Espalda', 'Bíceps', 'Antebrazo'], remo: ['Espalda media', 'Bíceps'], escapular: ['Hombros', 'Espalda'],
  fondo: ['Pecho', 'Tríceps'], fondoSolo: ['Pecho', 'Tríceps'], pike: ['Hombros', 'Tríceps'], lagartija: ['Pecho', 'Tríceps', 'Abdomen'],
  pistol: ['Muslo', 'Glúteos', 'Equilibrio'], sentadilla: ['Muslo', 'Glúteos'], zancada: ['Muslo', 'Glúteos'], femoral: ['Parte de atrás del muslo'],
  hollow: ['Abdomen'], piernas: ['Abdomen', 'Cadera'], frontAhora: ['Espalda', 'Abdomen'], plancha: ['Hombros', 'Abdomen'], manos: ['Hombros', 'Equilibrio'], muscle: ['Espalda', 'Pecho', 'Tríceps'],
};
export const OCUPA = { dominada: 'Barra y disco', dominadaSola: 'Barra', dominadaLenta: 'Barra', remo: 'Anillas', escapular: 'Barra', fondo: 'Paralelas y disco', fondoSolo: 'Paralelas', pike: 'Sin equipo', lagartija: 'Sin equipo', pistol: 'Sin equipo', sentadilla: 'Con o sin barra', zancada: 'Caja y mancuernas', femoral: 'Rodillo para talones', hollow: 'Tapete', piernas: 'Barra', frontAhora: 'Barra', plancha: 'Paralelas bajas', manos: 'Sin equipo', muscle: 'Barra' };
/** El error que más se ve en cada uno. */
export const CUIDA = {
  dominada: 'No te columpies para subir.', dominadaSola: 'No te columpies para subir.', dominadaLenta: 'No te sueltes en la última parte.', remo: 'No dejes caer la cadera.', escapular: 'No dobles los codos.', fondo: 'No subas los hombros a las orejas.', fondoSolo: 'No subas los hombros a las orejas.', pike: 'No bajes la cabeza entre las manos: va adelante.', lagartija: 'No hundas la espalda baja.', pistol: 'No despegues el talón.', sentadilla: 'No metas las rodillas.', zancada: 'No te apoyes en el pie de atrás.', femoral: 'No dobles la cadera al bajar.', hollow: 'No despegues la espalda baja.', piernas: 'No uses impulso.', frontAhora: 'No dobles los brazos.', plancha: 'No dobles los brazos.', manos: 'No arquees la espalda.', muscle: 'No pases un codo antes que el otro.',
};
const limpio = (t) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
/** Busca por nombre, músculo o equipo. */
export const encuentra = (texto, grupo) => { const q = limpio(texto.trim()); return Object.entries(EJERCICIOS).filter(([k, x]) => HAY.has(k) && (!grupo || x.grupo === grupo) && (!q || limpio([x.nombre, x.grupo, OCUPA[k], ...TRABAJA[k]].join(' ')).includes(q))).map(([k]) => k); };

// ── los videos del coach ──
export async function subeVideo(id, archivo, quien) { await guardaArchivo(`video:${id}`, archivo); cambia((s) => { s.propios[id] = { quien, k: hoyK(), hora: hora() }; }); }
export async function quitaVideo(id) { cambia((s) => { delete s.propios[id]; }); await borraArchivo(`video:${id}`).catch(() => {}); }
/** El video que toca enseñar: el del coach si ya subió uno, o el de la biblioteca. */
export function useClip(id) {
  const s = useSeguimiento(); const p = s.propios[id]; const marca = p ? `${id}${p.k}${p.hora}` : null; const [x, setX] = useState(null);
  useEffect(() => { if (!marca) return undefined; let u = null; let vivo = true; traeArchivo(`video:${id}`).then((b) => { if (b && vivo) { u = URL.createObjectURL(b); setX({ marca, u }); } }).catch(() => {}); return () => { vivo = false; if (u) URL.revokeObjectURL(u); }; }, [id, marca]);
  return { propio: x?.marca === marca && marca ? x.u : null, quien: p?.quien };
}
