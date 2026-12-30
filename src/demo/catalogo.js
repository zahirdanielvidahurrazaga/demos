// ─────────────────────────────────────────────────────────────────────────────
// CATÁLOGO DE DEMOSTRACIONES
//
// Lo que anuncia el índice (la raíz del dominio de demos). Es distinto de
// `estudiosDemo.js`, que es el registro de lo que la ruta /demo/ sabe pintar:
//
//   · estudiosDemo.js  → maquetas que viven EN ESTE repo (hoy, pilates).
//   · catalogo.js      → todo lo que quieres enseñar, venga de donde venga.
//
// Una demo de punto de venta o de la escuela necesita el código de SU proyecto,
// así que no se puede renderizar desde aquí. Se despliega desde su propio repo
// y se lista con `url`. Por eso hay dos tipos de entrada:
//
//   tipo: 'interna' → `clave` apunta a un bloque de estudiosDemo.js
//   tipo: 'pedidos' → `clave` es un negocio de la demo de pedidos en línea
//                     (tabla pedidos_negocios, ruta /pedidos/<clave>)
//   tipo: 'gimnasio' → `clave` es un gimnasio de la demo de control de acceso
//                     (tabla gym_negocios, ruta /gimnasio/<clave>)
//   tipo: 'sorteos' / 'modelos' / 'autocinema' / 'florerias' / 'clinica' → maquetas sin base de datos (/sorteos/<clave>, /modelos/<clave>)
//   tipo: 'externa' → `url` a una demo desplegada aparte
//
// Para agregar una: un bloque más aquí. Nada más se toca.
// ─────────────────────────────────────────────────────────────────────────────

export const SECTORES = [
  {
    id: 'fitness',
    titulo: 'Estudios y gimnasios',
    descripcion: 'Reservas, lista de espera automática, control de acceso con QR, aforo en vivo y cobros.',
    demos: [
      {
        tipo: 'interna',
        clave: 'alma',
        nombre: 'Studio Alma',
        detalle: 'Pilates Reformer · Puebla',
        nota: 'estudio de ejemplo',
      },
      // Gimnasio de ejemplo (antes GYM Fitness Manhattan, prospecto real; desde el
      // 20-oct-2026 es genérico para enseñarlo a cualquier gimnasio).
      {
        tipo: 'gimnasio',
        clave: 'atlas',
        nombre: 'Atlas Fitness',
        detalle: 'Control de acceso con QR y aforo en vivo · Puebla',
        nota: 'gimnasio de ejemplo',
      },
      {
        tipo: 'gimnasio',
        clave: 'santuario',
        nombre: 'Santuario',
        detalle: 'Calistenia · una página por sucursal y seguimiento de cada coach con su cliente',
        nota: 'propuesta para Santuario',
      },
    ],
  },
  {
    id: 'comida',
    titulo: 'Cafeterías y restaurantes',
    descripcion: 'Pedidos en línea para llevar, en mesa con QR y a domicilio, con tablero de cocina y reparto.',
    demos: [
      {
        tipo: 'pedidos',
        clave: 'hoja',
        nombre: 'Hoja · cocina fit',
        detalle: 'Cafetería saludable · Puebla',
        nota: 'negocio de ejemplo',
      },
      {
        tipo: 'cafeteria',
        clave: 'barista',
        nombre: 'Barista Coffee Club',
        detalle: 'Club con café gratis, POS, barra y app · 4 sucursales',
        nota: 'propuesta para Barista',
      },
      {
        tipo: 'comida',
        clave: 'buenbocado',
        nombre: 'el buen bocado',
        detalle: 'Proyecto de la uni · app, local 3D y marca',
        nota: 'proyecto de Emprendimiento',
      },
    ],
  },

  {
    id: 'sorteos',
    titulo: 'Sorteos y rifas',
    descripcion: 'Boletos en línea: elegir números, apartar, subir comprobante y verificar pagos, con maquinita de la suerte.',
    demos: [
      {
        tipo: 'sorteos',
        clave: 'fortuna',
        nombre: 'Sorteos Fortuna',
        detalle: 'Camioneta, efectivo y moto · Puebla',
        nota: 'negocio de ejemplo',
      },
    ],
  },

  {
    id: 'modelos',
    titulo: 'Agencias de modelos',
    descripcion: 'Book en línea, castings y bookings con opción y cotización, app para las modelos, scouting y eventos.',
    demos: [
      {
        tipo: 'modelos',
        clave: 'kade',
        nombre: 'KADE Model Management',
        detalle: 'Moda, publicidad y pasarela · CDMX y Puebla',
        nota: 'agencia de ejemplo',
      },
    ],
  },

  {
    id: 'entretenimiento',
    titulo: 'Autocinemas y entretenimiento',
    descripcion: 'Cartelera, boletos con lugar en el mapa, pase QR, pedir comida al auto, entrada con lector y cocina por lugar.',
    demos: [
      {
        tipo: 'autocinema',
        clave: 'cocodrilo',
        nombre: 'Autocinema Cocodrilo',
        detalle: 'Autocinema y fuente de sodas · San Andrés Cholula',
        nota: 'propuesta de modernización',
      },
      {
        tipo: 'safari',
        clave: 'africam',
        nombre: 'Africam Safari · La ruta',
        detalle: 'Recorrido 3D con scroll y compra de boletos · Puebla',
        nota: 'propuesta de sitio inmersivo',
      },
      {
        tipo: 'eventos',
        clave: 'arda',
        nombre: 'Casa Arda',
        detalle: 'Noches de arte en terraza · reserva, invitación que abre la puerta',
        nota: 'propuesta para Casa Arda',
      },
    ],
  },

  {
    id: 'florerias',
    titulo: 'Florerías',
    descripcion: 'Catálogo por ocasión, arma tu ramo, entrega a domicilio el mismo día, foto del arreglo y de la entrega.',
    demos: [
      {
        tipo: 'florerias',
        clave: 'dalia',
        nombre: 'Dalia · casa floral',
        detalle: 'Florería con entrega a domicilio · Puebla',
        nota: 'florería de ejemplo',
      },
    ],
  },

  {
    id: 'reparto',
    titulo: 'Distribución y reparto',
    descripcion: 'Stock de la semana, pedidos que llegan por WhatsApp, repartidores y alertas de clientes que dejaron de pedir.',
    demos: [
      {
        tipo: 'reparto',
        clave: 'malta',
        nombre: 'Malta · reparto de cerveza',
        detalle: 'Distribuidora a restaurantes · Puebla',
        nota: 'distribuidora de ejemplo',
      },
    ],
  },

  {
    id: 'realestate',
    titulo: 'Real estate',
    descripcion: 'Landing de preventa con recorrido que avanza con el scroll, disponibilidad piso por piso y agenda de visitas. En inglés, para EE.UU.',
    demos: [
      {
        tipo: 'realestate',
        clave: 'halden',
        nombre: 'The Halden · Jersey City',
        detalle: 'Torre residencial frente a Manhattan · New Jersey',
        nota: 'desarrollo ficticio',
      },
    ],
  },

  // ── Plantillas para cuando existan. Se dejan comentadas a propósito: un
  // ── catálogo con enlaces muertos vende peor que uno corto.
  //
  {
    id: 'salud',
    titulo: 'Consultorios y clínicas',
    descripcion: 'Agenda en línea con anticipo, expediente, app del paciente con su plan de nutrición, recetas, odontograma y cobros.',
    demos: [
      {
        tipo: 'clinica',
        clave: 'raiz',
        nombre: 'Raíz · clínica integral',
        detalle: 'Nutrición, médico general y dentista · Puebla',
        nota: 'clínica de ejemplo',
      },
    ],
  },

  {
    id: 'educacion',
    titulo: 'Escuelas',
    descripcion: 'Sitio con inscripciones, credenciales para imprimir, entrada y salida con lector, recados entre la casa y la maestra, colegiaturas y evaluación.',
    demos: [
      {
        tipo: 'escuelas',
        clave: 'cri-cri',
        nombre: 'Cri Cri',
        detalle: 'Kínder y primaria · Apizaco',
        nota: 'propuesta para Cri Cri',
      },
    ],
  },

  // {
  //   id: 'comercio',
  //   titulo: 'Comercio y punto de venta',
  //   descripcion: 'Ventas, inventario, mayoreo, corte de caja y multi-sucursal.',
  //   demos: [
  //     { tipo: 'externa', url: 'https://demo-pos.tudominio.com',
  //       nombre: 'Jarciería de ejemplo', detalle: 'Mayoreo y menudeo · 2 sucursales' },
  //   ],
  // },
  // {
  //   id: 'residencial',
  //   titulo: 'Privadas y fraccionamientos',
  //   descripcion: 'Acceso con QR, reservas de amenidades y estados de cuenta.',
  //   demos: [...],
  // },
];

// Cuántas demos hay en total (el índice cambia de tono si solo hay una).
export const TOTAL_DEMOS = SECTORES.reduce((n, s) => n + s.demos.length, 0);

// A dónde lleva cada tarjeta.
export function destinoDe(demo) {
  if (demo.tipo === 'externa') return demo.url;
  if (demo.tipo === 'pedidos') return `/pedidos/${demo.clave}`;
  if (demo.tipo === 'gimnasio') return `/gimnasio/${demo.clave}`;
  if (demo.tipo === 'sorteos') return `/sorteos/${demo.clave}`;
  if (demo.tipo === 'modelos') return `/modelos/${demo.clave}`;
  if (demo.tipo === 'autocinema') return `/autocinema/${demo.clave}`;
  if (demo.tipo === 'florerias') return `/florerias/${demo.clave}`;
  if (demo.tipo === 'reparto') return `/reparto/${demo.clave}`;
  if (demo.tipo === 'clinica') return `/clinica/${demo.clave}`;
  if (demo.tipo === 'realestate') return `/realestate/${demo.clave}`;
  if (demo.tipo === 'comida') return `/comida/${demo.clave}`;
  if (demo.tipo === 'cafeteria') return `/cafeteria/${demo.clave}`;
  if (demo.tipo === 'safari') return `/safari/${demo.clave}`;
  if (demo.tipo === 'escuelas') return `/escuelas/${demo.clave}`;
  if (demo.tipo === 'eventos') return `/eventos/${demo.clave}`;
  return `/demo/${demo.clave}`;
}
