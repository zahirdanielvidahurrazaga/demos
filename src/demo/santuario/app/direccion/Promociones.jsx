import { useState } from 'react';
import { ExternalLink, ImagePlus, Pencil, Plus } from 'lucide-react';
import { SUCURSALES, pesos } from '../../sucursales';
import { PARA, comoVaCupon, dinero, guardaCupon, prendeCupon } from '../tienda';
import { BOTONES, FOTOS, comoVaPromo, guardaPromo, prendeAnuncio, prendePromo, promosDeHoy, quitaPromo } from '../promos';
import { dice, hoyK, masDias } from '../dia';
import { TRES, cuales, donde, nom } from './comun';
import { De } from './piezas';
import { leeFoto } from './foto';
import './promociones.css';

// PROMOCIONES: el anuncio que sale al abrir el sitio y los cupones. Todo se programa por fechas, por sucursal y con sus términos; lo que se guarda aquí cambia en el sitio, en la app y en recepción al momento. De ejemplo.
const rango = (x) => `${x.desde ? `Del ${dice(x.desde, 'corto')} al` : 'Hasta el'} ${dice(x.hasta, 'corto')}`;
const Fechas = ({ v, pon }) => <div className="dp-par"><label>Empieza<input type="date" value={v.desde} max={v.hasta} onChange={(e) => pon({ desde: e.target.value })} /></label><label>Termina<input type="date" value={v.hasta} min={v.desde} onChange={(e) => pon({ hasta: e.target.value })} /></label></div>;
const Donde = ({ v, pon }) => <div><span>Sucursal</span><div className="sd-ops">{['todas', ...TRES].map((k) => <button key={k} type="button" aria-pressed={v === k} onClick={() => pon(k)}>{k === 'todas' ? 'Las tres' : nom(k)}</button>)}</div></div>;

function EditaPromo({ p, s, alListo }) {
  const [v, setV] = useState(p); const [mal, setMal] = useState(''); const pon = (c) => setV({ ...v, ...c }); const listo = v.titulo.trim() && v.foto && v.desde && v.hasta;
  const sube = async (e) => { try { pon({ foto: await leeFoto(e.target.files[0], { an: 900, al: 1000 }) }); setMal(''); } catch { setMal('Elige una imagen JPG o PNG.'); } };
  return (
    <form className="dp-form" onSubmit={(e) => { e.preventDefault(); if (listo) { guardaPromo({ ...v, titulo: v.titulo.trim(), texto: v.texto.trim(), activa: v.activa ?? true }); alListo(); } }}>
      <div className={`dp-vista ${v.de}`} aria-label="Así se ve en el sitio"><img src={v.foto || FOTOS[0][0]} alt="" /><div><small>{v.de === 'todas' ? 'En las tres sucursales' : SUCURSALES[v.de].nombre}</small><b>{v.titulo || 'Título de la promoción'}</b><p>{v.texto || 'Explica qué incluye y cuánto se ahorra.'}</p>{v.codigo && <u>Código {v.codigo}</u>}<i>{BOTONES.find(([k]) => k === v.boton)[1]}</i></div></div>
      <div className="dp-campos"><Donde v={v.de} pon={(de) => pon({ de })} /><label>Título<input autoFocus value={v.titulo} maxLength={42} onChange={(e) => pon({ titulo: e.target.value })} /></label><label>Texto<textarea rows={2} maxLength={150} value={v.texto} onChange={(e) => pon({ texto: e.target.value })} /></label><Fechas v={v} pon={pon} />
        <div><span>Código de descuento</span><div className="sd-ops"><button type="button" aria-pressed={!v.codigo} onClick={() => pon({ codigo: '' })}>Sin código</button>{s.tienda.cupones.filter((c) => c.activo && (v.de === 'todas' || !c.en || c.en === 'todas' || c.en === v.de)).slice(0, 6).map((c) => <button key={c.id} type="button" aria-pressed={v.codigo === c.id} onClick={() => pon({ codigo: c.id })}>{c.id}</button>)}</div></div>
        <div><span>El botón lleva a</span><div className="sd-ops">{BOTONES.map(([k, t]) => <button key={k} type="button" aria-pressed={v.boton === k} onClick={() => pon({ boton: k })}>{t}</button>)}</div></div>
        <div><span>Foto</span><div className="dp-fotos"><label className="dp-sube"><ImagePlus size={20} />Subir<input type="file" accept="image/*" onChange={sube} /></label>{FOTOS.map(([f, t]) => <button key={f} type="button" aria-label={t} aria-pressed={v.foto === f} onClick={() => pon({ foto: f })}><img src={f} alt="" /></button>)}</div>{mal && <p role="alert">{mal}</p>}</div>
        <div className="sq-junto"><button type="submit" className="sd-boton" disabled={!listo}>{v.id ? 'Guardar cambios' : 'Publicar en el sitio'}</button><button type="button" className="sq-liga" onClick={alListo}>Cancelar</button>{v.id && <button type="button" className="sq-liga" onClick={() => { quitaPromo(v.id); alListo(); }}>Eliminar</button>}</div></div>
    </form>
  );
}
function EditaCupon({ c, alListo }) {
  const [v, setV] = useState(c); const pon = (x) => setV({ ...v, ...x }); const id = v.id.toUpperCase().replace(/[^A-Z0-9]/g, ''); const listo = id.length >= 3 && Number(v.valor) > 0 && (v.tipo === '$' || Number(v.valor) <= 100) && v.desde && v.hasta; const que = PARA.find(([k]) => k === v.para)[1];
  return (
    <form className="dp-form uno" onSubmit={(e) => { e.preventDefault(); if (!listo) return; guardaCupon({ ...v, id, valor: Number(v.valor), tope: Number(v.tope) || null, terminos: v.terminos.trim(), titulo: v.titulo || { todo: 'En toda la tienda', visita: 'En tu visita', inscripcion: 'En la inscripción', plan: 'En tu primer mes' }[v.para] || `En ${que.toLowerCase()}` }); alListo(); }}>
      <div className="dp-campos"><div className="dp-par"><label>Código<input autoFocus className="may" value={v.id} disabled={!!c.id} onChange={(e) => pon({ id: e.target.value })} placeholder="VERANO20" autoComplete="off" spellCheck={false} /></label><label>Descuento<span className="dp-junto"><input inputMode="numeric" value={v.valor} onChange={(e) => pon({ valor: e.target.value.replace(/\D/g, '').slice(0, 5) })} />{[['%', 'Por ciento'], ['$', 'Pesos']].map(([k, t]) => <button key={k} type="button" aria-label={t} aria-pressed={v.tipo === k} onClick={() => pon({ tipo: k })}>{k}</button>)}</span></label></div>
        <div><span>Sirve para</span><div className="sd-ops">{PARA.map(([k, t]) => <button key={k} type="button" aria-pressed={v.para === k} onClick={() => pon({ para: k, titulo: '' })}>{t}</button>)}</div></div><Donde v={v.en} pon={(en) => pon({ en })} /><Fechas v={v} pon={pon} /><label>Cuántas veces se puede usar en total<input inputMode="numeric" value={v.tope ?? ''} onChange={(e) => pon({ tope: e.target.value.replace(/\D/g, '').slice(0, 4) })} placeholder="Sin límite" /></label>
        <label>Términos y condiciones<textarea rows={3} value={v.terminos} maxLength={280} onChange={(e) => pon({ terminos: e.target.value })} placeholder="Un uso por persona. No se combina con otros descuentos." /></label><p className="dp-nota">{listo ? `${v.tipo === '%' ? `${v.valor}%` : pesos(Number(v.valor))} de descuento en ${que.toLowerCase()}, ${v.en === 'todas' ? 'en las tres sucursales' : `solo en ${nom(v.en)}`}. ${v.desde > hoyK() ? `Empieza solo el ${dice(v.desde).toLowerCase()}` : 'Se puede usar desde hoy'} y deja de funcionar después del ${dice(v.hasta).toLowerCase()}.` : 'Escribe el código y el descuento.'}</p>
        <div className="sq-junto"><button type="submit" className="sd-boton" disabled={!listo}>{c.id ? 'Guardar cambios' : v.desde > hoyK() ? 'Programar cupón' : 'Crear cupón'}</button><button type="button" className="sq-liga" onClick={alListo}>Cancelar</button></div></div>
    </form>
  );
}
export default function Promociones({ s, de }) {
  const ks = cuales(de); const [promo, setPromo] = useState(null); const [cupon, setCupon] = useState(null); const va = (x) => de === 'todas' || x === 'todas' || ks.includes(x); const promos = s.promos.filter((p) => va(p.de)); const cupones = s.tienda.cupones.filter((c) => va(c.en || 'todas')); const hoy = promosDeHoy(s).filter((p) => va(p.de)).length; const h = hoyK();
  const ver = () => { const u = new URL(window.location.href); u.searchParams.set('rol', 'sitio'); u.searchParams.set('ve', 'promos'); window.open(u, '_blank', 'noopener'); };
  return (
    <div className="dp">
      <section><header><div><h2>Anuncio al abrir el sitio</h2><p>Una ventana con las promociones vigentes, que se pasan una por una. {s.anuncio ? `Ahora se muestran ${hoy}, ${donde(de)}.` : 'Ahora está apagado.'}</p></div><button type="button" role="switch" aria-checked={s.anuncio} onClick={prendeAnuncio}>{s.anuncio ? 'Encendido' : 'Apagado'}<i /></button></header>
        <div className="dp-hace"><button type="button" className="sd-boton" onClick={() => setPromo(promo ? null : { de: de === 'todas' ? 'elite' : de, titulo: '', texto: '', codigo: '', foto: FOTOS[0][0], desde: h, hasta: masDias(h, 30), boton: 'visita' })}>{promo && !promo.id ? 'Cancelar' : <><Plus size={18} />Nueva promoción</>}</button><button type="button" className="sd-boton claro" onClick={ver}><ExternalLink size={17} />Ver en el sitio</button></div>
        {promo && <EditaPromo key={promo.id || 'n'} p={promo} s={s} alListo={() => setPromo(null)} />}
        <ul className="dp-promos">{promos.map((p) => { const e = comoVaPromo(p); return <li key={p.id} className={e === 'En el sitio' ? '' : 'no'}><img src={p.foto} alt="" /><div><b>{p.titulo}</b><span>{p.de === 'todas' ? <u className="sd-de tres">Las tres</u> : <De k={p.de} />} {rango(p)}{p.codigo ? `. Código ${p.codigo}` : ''}</span></div><em>{e}</em><button type="button" onClick={() => setPromo(p)}><Pencil size={15} />Editar</button><button type="button" role="switch" aria-checked={p.activa} aria-label={`Encender ${p.titulo}`} onClick={() => prendePromo(p.id)}><i /></button></li>; })}{!promos.length && <li className="nada">No hay promociones para esta sucursal.</li>}</ul></section>
      <section><header><div><h2>Cupones de descuento</h2><p>Sirven en el sitio, en la app y en recepción. Empiezan y terminan solos en la fecha que elijas.</p></div></header>
        <div className="dp-hace"><button type="button" className="sd-boton" onClick={() => setCupon(cupon ? null : { id: '', tipo: '%', valor: 10, para: 'todo', en: de, desde: h, hasta: masDias(h, 30), tope: 50, terminos: '', titulo: '' })}>{cupon && !cupon.id ? 'Cancelar' : <><Plus size={18} />Nuevo cupón</>}</button></div>
        {cupon && <EditaCupon key={cupon.id || 'n'} c={cupon} alListo={() => setCupon(null)} />}
        <ul className="dp-cupones">{cupones.map((c) => { const [e, tono] = comoVaCupon(c); return <li key={c.id} className={tono === 'gris' ? 'no' : ''}><strong>{dinero(c)}</strong><div><b>{c.id}</b><span>{c.titulo}. {c.en === 'todas' || !c.en ? 'Las tres sucursales' : nom(c.en)}</span><span>{rango(c)}. {c.usos} {c.usos === 1 ? 'uso' : 'usos'}{c.tope ? ` de ${c.tope}` : ', sin límite'}</span>{c.terminos && <details><summary>Términos y condiciones</summary><p>{c.terminos}</p></details>}</div><em className={tono}>{e}</em><button type="button" onClick={() => setCupon({ tope: '', terminos: '', desde: h, ...c })}><Pencil size={15} />Editar</button><button type="button" role="switch" aria-checked={c.activo} aria-label={`Encender ${c.id}`} onClick={() => prendeCupon(c.id)}><i /></button></li>; })}</ul></section>
    </div>
  );
}
