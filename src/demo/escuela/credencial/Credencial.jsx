import { ADULTOS, ESCUELA, VIGENCIA, adulto, alumnosDe, codigoQR, credencial, grado, titular, versionDe } from '../datos';
import { Animal, Firma, Hojas, QR, Retrato } from '../marca';
import './credencial.css';

// ─────────────────────────────────────────────────────────────────────────────
// LA CREDENCIAL — CR80 vertical (54 × 85.6 mm), la medida de cualquier impresora
// de tarjetas y de cualquier portagafete. Todo adentro va en cqw (1 cqw = 0.54 mm),
// así la miniatura, la vista grande y la impresa son EL MISMO dibujo.
//
// El QR va por los dos lados porque el gafete siempre acaba volteado.
// Arriba al centro queda libre la zona de la perforación (14 × 3 mm).
// ─────────────────────────────────────────────────────────────────────────────

const Marca = ({ color }) => <span className="am-c-marca" style={{ color }}><Hojas size={100} /><b>Colegio<br />Amate</b></span>;
const Ranura = () => <i className="am-c-ranura" aria-hidden="true" />;

// orilla de brocha entre el color y el papel
const Brocha = ({ color }) => (
  <svg className="am-c-brocha" viewBox="0 0 540 46" preserveAspectRatio="none" fill={color} aria-hidden="true">
    <path d="M0 0H540V17C531 20 524 19 517 23C519 27 511 31 503 29C494 32 488 26 478 29C470 36 455 34 448 30C437 33 428 28 419 31C408 41 391 37 384 32C371 35 366 29 353 32C344 38 331 40 322 34C309 37 303 31 291 33C284 44 262 45 254 36C243 38 236 32 226 34C214 41 199 39 192 34C180 37 173 30 162 32C151 39 137 40 128 33C117 36 110 30 99 31C89 38 73 37 66 31C55 34 47 27 38 28C27 33 17 31 11 26L0 25Z" />
    <path d="M30 34C52 37 71 41 92 40C78 44 47 43 30 34ZM206 43C232 45 251 46 276 43C262 48 224 48 206 43ZM330 41C352 44 374 43 392 39C383 46 348 47 330 41ZM440 36C459 39 480 38 495 34C486 41 456 42 440 36Z" />
  </svg>
);

// el nombre siempre en un renglón: mientras más largo, más chico
const talla = (n, max = 1.08) => Math.min(max, n.length <= 6 ? 1.08 : 6.85 / n.length);
const NombreDe = ({ a }) => <h3 className="am-c-nombre" style={{ '--n': talla(a.nombre) }}>{a.nombre}</h3>;

// ── alumno ──
function FrenteAlumno({ a, v, plantilla }) {
  const g = grado(a.grado); const qr = codigoQR(a.id, v);
  const datos = <><NombreDe a={a} /><p className="am-c-ap">{a.apellidos}</p><p className="am-c-gr"><b>{g.nombre}</b>{g.singular}</p><p className="am-c-mat">{a.matricula}</p></>;
  if (plantilla === 'sello') {
    return (
      <div className="am-c sello" style={{ '--p': g.papel, '--s': g.sobre, '--k': g.color, '--h': g.hondo }}>
        <Ranura /><header><Marca color="var(--h)" /><span className="am-c-ciclo">{a.ciclo || ESCUELA.ciclo}</span></header>
        <div className={`am-c-foto ${a.foto ? '' : 'sin'}`}><Retrato a={a} /></div>
        <Animal de={g.animal} className="am-c-sello" />
        <div className="am-c-pie"><div>{datos}</div><QR valor={qr} className="am-c-qr" /></div>
      </div>
    );
  }
  if (plantilla === 'cartel') {
    return (
      <div className="am-c cartel" style={{ '--p': g.papel, '--s': g.sobre, '--k': g.color, '--h': g.hondo }}>
        <Ranura /><header><Marca color="var(--s)" /><span className="am-c-ciclo">{a.ciclo || ESCUELA.ciclo}</span></header>
        <Animal de={g.animal} className={`am-c-entero ${g.animal}`} />
        <div className={`am-c-foto ${a.foto ? '' : 'sin'}`}><Retrato a={a} /></div>
        <div className="am-c-pie"><div>{datos}</div><QR valor={qr} className="am-c-qr" /></div>
      </div>
    );
  }
  return (
    <div className="am-c asomado" style={{ '--p': g.papel, '--s': g.sobre, '--k': g.color, '--h': g.hondo }}>
      <div className="am-c-campo">
        <Animal de={g.animal} className={`am-c-asoma ${g.animal}`} />
        {a.foto && <Retrato a={a} className="am-c-retrato" />}
      </div>
      <Brocha color="#fff" />
      <Ranura /><header><Marca color="var(--s)" /><span className="am-c-ciclo">{a.ciclo || ESCUELA.ciclo}</span></header>
      <div className="am-c-pie"><div>{datos}</div><QR valor={qr} className="am-c-qr" /></div>
    </div>
  );
}

function ReversoAlumno({ e, a, v, datos }) {
  const g = grado(a.grado); const t = adulto(e, a.tutor); const otro = a.recogen.map((id) => adulto(e, id)).find((x) => x && x !== t && x.tel);
  return (
    <div className="am-c reverso" style={{ '--p': g.papel, '--s': g.sobre, '--k': g.color, '--h': g.hondo }}>
      <Ranura />
      <div className="am-c-lee"><QR valor={codigoQR(a.id, v)} className="am-c-qr" /><div><b>{a.matricula}</b><span>Válida hasta<br />{VIGENCIA}</span></div></div>
      <div className="am-c-bloque"><h4>Si me encuentras, llama</h4>{datos.tel
        ? [t, otro].filter(Boolean).map((x) => <p key={x.tel}><b>{x.tel}</b><span>{x.corto || x.nombre.split(' ')[0]}, {x.parentesco.toLowerCase()}</span></p>)
        : <p><b>{ESCUELA.telefono}</b><span>al colegio</span></p>}</div>
      <dl>
        {datos.sangre && <div><dt>Sangre</dt><dd>{a.sangre || 'Por capturar'}</dd></div>}
        {datos.salud && <div><dt>Salud</dt><dd>{a.salud || 'Sin alergias'}</dd></div>}
      </dl>
      <div className="am-c-firma"><Firma /><span>Beatriz Téllez Haro<br />Directora</span></div>
      <footer><Animal de={g.animal} /><p>{ESCUELA.direccion.replace(', Puebla', '')}<br />Tel. {ESCUELA.telefono} · CCT {ESCUELA.cct[g.nivel]}</p></footer>
    </div>
  );
}

// ── quien recoge ── el fondo son los colores de los grupos que puede recoger: se reconoce de lejos
function FrenteAdulto({ e, id, v }) {
  const ad = adulto(e, id); const hijos = alumnosDe(e).filter((x) => x.recogen.includes(id)); const n = Math.max(1, hijos.length);
  return (
    <div className="am-c adulto" style={{ '--p': '#fff', '--s': '#15151A', '--h': '#2342D6' }}>
      <div className="am-c-campo">{hijos.map((h, i) => <i key={h.id} style={{ background: grado(h.grado).papel, left: `${(i / n) * 100}%`, width: `${100 / n + 0.4}%` }} />)}{ad.foto ? <Retrato a={ad} className="am-c-retrato" /> : <span className="am-c-sin"><Hojas size={100} color="#fff" /></span>}</div>
      <Brocha color="#fff" />
      <Ranura /><header><Marca color={hijos[0] ? grado(hijos[0].grado).sobre : '#15151A'} /><span className="am-c-ciclo" style={{ color: hijos[0] ? grado(hijos[hijos.length - 1].grado).sobre : undefined }}>{ESCUELA.ciclo}</span></header>
      <div className="am-c-pie"><div><h3 className="am-c-nombre" style={{ '--n': talla(ad.corto || ad.nombre.split(' ')[0], 0.96) }}>{ad.corto || ad.nombre.split(' ')[0]}</h3><p className="am-c-ap">{ad.nombre.split(' ').slice(1).join(' ')}</p><p className="am-c-gr"><b>Puede recoger</b></p>
        <div className="am-c-caras">{hijos.slice(0, 4).map((h) => <span key={h.id} style={{ background: grado(h.grado).papel }}><Retrato a={h} chico /></span>)}<em>{hijos.slice(0, 2).map((h) => h.nombre).join(' y ')}</em></div></div>
        <QR valor={codigoQR(id, v)} className="am-c-qr" /></div>
    </div>
  );
}
function ReversoAdulto({ e, id, v }) {
  const ad = adulto(e, id); const hijos = alumnosDe(e).filter((x) => x.recogen.includes(id));
  return (
    <div className="am-c reverso adulto" style={{ '--p': '#2342D6', '--s': '#fff', '--h': '#2342D6' }}>
      <Ranura />
      <div className="am-c-lee"><QR valor={codigoQR(id, v)} className="am-c-qr" /><div><b>{ad.parentesco}</b><span>Válida hasta<br />{VIGENCIA}</span></div></div>
      <div className="am-c-bloque"><h4>Puede recoger a</h4>{hijos.slice(0, 4).map((h) => <p key={h.id}><span><b className="am-c-hijo">{h.nombre}</b>{grado(h.grado).nombre} · {titular(h.grado)?.corto}</span></p>)}</div>
      <p className="am-c-nota">Es personal. Si la pierdes avísanos: se cancela en el momento y la anterior deja de abrir la puerta.</p>
      <footer><Hojas size={100} /><p>{ESCUELA.direccion.replace(', Puebla', '')}<br />Tel. {ESCUELA.telefono}</p></footer>
    </div>
  );
}

// ── personal ──
function FrentePersonal({ p, v }) {
  const g = p.grado && grado(p.grado); const [n, ...ap] = p.nombre.split(' ');
  return (
    <div className="am-c personal" style={{ '--p': '#2342D6', '--s': '#fff', '--h': '#2342D6' }}>
      <div className="am-c-campo"><img src="/escuela/arbol.svg" alt="" className="am-c-arbol" /><Retrato a={p} className="am-c-retrato" /></div>
      <Brocha color="#fff" />
      <Ranura /><header><Marca color="#fff" /><span className="am-c-ciclo">{ESCUELA.ciclo}</span></header>
      <div className="am-c-pie"><div><h3 className="am-c-nombre" style={{ '--n': talla(n, 0.96) }}>{n}</h3><p className="am-c-ap">{ap.join(' ')}</p><p className="am-c-gr"><b>{p.puesto}</b></p>{g && <Animal de={g.animal} className="am-c-mini" />}</div><QR valor={codigoQR(p.id, v)} className="am-c-qr" /></div>
    </div>
  );
}
function ReversoPersonal({ p, v }) {
  return (
    <div className="am-c reverso adulto" style={{ '--p': '#2342D6', '--s': '#fff', '--h': '#2342D6' }}>
      <Ranura />
      <div className="am-c-lee"><QR valor={codigoQR(p.id, v)} className="am-c-qr" /><div><b>Personal</b><span>Válida hasta<br />{VIGENCIA}</span></div></div>
      <div className="am-c-bloque"><h4>Sirve para</h4><p><span>Registrar entrada y salida, y abrir el acceso de maestros.</span></p></div>
      <div className="am-c-firma"><Firma /><span>Beatriz Téllez Haro<br />Directora</span></div>
      <footer><Hojas size={100} /><p>{ESCUELA.direccion.replace(', Puebla', '')}<br />Tel. {ESCUELA.telefono}</p></footer>
    </div>
  );
}

// `de`: alumno, id de adulto o persona del equipo, según `tipo`
export function Credencial({ e, tipo = 'alumno', de, lado = 'frente', plantilla, datos, className = '', style }) {
  const frente = lado === 'frente'; const dis = e.diseno;
  let dibujo;
  if (tipo === 'alumno') { const v = credencial(e, de).v; dibujo = frente ? <FrenteAlumno a={de} v={v} plantilla={plantilla || dis.plantilla} /> : <ReversoAlumno e={e} a={de} v={v} datos={datos || dis} />; } else if (tipo === 'adulto') { const v = versionDe(e, de); dibujo = (adulto(e, de) || ADULTOS[de]) && (frente ? <FrenteAdulto e={e} id={de} v={v} /> : <ReversoAdulto e={e} id={de} v={v} />); } else { const v = versionDe(e, de.id); dibujo = frente ? <FrentePersonal p={de} v={v} /> : <ReversoPersonal p={de} v={v} />; }
  return <div className={`am-cred ${className}`} style={style}>{dibujo}</div>;
}

// La tarjeta con sus dos caras: se voltea sola o al tocarla
export function CredencialViva({ volteada = false, className = '', ...p }) {
  return (
    <div className={`am-cred-viva ${volteada ? 'volteada' : ''} ${className}`}>
      <div><Credencial {...p} lado="frente" /><Credencial {...p} lado="reverso" /></div>
    </div>
  );
}
