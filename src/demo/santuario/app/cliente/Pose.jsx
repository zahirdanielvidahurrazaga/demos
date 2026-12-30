/* eslint-disable react-refresh/only-export-components */
// LA PERSONA HACIENDO EL EJERCICIO, para el modo entrenar. Usa las mismas fotos sin fondo del sitio (sitio/Ejercicios.jsx): w, h y centro en metros; a y b, cuántos metros ocupa arriba y abajo de la barra.
// Solo hay foto de cinco posturas. Si el ejercicio es otro no se pone una que se parezca: se dibuja el aro con sus series.
const FOTOS = {
  colgado: { w: 1.1, h: 2.7, cx: 0, cz: -1.2, a: 0.1, b: 2.36, ancho: 1.1 }, dominada: { w: 1.2, h: 2.3, cx: 0, cz: -0.85, a: 0.18, b: 1.84, ancho: 1.2 }, front: { w: 2.4, h: 1.1, cx: 0.35, cz: -0.42, a: 0.12, b: 0.8, ancho: 2, corre: -0.42 },
  arriba: { w: 1.2, h: 2.5, cx: 0, cz: -0.1, a: 1.02, b: 0.98, ancho: 1.2 }, manos: { w: 1.2, h: 2.6, cx: 0, cz: 1.12, a: 2.36, b: 0.07, ancho: 1.2 },
};
const DE = { 'Dominada con peso': 'dominada', Dominada: 'dominada', 'Dominada bajando lento': 'dominada', Dominadas: 'dominada', 'Colgarse de la barra': 'colgado', 'Suspensión en barra': 'colgado', 'Jalón escapular': 'colgado', 'Front lever': 'front', 'Fondo con peso': 'arriba', 'Fondo en paralelas': 'arriba', 'Fondos en paralelas': 'arriba', 'Muscle ups': 'arriba', 'Muscle up': 'arriba', 'Parada de manos': 'manos' };

export const fotoDe = (nombre) => DE[nombre] || null;
// en el reloj no cabe de cuerpo entero: se corta donde ya se entiende el ejercicio
const CORTA = { dominada: { a: 0.2, b: 1.08, ancho: 1.2 }, colgado: { a: 0.1, b: 1.2 }, arriba: { a: 1.02, b: 0.4 }, manos: { a: 1.34, b: 0.07 }, front: { a: 0.12, b: 0.74 } };
export function Pose({ id, corta = false }) {
  const f = corta ? { ...FOTOS[id], ...CORTA[id] } : FOTOS[id]; const s = f.corre || 0;
  return <div className={`ce-pose ${corta ? id : ''}`} aria-hidden="true"><div style={{ '--m': `min(calc(100cqh / ${(f.a + f.b).toFixed(2)}), calc(100cqw / ${f.ancho}))`, '--y': `calc((100cqh - ${(f.a + f.b).toFixed(2)} * var(--m)) / 2 + ${f.a} * var(--m))` }}><i className="sd-barra" />
    <img src={`/santuario/camino/${id}.webp`} alt="" draggable="false" style={{ width: `calc(${f.w} * var(--m))`, height: `calc(${f.h} * var(--m))`, left: `calc(50% + ${(f.cx + s - f.w / 2).toFixed(3)} * var(--m))`, top: `calc(var(--y) - ${(f.cz + f.h / 2).toFixed(3)} * var(--m))` }} /></div></div>;
}
/** El aro de las series: un tramo por serie; los hechos se llenan y el que sigue late. */
export function Aro({ series, hechas }) {
  const hueco = series > 1 ? 0.022 : 0; const largo = 1 / series - hueco;
  return <div className="ce-aro series"><svg viewBox="0 0 200 200" aria-hidden="true">{Array.from({ length: series }, (_, k) => <circle key={k} cx="100" cy="100" r="92" pathLength="1" className={k < hechas ? 'ya' : k === hechas ? 'va' : ''} style={{ strokeDasharray: `${largo} ${1 - largo}`, strokeDashoffset: -(k / series + hueco / 2) }} />)}</svg><span>Serie</span><b>{hechas + 1}</b><span>de {series}</span></div>;
}
