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
  porGrupo: 12,                                                 // EJEMPLO
  // Aquí va el logo de la escuela cuando lo manden (ej. '/cricri/logo.svg'). Mientras esté vacío, el nombre se escribe con letra
  // en todos lados: cabecera, portón, credenciales, papeles y app. Es de ellos: no se dibuja uno parecido.
  logo: '',
};

// Minutos desde la medianoche. La entrada de 8:30 está VISTA; la salida es de EJEMPLO.
export const HORARIO = { abre: 8 * 60, campana: 8 * 60 + 30, sale: 14 * 60, cierra: 15 * 60 };

export const COLEGIATURA = { kinder: 1900, primaria: 2300 };    // EJEMPLO, al mes
export const INSCRIPCION = 2600;                                // EJEMPLO, una vez por ciclo

// EJEMPLO: ninguna de estas personas trabaja ahí.
export const EQUIPO = [
  { id: 'e-dir', nombre: 'Beatriz Téllez Haro', corto: 'Directora Téllez', puesto: 'Dirección', foto: 'equipo-00' },
  { id: 'e-k1', nombre: 'Paola Rendón Vega', corto: 'Miss Paola', puesto: 'Titular de 1° de kínder', grado: 'k1', foto: 'equipo-01' },
  { id: 'e-k2', nombre: 'Maribel Osorio Luna', corto: 'Miss Maribel', puesto: 'Titular de 2° de kínder', grado: 'k2', foto: 'equipo-02' },
  { id: 'e-k3', nombre: 'Iván Cuéllar Prado', corto: 'Profe Iván', puesto: 'Titular de 3° de kínder', grado: 'k3', foto: 'equipo-03' },
  { id: 'e-p1', nombre: 'Rosalba Nieto Cruz', corto: 'Miss Rosalba', puesto: 'Titular de 1° de primaria', grado: 'p1', foto: 'equipo-04' },
  { id: 'e-p2', nombre: 'Gustavo Lara Peña', corto: 'Profe Gustavo', puesto: 'Titular de 2° de primaria', grado: 'p2', foto: 'equipo-05' },
  { id: 'e-p3', nombre: 'Ximena Badillo Ríos', corto: 'Miss Ximena', puesto: 'Titular de 3° de primaria', grado: 'p3', foto: 'equipo-06' },
  { id: 'e-p4', nombre: 'Daniel Arroyo Meza', corto: 'Profe Daniel', puesto: 'Titular de 4° de primaria', grado: 'p4', foto: 'equipo-07' },
  { id: 'e-p5', nombre: 'Silvia Camacho Ruiz', corto: 'Miss Silvia', puesto: 'Titular de 5° de primaria', grado: 'p5', foto: 'equipo-08' },
  { id: 'e-p6', nombre: 'Fátima Corona Jiménez', corto: 'Miss Fátima', puesto: 'Titular de 6° de primaria', grado: 'p6', foto: 'equipo-09' },
  { id: 'e-rec', nombre: 'Guadalupe Carreón Díaz', corto: 'Lupita', puesto: 'Recepción', foto: 'equipo-10' },
  { id: 'e-pta', nombre: 'Jesús Olmos Bravo', corto: 'Don Jesús', puesto: 'Puerta', foto: 'equipo-11' },
];
