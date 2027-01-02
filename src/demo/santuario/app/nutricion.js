import { CLIENTES } from './datos';
import { cambia, hora } from './almacen';
import { ahora } from '../sitio/piezas';
import { hoyK, masDias } from './dia';

// LA NUTRICIÓN. Se mide en porciones con la mano (palma, puño, pulgar), no en calorías: es más fácil de seguir y no obliga a pesar la comida. PLANES Y PERSONAS DE EJEMPLO.
// El plan lo firma la nutrióloga; el coach ve qué comió cada quien y le contesta.
export const NUTRIOLOGA = 'Laura Ríos';
export const GRUPO = [['v', 'Verduras', 'un puño'], ['p', 'Proteína', 'una palma'], ['c', 'Cereales y fruta', 'un puño'], ['g', 'Grasas buenas', 'un pulgar']];
export const VASO = 250;
const o = (t, p, v, c, g) => ({ t, p: { p, v, c, g } });
const COMIDAS = [
  { id: 'des', nombre: 'Desayuno', hora: '8:30 a.m.', ops: [o('Tres huevos con nopales, dos tortillas y medio aguacate', 2, 1, 1, 1), o('Yogur griego con avena, plátano y nuez', 2, 0, 2, 1), o('Omelette de espinaca con pan integral', 2, 1, 1, 1)] },
  { id: 'com', nombre: 'Comida', hora: '2:30 p.m.', ops: [o('Pechuga asada con arroz, frijoles y ensalada', 2, 2, 2, 0), o('Pescado a la plancha con papa y verduras', 2, 2, 1, 1), o('Bistec con ensalada y dos tortillas', 2, 2, 1, 1)] },
  { id: 'col', nombre: 'Colación', hora: '5:30 p.m.', ops: [o('Fruta con queso panela', 1, 0, 1, 0), o('Licuado de proteína con plátano', 1, 0, 1, 0), o('Jícama con limón y almendras', 0, 1, 0, 1)] },
  { id: 'cen', nombre: 'Cena', hora: '9:00 p.m.', ops: [o('Tacos de pollo con nopales y salsa', 2, 2, 1, 1), o('Atún con ensalada y tostadas', 2, 2, 1, 1), o('Caldo de pollo con verduras', 2, 2, 1, 0)] },
];
export const METAS = { v: 5, p: 7, c: 5, g: 2, agua: 10 }; // el agua, en vasos de 250 ml
const NOTA = { daniel: 'Día de jalón o pierna: agrega un puño de arroz en la comida.', emilio: 'Si viajas, lleva la colación contigo.', regina: 'Desayuna antes de entrenar.', tomas: 'Está preparando competencia: no se salta comidas.', valeria: 'Come despacio y sin pantalla.', bruno: 'Más verdura en la cena.' };
/** El plan con el que empieza alguien nuevo. */
export const planBase = () => ({ de: NUTRIOLOGA, nota: '', metas: { ...METAS }, comidas: COMIDAS.map((x) => ({ ...x, elige: 0 })) });
/** El plan de alguien. Quien solo lleva clases no tiene uno guardado: ve el base, y se le guarda en cuanto cambia algo. */
const BASE = planBase(); export const planDe = (s, id) => s.plan[id] || BASE; const suyo = (s, id) => (s.plan[id] ??= planBase());
export const planesDeArranque = () => Object.fromEntries(CLIENTES.map((c) => [c.id, { de: NUTRIOLOGA, nota: NOTA[c.id], metas: { ...METAS }, comidas: COMIDAS.map((x) => ({ ...x, elige: 0 })) }]));
/** Lo que llevan registrado los últimos seis días y lo de hoy, según la hora. */
export function comidaDeArranque() {
  const { min } = ahora(); const A = [510, 870, 1050, 1260];
  return Object.fromEntries(CLIENTES.map((c, i) => [c.id, Object.fromEntries([6, 5, 4, 3, 2, 1, 0].map((d) => { const hechas = {}; COMIDAS.forEach((m, j) => { const falta = (d * 5 + i * 3 + j * 7) % (c.id === 'daniel' ? 9 : 5) === 0; if (d ? falta : c.id === 'daniel' ? j > 0 || min < A[0] + 20 : falta || min < A[j] + 20) return; const k = (d + j + i) % 3; hechas[m.id] = { t: m.ops[k].t, p: m.ops[k].p, hora: m.hora }; }); return [masDias(hoyK(), -d), { hechas, agua: d ? 7 + ((d + i) % 4) : Math.min(8, Math.max(0, Math.floor((min - 420) / 100))), dice: d === 1 && c.id === 'daniel' ? { cen: { de: 'Andrea', t: 'Muy bien esa cena. Hoy cuida la verdura en la comida.' } } : {} }]; }))]));
}
const vacio = () => ({ hechas: {}, agua: 0, dice: {} });
export const elDia = (s, id, k) => s.comida[id]?.[k] || vacio();
const dia = (s, id, k) => ((s.comida[id] ??= {})[k] ??= vacio());
/** Suma las porciones de un día. */
export const porciones = (x) => Object.values(x.hechas).reduce((t, h) => { for (const [k] of GRUPO) t[k] += h.p[k]; return t; }, { v: 0, p: 0, c: 0, g: 0 });
/** De 0 a 100: qué tanto siguió su plan ese día. No se pasa de 100 por comer más. */
export const sigue = (x, metas) => { const p = porciones(x); const l = GRUPO.map(([k]) => Math.min(1, metas[k] ? p[k] / metas[k] : 1)); return Math.round((l.reduce((a, b) => a + b, 0) / l.length) * 100); };
export const comio = (id, m, h) => cambia((s) => { dia(s, id, hoyK()).hechas[m] = { ...h, hora: hora() }; });
export const quitaComida = (id, m) => cambia((s) => { delete dia(s, id, hoyK()).hechas[m]; });
export const tomaAgua = (id, n) => cambia((s) => { const d = dia(s, id, hoyK()); const meta = planDe(s, id).metas.agua; d.agua = Math.max(0, Math.min(20, d.agua + n)); ((s.habitos[id] ??= {})[hoyK()] ??= {}).agua = d.agua >= meta; });
export const eligeOpcion = (id, m, n) => cambia((s) => { suyo(s, id).comidas.find((x) => x.id === m).elige = n; });
export const ponMetaComida = (id, k, n) => cambia((s) => { suyo(s, id).metas[k] = n; });
export const ponComida = (id, m, t) => cambia((s) => { const c = suyo(s, id).comidas.find((x) => x.id === m); c.ops[c.elige].t = t; });
export const ponNotaPlan = (id, t) => cambia((s) => { suyo(s, id).nota = t; });
export const comenta = (id, k, m, de, t) => cambia((s) => { (dia(s, id, k).dice ??= {})[m] = { de, t }; });
/** La lista del súper de la semana, por pasillo, según lo que escogió. */
const PASILLO = [['Frutas y verduras', [['nopales', 'Nopales'], ['aguacate', 'Aguacate'], ['ensalada', 'Lechuga y jitomate'], ['verduras', 'Calabaza y zanahoria'], ['espinaca', 'Espinaca'], ['plátano', 'Plátano'], ['fruta', 'Fruta de temporada'], ['jícama', 'Jícama y limón'], ['papa', 'Papa'], ['salsa', 'Tomate y chile para salsa']]], ['Carnes, huevo y lácteos', [['huevos', 'Huevo'], ['omelette', 'Huevo'], ['pechuga', 'Pechuga de pollo'], ['pollo', 'Pollo'], ['pescado', 'Pescado blanco'], ['bistec', 'Bistec'], ['yogur', 'Yogur griego sin azúcar'], ['panela', 'Queso panela'], ['atún', 'Atún en agua']]], ['Despensa', [['tortillas', 'Tortilla de maíz'], ['tacos', 'Tortilla de maíz'], ['arroz', 'Arroz'], ['frijoles', 'Frijoles'], ['avena', 'Avena'], ['nuez', 'Nuez'], ['almendras', 'Almendras'], ['pan', 'Pan integral'], ['tostadas', 'Tostadas horneadas'], ['proteína', 'Proteína en polvo']]]];
export const super_ = (plan) => { const t = plan.comidas.map((c) => c.ops[c.elige].t.toLowerCase()).join(' ').split(/[^a-záéíóúñ]+/); return PASILLO.map(([n, l]) => [n, [...new Set(l.filter(([p]) => t.includes(p)).map(([, x]) => x))]]).filter(([, l]) => l.length); };
export const tacha = (id, x) => cambia((s) => { const l = (s.super[id] ??= []); s.super[id] = l.includes(x) ? l.filter((q) => q !== x) : [...l, x]; });
