import { useSyncExternalStore } from 'react';

// LA SESIÓN. Quién entró desde el sitio, guardado en este navegador. SON CUENTAS DE EJEMPLO: no hay contraseñas de verdad ni base de datos, y ninguna se revisa.
// `rol` = qué pantalla se abre: la app del cliente, la del coach o Dirección.
export const CUENTAS = [
  { id: 'camila', nombre: 'Camila Duarte', correo: 'camila@ejemplo.mx', que: 'Cliente de Santuario', de: 'santuario', rol: 'cliente' },
  { id: 'daniel', nombre: 'Daniel Robles', correo: 'daniel@ejemplo.mx', que: 'Cliente de Elite', de: 'elite', rol: 'cliente' },
  { id: 'paola', nombre: 'Paola Quiroz', correo: 'paola@ejemplo.mx', que: 'Cliente de Cancún', de: 'cancun', rol: 'cliente' },
  { id: 'andrea', nombre: 'Andrea Luna', correo: 'andrea@ejemplo.mx', que: 'Coach de Elite', de: 'elite', rol: 'coach' },
  { id: 'direccion', nombre: 'Dirección', correo: 'direccion@ejemplo.mx', que: 'Las tres sucursales', de: 'santuario', rol: 'direccion' },
];
const LLAVE = 'santuario_sesion'; const oyen = new Set(); let id;
const toma = () => { if (id === undefined) { try { id = localStorage.getItem(LLAVE); } catch { id = null; } } return id; };
const pon = (v) => { id = v; try { if (v) localStorage.setItem(LLAVE, v); else localStorage.removeItem(LLAVE); } catch { /* sigue en memoria */ } oyen.forEach((f) => f()); };
export const entraA = (v) => pon(v); export const sal = () => pon(null);
export const useSesion = () => useSyncExternalStore((f) => { oyen.add(f); return () => oyen.delete(f); }, toma, toma);
export const cuentaDe = (v) => CUENTAS.find((c) => c.id === v) || null;
