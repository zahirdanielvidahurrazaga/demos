import { useEffect, useEffectEvent } from 'react';
import { useCierres } from '../../sitio/cierres';
import { useAhora } from '../../sitio/piezas';
import { marcaGrupo, marcaSerie, useSeguimiento } from '../almacen';
import { APP, EN_CLASE } from '../cuentasApp';
import { kgTxt, mideTxt, sesion } from '../cuentas';
import { EJERCICIOS } from '../datos';
import { hoyK, masDias } from '../dia';
import { queToca, sigueClase } from '../equipo';
import { esPersonal } from '../miApp';

// LO QUE TOCA ENTRENAR HOY, para quien lo pida: el modo entrenar del teléfono y la app del reloj leen y marcan lo mismo. En Elite es la rutina del coach; en las clases, lo de la clase que sigue. Si descansa, no hay rutina.
export function useRutina(suc, yo = APP[suc]) {
  const s = useSeguimiento(); const t = useAhora(); const cierra = useCierres(suc);
  if (suc === 'elite' && esPersonal(yo.plan)) { const x = sesion(s, yo.id, t.dia); if (!x) return null; return { titulo: x.titulo, ent: { titulo: x.titulo }, lista: x.ejs.map((e, j) => ({ id: e.ej, nombre: EJERCICIOS[e.ej].nombre, meta: mideTxt(e), peso: e.kg ? kgTxt(e) : null, series: e.series, hechas: Math.min(x.h[j]?.n || 0, e.series), descanso: e.descanso })), marca: (j, n) => marcaSerie(yo.id, t.dia, j, n) }; }
  const q = sigueClase(suc, t, cierra); if (!q) return null; const k = masDias(hoyK(), q.faltan); const toca = queToca(suc, q.dia, q.clase); const l = EN_CLASE[toca] || EN_CLASE.Calistenia; const g = s.grupo[yo.id]?.[k];
  return { titulo: toca, ent: { k, toca, lista: l, titulo: toca }, lista: l.map((e, j) => ({ id: e.como, nombre: e.nombre, meta: e.meta, series: e.series, hechas: g?.n[j] || 0, descanso: 60 })), marca: (j, n) => marcaGrupo(yo.id, k, j, n) };
}
/** El descanso que toca después de marcar una serie, venga del teléfono o del reloj. */
export function trasSerie(lista) { const i = lista.findIndex((x) => x.hechas < x.series); if (i < 0) return null; const x = lista[i]; return x.hechas ? { seg: x.descanso || 60, sigue: `${x.nombre}, serie ${x.hechas + 1}` } : { seg: lista[i - 1]?.descanso || 60, sigue: x.nombre }; }
/** El descanso es uno solo: si lo saltas o lo alargas en el reloj, también cambia en el teléfono. `que` = 'sigue' o los segundos de más. */
export const mueveDescanso = (que) => window.dispatchEvent(new CustomEvent('sn-descanso', { detail: que }));
export function useDescanso(alMover) { const f = useEffectEvent((e) => alMover(e.detail)); useEffect(() => { const g = (e) => f(e); window.addEventListener('sn-descanso', g); return () => window.removeEventListener('sn-descanso', g); }, []); }
export const mmss = (seg) => `${Math.floor(seg / 60)}:${String(Math.floor(seg % 60)).padStart(2, '0')}`;
export const conDecimas = (ms) => `${mmss(ms / 1000)}.${Math.floor((ms % 1000) / 100)}`;
