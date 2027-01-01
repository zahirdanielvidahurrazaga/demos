import { useSyncExternalStore } from 'react';
import { ahoraMismo, cambia } from './almacen';

// LA SESIÓN. Quién entró desde el sitio o desde la app, guardado en este navegador. SON CUENTAS DE EJEMPLO: no hay base de datos, ninguna contraseña se revisa y la que se escribe al crear una cuenta NO SE GUARDA en ningún lado.
// `rol` = qué pantalla se abre: la app del cliente, la del coach o Dirección. Una cuenta nueva no tiene `cliente` hasta que se inscribe.
export const CUENTAS = [
  { id: 'daniel', nombre: 'Daniel Robles', correo: 'daniel@ejemplo.mx', que: 'Cliente de Elite', de: 'elite', rol: 'cliente', cliente: 'daniel' },
  { id: 'andrea', nombre: 'Andrea Luna', correo: 'andrea@ejemplo.mx', que: 'Coach de Elite', de: 'elite', rol: 'coach' },
  { id: 'direccion', nombre: 'Dirección', correo: 'direccion@ejemplo.mx', que: 'Las tres sucursales', de: 'elite', rol: 'direccion' },
  { id: 'camila', nombre: 'Camila Duarte', correo: 'camila@ejemplo.mx', que: 'Cliente de Santuario', de: 'santuario', rol: 'cliente', cliente: 'camila' },
  { id: 'paola', nombre: 'Paola Quiroz', correo: 'paola@ejemplo.mx', que: 'Cliente de Cancún', de: 'cancun', rol: 'cliente', cliente: 'paola' },
];
const LLAVE = 'santuario_sesion'; const oyen = new Set(); let id;
const toma = () => { if (id === undefined) { try { id = localStorage.getItem(LLAVE); } catch { id = null; } } return id; };
const pon = (v) => { id = v; try { if (v) localStorage.setItem(LLAVE, v); else localStorage.removeItem(LLAVE); } catch { /* sigue en memoria */ } oyen.forEach((f) => f()); };
export const entraA = (v) => pon(v); export const sal = () => pon(null);
export const useSesion = () => useSyncExternalStore((f) => { oyen.add(f); return () => oyen.delete(f); }, toma, toma);
export const todas = () => [...CUENTAS, ...ahoraMismo().cuentas];
export const cuentaDe = (v) => (v && todas().find((c) => c.id === v)) || null;
export const conCorreo = (correo) => todas().find((c) => c.correo === correo.trim().toLowerCase());
export const bienCorreo = (v) => /^\S+@\S+\.\S+$/.test(v.trim());
/** Crea una cuenta y deja la sesión abierta. Solo guarda nombre, correo y WhatsApp. */
export function registra({ nombre, correo, cel, de }) { const c = { id: `u${Date.now()}`, nombre: nombre.trim(), correo: correo.trim().toLowerCase(), cel: cel.replace(/\D/g, ''), que: 'Cuenta nueva', de: de || 'santuario', rol: 'cliente', nueva: true, cliente: null }; cambia((s) => { s.cuentas.push(c); }); pon(c.id); return c; }
