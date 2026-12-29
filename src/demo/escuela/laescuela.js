// ─────────────────────────────────────────────────────────────────────────────
// CRI CRI — LOS DATOS DE LA ESCUELA, todos aquí. Es el único archivo que hay que
// cambiar cuando la escuela confirme los suyos.
//
// ⚠️ EJEMPLO = inventado para la demo. VISTO = salió en Google (28-dic-2026) y la
// escuela todavía no lo confirma. Lo demás de la demo (personas, retratos,
// matrículas, pagos) también es inventado.
// ─────────────────────────────────────────────────────────────────────────────

export const ESCUELA = {
  nombre: 'Cri Cri',
  nivel: 'Kínder y primaria',                                   // lo dijo Zahir: en Google todavía sale solo como preescolar
  ciudad: 'Apizaco, Tlaxcala',
  direccion: 'Venustiano Carranza 901, Apizaco, Tlaxcala',      // VISTO
  telefono: '241 555 0190',                                     // EJEMPLO
  correo: 'hola@ejemplo.mx',                                    // EJEMPLO
  cct: { kinder: '29PJN0000X', primaria: '29PPR0000X' },        // EJEMPLO
  directora: 'Beatriz Téllez Haro',                             // EJEMPLO
  ciclo: '2026–2027',
  siguiente: '2027–2028',
  porGrupo: 8,                                                  // EJEMPLO: cuántos caben por grado. Es una escuela chica: menos de 50 niños en total (lo dijo Zahir)
  // Aquí va el logo de la escuela cuando lo manden (ej. '/cricri/logo.svg'). Mientras esté vacío, el nombre se escribe con letra
  // en todos lados: cabecera, portón, credenciales, papeles y app. Es de ellos: no se dibuja uno parecido.
  logo: '',
};

// Minutos desde la medianoche. La entrada de 8:30 está VISTA; la salida es de EJEMPLO.
export const HORARIO = { abre: 8 * 60, campana: 8 * 60 + 30, sale: 14 * 60, cierra: 15 * 60 };

export const COLEGIATURA = { kinder: 1900, primaria: 2300 };    // EJEMPLO, al mes. No sale en el sitio: ahí los costos se dan en la visita (lo pidió Zahir el 29-dic). Sí en Dirección y en la app

// EJEMPLO: ninguna de estas personas trabaja ahí. `grados` = los grupos que lleva cada quien; en primaria, dos por maestra.
export const EQUIPO = [
  { id: 'e-dir', nombre: 'Beatriz Téllez Haro', corto: 'Directora Téllez', puesto: 'Dirección', foto: 'equipo-00' },
  { id: 'e-k1', nombre: 'Paola Rendón Vega', corto: 'Miss Paola', puesto: '1° de kínder', grados: ['k1'], foto: 'equipo-01' },
  { id: 'e-k2', nombre: 'Maribel Osorio Luna', corto: 'Miss Maribel', puesto: '2° de kínder', grados: ['k2'], foto: 'equipo-02' },
  { id: 'e-k3', nombre: 'Iván Cuéllar Prado', corto: 'Profe Iván', puesto: '3° de kínder', grados: ['k3'], foto: 'equipo-03' },
  { id: 'e-p1', nombre: 'Rosalba Nieto Cruz', corto: 'Miss Rosalba', puesto: '1° y 2° de primaria', grados: ['p1', 'p2'], foto: 'equipo-04' },
  { id: 'e-p3', nombre: 'Daniel Arroyo Meza', corto: 'Profe Daniel', puesto: '3° y 4° de primaria', grados: ['p3', 'p4'], foto: 'equipo-07' },
  { id: 'e-p5', nombre: 'Silvia Camacho Ruiz', corto: 'Miss Silvia', puesto: '5° y 6° de primaria', grados: ['p5', 'p6'], foto: 'equipo-08' },
  { id: 'e-rec', nombre: 'Guadalupe Carreón Díaz', corto: 'Lupita', puesto: 'Puerta y oficina', foto: 'equipo-10' },
];
