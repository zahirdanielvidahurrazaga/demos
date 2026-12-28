import { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabase';
import { toLocalDateStr } from '../../../lib/dates';

// NUTRICIÓN, lo que no se ve. Las recetas, favoritas, el diario del día y la meta vienen de useAuth, igual que en Nutricion.jsx de Be Fit;
// aquí están el plan de cada mes (nutrition_plans, meal_plan_days) y los vasos de agua, que viven en el teléfono con la misma llave.

const BULTO = { 'Bowl de yogur griego y frutos rojos': 'yogur', 'Ensalada tibia de quinoa y aguacate': 'quinoa', 'Salmón al horno con espárragos': 'salmon', 'Smoothie verde post-clase': 'verde' };
/** El platillo de bulto de las recetas de la demo; si desde Dirección le suben foto, gana esa foto. */
export const fotoReceta = (r) => { const b = BULTO[r?.title]; const suya = r?.img && !r.img.startsWith('data:'); return b && !suya ? { src: `/alma/cafe/${b}.webp`, bulto: true } : { src: r?.img || null, bulto: false }; };

const ORDEN = ['Desayuno', 'Snack AM', 'Comida', 'Snack PM', 'Snack', 'Cena']; const lugar = (t) => { const i = ORDEN.indexOf(t); return i < 0 ? 99 : i; };
export const tiempos = (recetas) => [...new Set(recetas.map((r) => r.time).filter(Boolean))].sort((a, b) => lugar(a) - lugar(b));
const RIT = { Desayuno: 'soltar', 'Snack AM': 'activar', Comida: 'fluir', 'Snack PM': 'activar', Snack: 'activar', Cena: 'soltar' }; export const ritmoReceta = (r) => RIT[r?.time] || 'fluir';
/** Qué toca a esta hora: la primera receta de ese tiempo, o la primera de todas. */
export function tocaAhora(recetas) { const h = new Date().getHours(); const t = h < 11 ? ['Desayuno'] : h < 13 ? ['Snack AM', 'Snack'] : h < 17 ? ['Comida'] : h < 19 ? ['Snack PM', 'Snack'] : ['Cena']; return recetas.find((r) => t.includes(r.time)) || recetas[0] || null; }
export const kcal = (n) => Number(n || 0).toLocaleString('es-MX');

export const VASOS = 8;   // unos 2 litros
export function useAgua(userId) {
  const [llave] = useState(() => `befit_water_${userId || 'anon'}_${toLocalDateStr()}`);
  const [n, setN] = useState(() => { try { return parseInt(localStorage.getItem(llave) || '0', 10) || 0; } catch { return 0; } });
  useEffect(() => { try { localStorage.setItem(llave, String(n)); } catch { /* sin espacio */ } }, [n, llave]);
  return [n, setN];
}

/** El plan que le armó su coach y las comidas del mes que está viendo. */
export function usePlan(userId, activo, mes) {
  const [plan, setPlan] = useState(null); const [dias, setDias] = useState({}); const a = mes.getFullYear(); const m = mes.getMonth();
  useEffect(() => { if (!userId || !activo) return undefined; let vivo = true; supabase.from('nutrition_plans').select('plan_name, calories').eq('user_id', userId).eq('is_active', true).order('created_at', { ascending: false }).limit(1).maybeSingle().then(({ data }) => { if (vivo) setPlan(data || null); }); return () => { vivo = false; }; }, [userId, activo]);
  useEffect(() => { if (!userId || !activo) return undefined; let vivo = true; supabase.from('meal_plan_days').select('date, meals').eq('user_id', userId).gte('date', toLocalDateStr(new Date(a, m, 1))).lte('date', toLocalDateStr(new Date(a, m + 1, 0))).then(({ data }) => { if (vivo) setDias(Object.fromEntries((data || []).map((d) => [d.date, d.meals || []]))); }); return () => { vivo = false; }; }, [userId, activo, a, m]);
  return { plan, dias };
}
