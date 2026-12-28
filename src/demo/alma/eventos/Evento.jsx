import { useRef, useState } from 'react';
import { Check, ImagePlus, Loader2, Plus, QrCode, Share2, UserPlus, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useAuth } from '../../../context/AuthContext';
import { ESTUDIO } from '../../../config/estudio';
import { Aviso, Deslizar, Hoja, Trama } from '../piezas';
import { HojaMovil, Pantalla } from '../movil/Capas';
import { avisa } from '../movil/avisa';
import { toque } from '../movil/gestos';
import { Cuenta } from '../cafe/Movibles';
import { pesos } from '../cafe/datos';
import { Onda } from '../sitio/marcaPiezas';
import { RITMO } from '../sitio/marcaRitmos';
import { cuandoEs, deCobro, libres, paso, useFotos, useInvitados } from './datos';

// Un evento: nace de su boleto y regresa ahí al jalarlo.
export default function Evento({ dato, evento, ...p }) {
  const [ultimo, setUltimo] = useState(null); if (dato && evento && (ultimo?.dato !== dato || ultimo.evento !== evento)) setUltimo({ dato, evento });
  return ultimo && <Ficha key={ultimo.dato.k} e={ultimo.evento} origen={ultimo.dato.origen} {...p} abierta={Boolean(dato)} alFin={() => setUltimo((x) => (x?.dato === ultimo.dato ? null : x))} />;
}

function Ficha({ e, origen, datos, abierta, alFin, alCerrar }) {
  const { user, profileName } = useAuth(); const mio = datos.miLugar(e.id); const ya = paso(e); const cobro = deCobro(e); const quedan = libres(e); const c = e.event_date && cuandoEs(e.event_date); const abierto = e.registration_open && !ya; const lleno = quedan === 0;
  const [compra, setCompra] = useState(false); const [boleto, setBoleto] = useState(null); const [foto, setFoto] = useState(null); const [error, setError] = useState(''); const [va, setVa] = useState(false); const enVuelo = useRef(false);
  const invitados = useInvitados(e.id, user?.id, e.registered_count); const sinFoto = !e.image_url;
  const corre = async (f, listo) => { if (enVuelo.current) return; enVuelo.current = true; setVa(true); setError(''); try { await f(); listo?.(); } catch (x) { setError(x.message); } finally { enVuelo.current = false; setVa(false); } };
  const comparte = async () => { const text = `${e.title}, en ${ESTUDIO.nombre}.${c ? ` ${c.dia} ${c.num} de ${c.mes}, ${c.hora}.` : ''}${e.location ? ` ${e.location}.` : ''}`; if (navigator.share) { try { await navigator.share({ title: e.title, text }); } catch { /* lo cerró */ } } else window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank'); };
  return (
    <>
      <Pantalla modo="zoom" sobre=".ak-encima.eventos .ak-fondo" abierta={abierta} origen={origen} alCerrar={alCerrar} alFin={alFin} titulo={e.title} className="clase ev-ficha" data-ritmo={e.ritmo}>
        <div className="ak-ficha-cab" data-ritmo={e.ritmo}>
          <button type="button" className="ak-x ev-comparte" aria-label="Compartir" onClick={comparte}><Share2 size={20} strokeWidth={2.4} /></button><button type="button" className="ak-x" aria-label="Cerrar" onClick={alCerrar}><X size={21} strokeWidth={2.4} /></button>
          {c && <p className="ev-fecha"><b>{c.num}</b><span>{c.dia}<br />{c.mes}</span></p>}
          <h2 className="ak-hoja-t">{e.title}</h2>
          {sinFoto ? <Onda r={RITMO[e.ritmo]} w={330} h={46} viva grueso={8} /> : <Flyer src={e.image_url} alt={e.title} alVer={(ev) => setFoto({ src: e.image_url, origen: ev.currentTarget, k: Date.now() })} />}
        </div>
        <div className="ak-ficha-cuerpo">
          <dl className="ev-datos">{c && <div><dt>Hora</dt><dd>{c.hora}</dd></div>}{e.location && <div><dt>Lugar</dt><dd>{e.location}</dd></div>}{e.price != null && <div><dt>Costo</dt><dd>{cobro ? pesos(e.price) : 'Gratis'}</dd></div>}</dl>
          {e.description && <p className="ev-texto">{e.description}</p>}
          {abierto && e.capacity != null && <div className="ev-cupo"><p><b>{lleno ? 'Ya no hay lugares' : quedan === 1 ? 'Queda 1 lugar' : `Quedan ${quedan} lugares`}</b>de {e.capacity}</p><i><em style={{ width: `${Math.min(100, ((e.capacity - quedan) / e.capacity) * 100)}%` }} /></i></div>}
          <div className="ak-accion ev-accion">
            {mio && <div className="ak-nota r salta" data-ritmo={e.ritmo}><Check size={26} strokeWidth={3} className="ak-palomea" /><div><b>{mio.checked_in ? 'Fuiste a este evento' : ya ? 'Tuviste lugar en este evento' : 'Tu lugar está apartado'}</b></div></div>}
            {mio && !ya && !mio.checked_in && <button type="button" className="ak-boton marca ancho" onClick={() => setBoleto({ codigo: user?.id, nombre: profileName })}><QrCode size={20} />Ver mi boleto</button>}
            {!mio && abierto && !lleno && (cobro ? <button type="button" className="ak-boton marca ancho" onClick={() => setCompra(true)}>Comprar mi lugar, {pesos(e.price)}</button> : <Deslizar texto={va ? 'Apartando…' : 'Desliza para inscribirte'} alTerminar={() => corre(() => datos.inscribe(e), () => { toque(30); avisa('Lugar apartado', e.title); })} />)}
            {!mio && abierto && lleno && <Aviso>Este evento se llenó.</Aviso>}
            {!mio && !abierto && !ya && <Aviso>Todavía no se abren las inscripciones.</Aviso>}
            {mio && abierto && cobro && !lleno && <button type="button" className="ak-boton fino ancho" onClick={() => setCompra(true)}><UserPlus size={19} />Traer invitados</button>}
            {mio && abierto && !cobro && !mio.checked_in && <button type="button" className="ak-boton fino mal ancho" disabled={va} onClick={() => corre(() => datos.cancela(e), () => avisa('Cancelaste tu lugar', e.title))}>{va && <Loader2 className="ak-gira" size={17} />}Cancelar mi lugar</button>}
            {error && <Aviso tono="error">{error}</Aviso>}
          </div>
          {invitados.length > 0 && <section className="ev-parte"><h3 className="ak-h2">Tus invitados</h3><div className="ak-lista">{invitados.map((b) => <button key={b.id} type="button" className="ev-invitado" onClick={() => setBoleto({ codigo: b.ticket_code, nombre: b.guest_name, invitado: true })}><span><b>{b.guest_name}</b><small>{b.checked_in ? 'Ya entró' : 'Ver su boleto'}</small></span>{b.checked_in ? <Check size={22} strokeWidth={3} /> : <QrCode size={22} />}</button>)}</div></section>}
          <Galeria e={e} userId={user?.id} mio={mio} alVer={setFoto} />
        </div>
      </Pantalla>
      <Compra abierta={compra} alCerrar={() => setCompra(false)} e={e} mio={mio} quedan={quedan} alPagar={(n) => datos.compra(e, n)} />
      <BoletoEv b={boleto} e={e} c={c} alCerrar={() => setBoleto(null)} />
      <Visor dato={foto} alCerrar={() => setFoto(null)} />
    </>
  );
}

function Flyer({ src, alt, alVer }) { const [mal, setMal] = useState(false); return mal ? <Onda r={RITMO.fluir} w={330} h={46} viva grueso={8} /> : <button type="button" className="ev-flyer" onClick={alVer}><img src={src} alt={alt} onError={() => setMal(true)} /></button>; }

// ── comprar: su lugar y hasta tres invitados ──
const MAX = 3;
function Compra({ abierta, alCerrar, e, mio, quedan, alPagar }) {
  const [nombres, setNombres] = useState([]); const [error, setError] = useState(''); const [va, setVa] = useState(false); const [antes, setAntes] = useState(false);
  if (abierta !== antes) { setAntes(abierta); if (abierta) { setNombres(mio ? [''] : []); setError(''); } }
  const n = (mio ? 0 : 1) + nombres.length; const total = n * Number(e.price || 0); const cabe = nombres.length < MAX && (quedan == null || n < quedan);
  const paga = async () => {
    const l = nombres.map((x) => x.trim()); if (l.some((x) => !x)) { setError('Escribe el nombre de cada invitado, o quita el que sobre.'); return; } if (!n) { setError('Agrega al menos un invitado.'); return; } if (quedan != null && n > quedan) { setError(quedan === 1 ? 'Solo queda 1 lugar.' : `Solo quedan ${quedan} lugares.`); return; }
    setVa(true); setError(''); try { await alPagar(l); } catch (x) { setError(x.message); } finally { setVa(false); }
  };
  return (
    <Hoja abierta={abierta} alCerrar={alCerrar} titulo={mio ? 'Traer invitados' : 'Comprar mi lugar'}>
      <h2 className="ak-hoja-t">{mio ? 'Trae a quien quieras' : 'Tu lugar'}</h2><p className="ak-hoja-p">Puedes traer hasta tres invitados. No necesitan cuenta, y cada quien recibe su boleto.</p>
      <ul className="ev-quien">
        {!mio && <li><b>Tú</b><span>{pesos(e.price)}</span></li>}
        {nombres.map((x, i) => <li key={i} className="ev-nuevo"><input value={x} aria-label={`Nombre del invitado ${i + 1}`} placeholder={`Nombre del invitado ${i + 1}`} autoComplete="off" onChange={(ev) => setNombres((l) => l.map((y, j) => (j === i ? ev.target.value : y)))} /><span>{pesos(e.price)}</span><button type="button" aria-label="Quitar invitado" onClick={() => setNombres((l) => l.filter((_, j) => j !== i))}><X size={18} strokeWidth={2.6} /></button></li>)}
      </ul>
      {cabe && <button type="button" className="ak-boton fino ancho" onClick={() => { toque(8); setNombres((l) => [...l, '']); }}><Plus size={19} />Agregar invitado</button>}
      <div className="ak-cobro" data-ritmo={e.ritmo}><span><small>{n === 1 ? '1 boleto' : `${n} boletos`}</small><b>{e.title}</b></span><strong><Cuenta n={total} pesos /></strong></div>
      {error && <Aviso tono="error">{error}</Aviso>}
      <div className="ak-accion"><button type="button" className="ak-boton marca ancho" disabled={va} onClick={paga}>{va && <Loader2 className="ak-gira" size={18} />}{va ? 'Abriendo el pago…' : 'Ir a pagar'}</button></div>
    </Hoja>
  );
}

// ── el boleto con su QR (el mismo que ya lee el mostrador: el id de la clienta o el código del invitado) ──
function BoletoEv({ b, e, c, alCerrar }) {
  const [u, setU] = useState(b); if (b && b !== u) setU(b); const r = RITMO[e.ritmo];
  return (
    <HojaMovil boleto abierta={Boolean(b)} alCerrar={alCerrar} titulo="Boleto" reverso={
      <div className="ak-pase reverso" data-ritmo={e.ritmo}><div><p className="ak-pase-cab"><b>alma</b>Evento</p><strong>{c ? c.num : ''}</strong><Onda r={r} w={300} h={72} grueso={10} /><h2>{e.title}</h2></div><div className="talon"><span><b>{c ? `${c.dia}, ${c.hora}` : 'Fecha por anunciar'}</b><small>{e.location}</small></span></div></div>} frente={
      <div className="ak-pase" data-ritmo={e.ritmo}><div><Trama r={r} /><p className="ak-pase-cab"><b>alma</b>{u?.invitado ? 'Boleto de invitado' : 'Tu boleto'}</p><div className="ak-qr"><QRCodeSVG value={u?.codigo || 'alma'} size={200} fgColor="#2f0b1a" bgColor="#fffaf3" level="M" /></div><h2>{u?.nombre}</h2><p>{u?.invitado ? u.codigo : 'Un lugar'}</p></div><div className="talon">{c && <span className="ak-hora">{c.num}<small>{c.mes.slice(0, 3)}</small></span>}<span><b>{e.title}</b><small>{c ? `${c.dia}, ${c.hora}` : ''}</small></span></div></div>}>
      <div className="ak-accion"><p style={{ color: 'inherit', fontWeight: 650 }}>Enséñalo en la entrada del evento.</p><button type="button" className="ak-boton fino" onClick={alCerrar} style={{ justifySelf: 'center' }}>Cerrar</button></div>
    </HojaMovil>
  );
}

// ── las fotos del evento: las suben las que fueron ──
function Galeria({ e, userId, mio, alVer }) {
  const { fotos, subiendo, sube, borra } = useFotos(e.id, userId); const archivo = useRef(null); const fue = Boolean(mio?.checked_in);
  return (
    <section className="ev-parte"><div className="ak-fila-t" style={{ marginTop: 0 }}><h3 className="ak-h2">Fotos</h3>{fue && <button type="button" className="ak-boton chico" disabled={Boolean(subiendo)} onClick={() => archivo.current.click()}>{subiendo ? <Loader2 className="ak-gira" size={17} /> : <ImagePlus size={18} />}{subiendo ? 'Subiendo…' : 'Subir fotos'}</button>}</div>
      <input ref={archivo} type="file" accept="image/*" multiple hidden onChange={(ev) => { const l = [...ev.target.files]; ev.target.value = ''; if (l.length) sube(l); }} />
      {fotos.length > 0 ? <div className="ev-fotos">{fotos.map((f) => <button key={f.id} type="button" aria-label="Ver foto" onClick={(ev) => alVer({ src: f.image_url, origen: ev.currentTarget, k: Date.now(), alBorrar: f.user_id === userId ? () => borra(f) : null })}><img src={f.image_url} alt="" loading="lazy" /></button>)}</div>
        : <p className="ev-sinfotos">{fue ? 'Aún no hay fotos. Sube la primera.' : mio ? 'Después de que entres al evento vas a poder subir las tuyas.' : 'Aquí van a estar las fotos de quienes fueron.'}</p>}
    </section>
  );
}

/** Una foto a pantalla completa: nace de su lugar, se jala para cerrarla. */
function Visor({ dato, alCerrar }) {
  const [u, setU] = useState(null); if (dato && dato !== u) setU(dato); const [seguro, setSeguro] = useState(false);
  if (!u) return null;
  return (
    <Pantalla key={u.k} modo="zoom" sobre=".ak-encima.ev-ficha .ak-capa" abierta={Boolean(dato)} origen={u.origen} alCerrar={alCerrar} alFin={() => { setU((x) => (x === u ? null : x)); setSeguro(false); }} titulo="Foto" className="clase ev-visor" data-ritmo="activar">
      <button type="button" className="ak-x" aria-label="Cerrar" onClick={alCerrar}><X size={21} strokeWidth={2.4} /></button><img src={u.src} alt="" />
      {u.alBorrar && <div className="ev-borra">{seguro ? <div className="ak-pareja"><button type="button" className="ak-boton acento" onClick={async () => { await u.alBorrar(); alCerrar(); avisa('Foto eliminada'); }}>Sí, eliminar</button><button type="button" className="ak-boton fino" onClick={() => setSeguro(false)}>No</button></div> : <button type="button" className="ak-boton fino ancho" onClick={() => setSeguro(true)}>Eliminar mi foto</button>}</div>}
    </Pantalla>
  );
}
