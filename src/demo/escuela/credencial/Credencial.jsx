import { ADULTOS, ESCUELA, VIGENCIA, adulto, alumnosDe, codigoQR, credencial, grado, titular, versionDe } from '../datos';
import { CREMA } from '../ladrillos';
import { Amigo, Firma, Logo, QR, Retrato, Silueta } from '../marca';
import './credencial.css';

// ─────────────────────────────────────────────────────────────────────────────
// LA CREDENCIAL — CR80 vertical (54 × 85.6 mm), la medida de cualquier impresora
// de tarjetas y de cualquier portagafete. Todo adentro va en cqw (1 cqw = 0.54 mm),
// así la miniatura, la vista grande y la impresa son EL MISMO dibujo.
//
// Es la fachada de la escuela en chiquito: el niño sale del arco de bloques y el
// amigo de su grado lo acompaña. El QR va por los dos lados porque el gafete
// siempre acaba volteado. Arriba al centro queda libre la zona de la perforación
// (14 × 3 mm).
// ─────────────────────────────────────────────────────────────────────────────

const VERDE = '#2B9A48';
const Marca = ({ color }) => <span className="cc-c-marca"><Logo size="1em" abajo color={color} /></span>;
const Ranura = () => <i className="cc-c-ranura" aria-hidden="true" />;

// el arco de bloques, medido en décimas de cqw, de un solo color. `fondo` = lo que se ve por el portón; `claro` = el hueco entre bloques
const BLOQUES = (() => { const l = []; const cx = 500; const cy = 560; const r = 392; const n = 11; for (let i = 0; i < n; i += 1) { const t = Math.PI - (Math.PI * (i + 0.5)) / n; l.push([cx + Math.cos(t) * r, cy - Math.sin(t) * r, 90 - (t * 180) / Math.PI]); } for (let i = 0; i < 5; i += 1) [-1, 1].forEach((s) => l.push([cx + s * r, cy + 58 + i * 104, 0])); return l; })();
export const Arco = ({ color = '#3F74DD', otro = color, fondo = CREMA }) => (
  <svg className="cc-c-arco" viewBox="0 0 1000 1040" aria-hidden="true">
    {BLOQUES.map(([x, y, g], i) => <rect key={i} x={x - 48} y={y - 48} width="96" height="96" rx="15" transform={`rotate(${g} ${x} ${y})`} fill={x > 500 ? otro : color} />)}
    <path d="M160 1040V560a340 340 0 0 1 680 0v480z" fill={fondo} />
  </svg>
);
// la barda que separa la foto de los datos
const Barda = ({ color = '#fff' }) => <svg className="cc-c-barda" viewBox="0 0 1000 78" preserveAspectRatio="none" fill={color} aria-hidden="true"><path d="M0 78V30h111V0h111v30h111V0h112v30h111V0h111v30h111V0h111v30h111v48z" /></svg>;

// el nombre siempre en un renglón: mientras más largo, más chico
const talla = (n, max = 1.08) => Math.min(max, n.length <= 6 ? 1.08 : 6.85 / n.length);
const NombreDe = ({ a }) => <h3 className="cc-c-nombre" style={{ '--n': talla(a.nombre) }}>{a.nombre}</h3>;

// ── alumno ──
function FrenteAlumno({ a, v, plantilla }) {
  const g = grado(a.grado); const qr = codigoQR(a.id, v); const ciclo = <span className="cc-c-ciclo">{a.ciclo || ESCUELA.ciclo}</span>;
  const estilo = { '--p': g.papel, '--f': g.suave, '--s': g.tinta, '--h': g.hondo }; const arco = g.id === 'p6' ? '#4A59A8' : g.papel;
  const pie = <div className="cc-c-pie"><div><NombreDe a={a} /><p className="cc-c-ap">{a.apellidos}</p><p className="cc-c-gr"><b>{g.nombre}</b>{g.singular}</p><p className="cc-c-mat">{a.matricula}</p></div><QR valor={qr} className="cc-c-qr" /></div>;
  if (plantilla === 'sencilla') {
    return (
      <div className="cc-c sencilla" style={estilo}>
        <Ranura /><header><Marca color="var(--h)" />{ciclo}</header>
        <div className="cc-c-foto"><Retrato a={a} /></div><Amigo de={g.animal} className="cc-c-sello" />{pie}
      </div>
    );
  }
  if (plantilla === 'amigo') {
    return (
      <div className="cc-c amigo" style={estilo}>
        <Ranura /><header><Marca color="var(--s)" />{ciclo}</header>
        <Amigo de={g.animal} className="cc-c-entero" /><div className="cc-c-foto"><Retrato a={a} /></div>{pie}
      </div>
    );
  }
  return (
    <div className="cc-c castillo" style={estilo}>
      <div className="cc-c-campo"><Arco color={arco} fondo={g.id === 'p6' ? '#2A3570' : '#fff'} />{a.foto && <Retrato a={a} className="cc-c-retrato" />}</div>
      <Amigo de={g.animal} className={`cc-c-compa ${a.foto ? '' : 'solo'} ${g.animal}`} /><Barda />
      <Ranura /><header><Marca color="var(--s)" />{ciclo}</header>{pie}
    </div>
  );
}

function ReversoAlumno({ e, a, v, datos }) {
  const g = grado(a.grado); const t = adulto(e, a.tutor); const otro = a.recogen.map((id) => adulto(e, id)).find((x) => x && x !== t && x.tel);
  return (
    <div className="cc-c reverso" style={{ '--p': g.papel, '--s': g.sobre, '--h': g.hondo }}>
      <Ranura />
      <div className="cc-c-lee"><QR valor={codigoQR(a.id, v)} className="cc-c-qr" /><div><b>{a.matricula}</b><span>Válida hasta<br />{VIGENCIA}</span></div></div>
      <div className="cc-c-bloque"><h4>Si me encuentras, llama</h4>{datos.tel
        ? [t, otro].filter(Boolean).map((x) => <p key={x.tel}><b>{x.tel}</b><span>{x.corto || x.nombre.split(' ')[0]}, {x.parentesco.toLowerCase()}</span></p>)
        : <p><b>{ESCUELA.telefono}</b><span>a la escuela</span></p>}</div>
      <dl>
        {datos.sangre && <div><dt>Sangre</dt><dd>{a.sangre || 'Por capturar'}</dd></div>}
        {datos.salud && <div><dt>Salud</dt><dd>{a.salud || 'Sin alergias'}</dd></div>}
      </dl>
      <div className="cc-c-firma"><Firma /><span>{ESCUELA.directora}<br />Directora</span></div>
      <footer><Amigo de={g.animal} cara /><p>{ESCUELA.direccion}<br />Tel. {ESCUELA.telefono} · CCT {ESCUELA.cct[g.nivel]}</p></footer>
    </div>
  );
}

// ── quien recoge ── el fondo son los colores de los grupos que puede recoger: se reconoce de lejos
function FrenteAdulto({ e, id, v }) {
  const ad = adulto(e, id); const hijos = alumnosDe(e).filter((x) => x.recogen.includes(id)); const g0 = hijos[0] && grado(hijos[0].grado); const g1 = hijos[0] && grado(hijos[hijos.length - 1].grado); const corto = ad.corto || ad.nombre.split(' ')[0];
  return (
    <div className="cc-c adulto" style={{ '--f': CREMA, '--s': '#1B2559', '--h': '#1C6E32' }}>
      <div className="cc-c-campo"><Arco color={g0?.papel} otro={g1?.papel} fondo="#fff" />{ad.foto ? <Retrato a={ad} className="cc-c-retrato" /> : <Silueta color="#C9CEE4" className="cc-c-retrato" />}</div>
      <Barda />
      <Ranura /><header><Marca color="#1B2559" /><span className="cc-c-ciclo">{ESCUELA.ciclo}</span></header>
      <div className="cc-c-pie"><div><h3 className="cc-c-nombre" style={{ '--n': talla(corto, 0.96) }}>{corto}</h3><p className="cc-c-ap">{ad.nombre.split(' ').slice(1).join(' ')}</p><p className="cc-c-gr"><b>Puede recoger</b></p>
        <div className="cc-c-caras">{hijos.slice(0, 4).map((h) => <span key={h.id} style={{ background: grado(h.grado).claro }}><Retrato a={h} chico /></span>)}<em>{hijos.slice(0, 2).map((h) => h.nombre).join(' y ')}</em></div></div>
        <QR valor={codigoQR(id, v)} className="cc-c-qr" /></div>
    </div>
  );
}
function ReversoAdulto({ e, id, v }) {
  const ad = adulto(e, id); const hijos = alumnosDe(e).filter((x) => x.recogen.includes(id));
  return (
    <div className="cc-c reverso adulto" style={{ '--p': '#2B9A48', '--s': '#fff', '--h': '#1C6E32' }}>
      <Ranura />
      <div className="cc-c-lee"><QR valor={codigoQR(id, v)} className="cc-c-qr" /><div><b>{ad.parentesco}</b><span>Válida hasta<br />{VIGENCIA}</span></div></div>
      <div className="cc-c-bloque"><h4>Puede recoger a</h4>{hijos.slice(0, 4).map((h) => <p key={h.id}><span><b className="cc-c-hijo">{h.nombre}</b>{grado(h.grado).nombre} · {titular(h.grado)?.corto}</span></p>)}</div>
      <p className="cc-c-nota">Es personal. Si la pierdes avísanos: se cancela en el momento y la anterior deja de abrir la puerta.</p>
      <footer><Amigo de="grillo" cara /><p>{ESCUELA.direccion}<br />Tel. {ESCUELA.telefono}</p></footer>
    </div>
  );
}

// ── personal ──
function FrentePersonal({ p, v }) {
  const g = p.grado && grado(p.grado); const [n, ...ap] = p.nombre.split(' ');
  return (
    <div className="cc-c castillo personal" style={{ '--p': VERDE, '--f': '#D6EEDB', '--s': '#1B2559', '--h': '#1C6E32' }}>
      <div className="cc-c-campo"><Arco color={VERDE} fondo="#fff" /><Retrato a={p} className="cc-c-retrato" /></div>
      <Amigo de={g ? g.animal : 'grillo'} className={`cc-c-compa ${g ? g.animal : 'grillo'}`} /><Barda />
      <Ranura /><header><Marca color="var(--s)" /><span className="cc-c-ciclo">{ESCUELA.ciclo}</span></header>
      <div className="cc-c-pie"><div><h3 className="cc-c-nombre" style={{ '--n': talla(n, 0.96) }}>{n}</h3><p className="cc-c-ap">{ap.join(' ')}</p><p className="cc-c-gr"><b>{p.puesto}</b></p></div><QR valor={codigoQR(p.id, v)} className="cc-c-qr" /></div>
    </div>
  );
}
function ReversoPersonal({ p, v }) {
  return (
    <div className="cc-c reverso adulto" style={{ '--p': '#2B9A48', '--s': '#fff', '--h': '#1C6E32' }}>
      <Ranura />
      <div className="cc-c-lee"><QR valor={codigoQR(p.id, v)} className="cc-c-qr" /><div><b>Personal</b><span>Válida hasta<br />{VIGENCIA}</span></div></div>
      <div className="cc-c-bloque"><h4>Sirve para</h4><p><span>Registrar entrada y salida, y abrir el acceso de maestros.</span></p></div>
      <div className="cc-c-firma"><Firma /><span>{ESCUELA.directora}<br />Directora</span></div>
      <footer><Amigo de="grillo" cara /><p>{ESCUELA.direccion}<br />Tel. {ESCUELA.telefono}</p></footer>
    </div>
  );
}

// `de`: alumno, id de adulto o persona del equipo, según `tipo`
export function Credencial({ e, tipo = 'alumno', de, lado = 'frente', plantilla, datos, className = '', style }) {
  const frente = lado === 'frente'; const dis = e.diseno;
  let dibujo;
  if (tipo === 'alumno') { const v = credencial(e, de).v; dibujo = frente ? <FrenteAlumno a={de} v={v} plantilla={plantilla || dis.plantilla} /> : <ReversoAlumno e={e} a={de} v={v} datos={datos || dis} />; } else if (tipo === 'adulto') { const v = versionDe(e, de); dibujo = (adulto(e, de) || ADULTOS[de]) && (frente ? <FrenteAdulto e={e} id={de} v={v} /> : <ReversoAdulto e={e} id={de} v={v} />); } else { const v = versionDe(e, de.id); dibujo = frente ? <FrentePersonal p={de} v={v} /> : <ReversoPersonal p={de} v={v} />; }
  return <div className={`cc-cred ${className}`} style={style}>{dibujo}</div>;
}

// La tarjeta con sus dos caras: se voltea sola o al tocarla
export function CredencialViva({ volteada = false, className = '', ...p }) {
  return (
    <div className={`cc-cred-viva ${volteada ? 'volteada' : ''} ${className}`}>
      <div><Credencial {...p} lado="frente" /><Credencial {...p} lado="reverso" /></div>
    </div>
  );
}
