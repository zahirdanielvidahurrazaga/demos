import { CAMPANA, EQUIPO, TOLERANCIA, adulto, alumno, codigoQR, dia, hora, juntos, leerQR, momentoDe, recogeA, versionDe } from '../datos';

// Qué significa lo que leyó el lector. No cambia nada: solo dice qué pantalla toca.
export function interpreta(e, texto, min) {
  const q = leerQR(texto);
  if (!q || q.falsa) return { tipo: 'falsa', imita: !!q };
  const a = alumno(e, q.id);
  if (a) {
    if (q.v !== versionDe(e, a.id)) return { tipo: 'cancelada', a };
    return delAlumno(e, a, min);
  }
  const p = EQUIPO.find((x) => x.id === q.id);
  if (p) return { tipo: 'equipo', p };
  const ad = adulto(e, q.id);
  if (!ad) return { tipo: 'falsa', imita: true };
  if (q.v !== versionDe(e, q.id)) return { tipo: 'cancelada', ad, quien: q.id };
  return recogeA(e, q.id).length ? { tipo: 'recoge', quien: q.id } : { tipo: 'vencido', ad, quien: q.id };
}

export function delAlumno(e, a, min) {
  const d = dia(e, a, min); const m = momentoDe(min);
  if (d.entro === null) return { tipo: 'entra', lista: [a], tarde: min > CAMPANA + TOLERANCIA };
  if (d.salio !== null || m === 'entrada') return { tipo: 'repetida', lista: [a], d };
  return a.solo && m === 'salida' ? { tipo: 'solo', lista: [a] } : { tipo: 'acompanado', a };
}

// En qué va cada alumno cuando alguien viene por él
export const vaEn = (d) => (d.salio !== null ? 'salio' : d.entro === null ? (d.falta ? 'falta' : 'espera') : d.llamado ? (d.va ? 'viene' : 'llamado') : 'salon');
export { juntos };
export const nombresDe = (l) => juntos(l.map((a) => a.nombre));
export const cortoDe = (ad) => ad.corto || ad.nombre.split(' ')[0];
export const quienFue = (e, d) => { const c = d.con && d.con !== 'solo' ? adulto(e, d.con) : null; return `Salió a las ${hora(d.salio)}${c ? ` con ${cortoDe(c)}` : ''}`; };

// Las credenciales que están sobre la mesa para probar sin lector, según la hora
export function pasesDe(e, min) {
  const m = momentoDe(min);
  const A = (id, nota, v) => { const a = alumno(e, id); return { id: `${id}${v || ''}`, tipo: 'alumno', de: a, nombre: a.nombre, nota, texto: codigoQR(id, v || versionDe(e, id)) }; };
  const R = (id, nota) => ({ id, tipo: 'adulto', de: id, nombre: cortoDe(adulto(e, id)), nota, texto: codigoQR(id, versionDe(e, id)) });
  const P = (id) => { const p = EQUIPO.find((x) => x.id === id); return { id, tipo: 'personal', de: p, nombre: p.corto, nota: 'Personal', texto: codigoQR(id) }; };
  const falsa = { id: 'otra', tipo: 'otra', nombre: 'De otra escuela', nota: '', texto: 'https://otra-escuela.mx/alumno/4417' };
  const raul = { id: 'a-raul', tipo: 'sin', de: adulto(e, 'a-raul'), nombre: 'Raúl', nota: 'Tío, no trae', noesta: { quien: 'a-raul', alumnos: adulto(e, 'a-raul').viene } };
  if (m === 'entrada') return [A('k2-0', '2° de kínder'), A('p4-1', '4° de primaria'), A('k1-4', '1° de kínder'), A('p6-7', '6° de primaria'), P('e-k2'), A('p2-6', 'La que perdió', 1), falsa];
  const solo = ['p6-1', 'p6-4', 'p6-5', 'p6-9'].find((id) => dia(e, alumno(e, id), min).salio === null);
  const pase = e.pases.find((p) => !p.usado && !p.deUltima);
  return [R('a-mariana', 'Mamá de dos'), raul, ...(m === 'salida' && solo ? [A(solo, 'Sale solo')] : []), A('p4-1', 'Quiere salir'), ...(pase ? [{ ...R(pase.id, 'Pase por hoy') }] : [R('a-itzel', 'Mamá de dos')]), P('e-rec'), falsa];
}
