import { ADULTOS, EQUIPO, adulto, alumnosDe, completo, credencial, grado, versionDe } from '../datos';

// Cuentas de la impresión y las listas de credenciales (sin pantalla)
export const POR_HOJA = 9;
export const enHojas = (l) => Array.from({ length: Math.ceil(l.length / POR_HOJA) }, (_, i) => l.slice(i * POR_HOJA, (i + 1) * POR_HOJA));
// al voltear la hoja por el lado largo, la columna de la izquierda queda a la derecha
export const espejo = (h) => { const f = [...h, ...Array(POR_HOJA - h.length).fill(null)]; return [0, 1, 2].flatMap((r) => [f[r * 3 + 2], f[r * 3 + 1], f[r * 3]]); };
export const paginas = (n, papel, ambos) => (papel === 'pvc' ? n : Math.ceil(n / POR_HOJA)) * (ambos ? 2 : 1);

export const deAlumno = (e, a) => ({ clave: a.id, id: a.id, tipo: 'alumno', de: a, nombre: completo(a), corto: a.nombre, sub: grado(a.grado).nombre, ...credencial(e, a) });
export const deAdulto = (e, id) => { const x = adulto(e, id) || ADULTOS[id]; return { clave: id, id, tipo: 'adulto', de: id, nombre: x.nombre, corto: x.corto || x.nombre.split(' ')[0], sub: x.parentesco, v: versionDe(e, id), estado: x.foto ? e.cred[id]?.estado || 'entregada' : 'foto' }; };
export const delPersonal = (e, p) => ({ clave: p.id, id: p.id, tipo: 'personal', de: p, nombre: p.nombre, corto: p.corto, sub: p.puesto, v: versionDe(e, p.id), estado: e.cred[p.id]?.estado || 'entregada' });
export const listaDe = (e, grupo) => {
  if (grupo === 'personal') return EQUIPO.map((p) => delPersonal(e, p));
  if (grupo === 'familias') return [...new Set(alumnosDe(e).flatMap((a) => a.recogen))].filter((id) => adulto(e, id)?.foto).map((id) => deAdulto(e, id));
  return alumnosDe(e).filter((a) => a.grado === grupo).map((a) => deAlumno(e, a));
};
// los colores de la orilla que se corta: el fondo del frente y la franja de abajo (reverso y «sencilla»)
export const orillaDe = (x) => { const g = x.tipo === 'alumno' && grado(x.de.grado); return { '--f': g ? g.suave : x.tipo === 'personal' ? '#D6EEDB' : '#FFF8EA', '--p': g ? g.papel : '#2B9A48' }; };
