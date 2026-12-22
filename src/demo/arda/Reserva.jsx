import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ALERGIAS, EXPERIENCIAS, EXTRA_NEON, OCASIONES, OFERTA_MIN, PAQUETES, buscarCodigo, codigosDe, cuentaDe, entrarEspera,
  esperaDe, misEsperas, posicionEspera, fechaCorta, fechaLarga, horario, libres, nochePorId, pesos, precioDe, proximas, puntosDe, reservar, useArda,
} from './datos';
import { Flama } from './marca';

// ─────────────────────────────────────────────────────────────────────────────
// RESERVAR — hoja a pantalla completa. Noche → Paquete → Tus datos → Pago.
// Pago de PRUEBA local (no se mueve dinero): 4242… aprueba, …0002 rechaza.
// Hoy apartan con el 50% por WhatsApp; aquí se aparta igual o se paga todo.
// ─────────────────────────────────────────────────────────────────────────────

const PASOS = ['Noche', 'Paquete', 'Tus datos', 'Pago'];
const formato = (v) => v.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');

export default function Reserva({ nocheInicial, alCerrar, alListo }) {
  const e = useArda();
  const futuras = useMemo(() => proximas(e).slice(0, 40), [e]);
  const [paso, setPaso] = useState(nocheInicial ? 1 : 0);
  const [nocheId, setNocheId] = useState(nocheInicial || null);
  const [filtro, setFiltro] = useState('todas');
  const noche = nocheId && nochePorId(e, nocheId);
  const [paqueteElegido, setPaqueteElegido] = useState(null);
  const [personas, setPersonas] = useState(2);
  const cuenta = cuentaDe(e);
  const [datos, setDatos] = useState(() => ({ nombre: cuenta?.nombre || '', telefono: cuenta?.telefono || '', correo: cuenta?.correo || '', ocasion: 'Cita', dedicatoria: '', alergias: [] }));
  const [codigos, setCodigos] = useState([]);
  const [escrito, setEscrito] = useState('');
  const [auto, setAuto] = useState(false);
  const [pago, setPago] = useState('anticipo');
  const [tarjeta, setTarjeta] = useState('4242 4242 4242 4242');
  const [estado, setEstado] = useState('listo'); // listo | cobrando | rechazada
  const [hecha, setHecha] = useState(null);

  useEffect(() => {
    const antes = document.body.style.overflow; document.body.style.overflow = 'hidden';
    const tecla = (ev) => { if (ev.key === 'Escape') alCerrar(); };
    window.addEventListener('keydown', tecla);
    return () => { document.body.style.overflow = antes; window.removeEventListener('keydown', tecla); };
  }, [alCerrar]);

  // paquete elegido; si no aplica a esta noche, el primero que sí
  const validos = noche ? Object.values(PAQUETES).filter((p) => p.para.includes(noche.tipo)) : [];
  const paquete = validos.some((p) => p.id === paqueteElegido) ? paqueteElegido : validos[0]?.id || null;
  const setPaquete = setPaqueteElegido;
  const paq = paquete && PAQUETES[paquete];
  const gente = paq?.fijo || personas;
  const total = noche && paq ? precioDe(paquete, noche.tipo, gente) : 0;
  const lugares = noche ? libres(e, noche) : 0;
  const lleno = !!noche && !!paq && gente > lugares; // → lista de espera (como Be Fit)
  const yaEnFila = lleno && cuenta ? misEsperas(e).find((x) => x.nocheId === nocheId && ['espera', 'oferta'].includes(x.estado)) : null;
  const grupoPosible = !!paq && !paq.fijo && gente >= 3;
  const modo = pago === 'grupo' && !grupoPosible ? 'anticipo' : pago;
  const base = modo === 'total' ? total : modo === 'grupo' ? Math.round(total / gente) : Math.round(total / 2);
  // códigos de regalo, saldo a favor o canje de puntos: cuentan como pagado
  const aplicados = codigos.map((c) => buscarCodigo(e, c)).filter(Boolean);
  const descuentos = aplicados.reduce((acc, g) => {
    const queda = base - acc.reduce((s2, d) => s2 + d.usa, 0);
    return [...acc, { g, usa: Math.max(0, Math.min(queda, g.monto - g.usado)) }];
  }, []);
  const cobro = base - descuentos.reduce((s2, d) => s2 + d.usa, 0);
  const ganaria = cuenta ? Math.floor(cobro / 10 * puntosDe(cuenta).nivel.mult) : Math.floor(cobro / 10);
  const misCodigos = cuenta ? codigosDe(e) : [];
  const agregarCodigo = (c) => { const g = buscarCodigo(e, c); if (g && !codigos.includes(g.codigo)) setCodigos([...codigos, g.codigo]); setEscrito(''); };
  const datosOk = datos.nombre.trim().length > 2 && datos.telefono.replace(/\D/g, '').length >= 10;

  const cobrar = () => {
    setEstado('cobrando');
    setTimeout(() => {
      if (tarjeta.replace(/\D/g, '').endsWith('0002')) { setEstado('rechazada'); return; }
      const r = reservar({ nocheId, paquete, personas: gente, ...datos, pago: modo, codigos });
      if (!r) { setEstado('rechazada'); return; }
      setHecha(r); setEstado('listo');
    }, 1600);
  };
  const formarme = () => {
    setEstado('cobrando');
    setTimeout(() => {
      if (tarjeta.replace(/\D/g, '').endsWith('0002')) { setEstado('rechazada'); return; }
      const id = entrarEspera({ nocheId, paquete, personas: gente, nombre: datos.nombre, telefono: datos.telefono, auto });
      setHecha({ espera: true, id, posicion: esperaDe(e, nocheId).length + 1, nombre: datos.nombre, auto, noche });
      setEstado('listo');
    }, 900);
  };

  const lista = futuras.filter((n) => filtro === 'todas' || n.tipo === filtro);

  return createPortal(
    <div className="ar ar-reserva" role="dialog" aria-modal="true" aria-label="Reservar en Casa Arda">
      <header className="ar-reserva-cab">
        <Flama alto={26} />
        <ol className="ar-reserva-pasos">
          {PASOS.map((p, i) => (
            <li key={p} className={i === paso ? 'on' : i < paso ? 'ok' : ''}>
              <button type="button" disabled={i > paso || !!hecha} onClick={() => setPaso(i)}>{String(i + 1).padStart(2, '0')} {p}</button>
            </li>
          ))}
        </ol>
        <button type="button" className="ar-x" onClick={alCerrar} aria-label="Cerrar">Cerrar</button>
      </header>

      <div className="ar-reserva-cuerpo">
        {hecha ? (
          hecha.espera ? <EnEspera h={hecha} alCerrar={alCerrar} /> : <Enviada r={hecha} alListo={() => alListo(hecha)} />
        ) : (
          <>
            {paso === 0 && (
              <section className="ar-r-paso">
                <h2 className="ar-r-titulo">¿Qué <em>noche</em>?</h2>
                <div className="ar-r-filtro">
                  {[['todas', 'Todas'], ['arte', 'Noche de Arte'], ['neon', 'Noche Neón'], ['taller', 'Talleres']].map(([k, t]) => (
                    <button key={k} type="button" className={filtro === k ? 'on' : ''} onClick={() => setFiltro(k)}>{t}</button>
                  ))}
                </div>
                <ul className="ar-r-noches">
                  {lista.map((n) => {
                    const l = libres(e, n);
                    return (
                      <li key={n.id}>
                        <button type="button" disabled={n.cerrada} className={`t-${n.tipo} ${nocheId === n.id ? 'on' : ''} ${!l ? 'llena' : ''}`} onClick={() => { setNocheId(n.id); setPaso(1); }}>
                          <span className="f">{fechaCorta(n.fecha)}</span>
                          <span className="t">{EXPERIENCIAS[n.tipo].nombre}{n.capitulo ? ` · Cap. ${n.capitulo}` : ''}</span>
                          <span className="o">{n.obra.nombre}</span>
                          <span className="l">{n.cerrada ? 'Cerrada' : l ? (l <= 6 ? `Quedan ${l}` : `${l} lugares`) : 'Lleno · lista de espera'}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}

            {paso === 1 && noche && (
              <section className="ar-r-paso">
                <p className="ar-r-noche">{EXPERIENCIAS[noche.tipo].nombre} · {fechaLarga(noche.fecha)} · {horario(EXPERIENCIAS[noche.tipo])}</p>
                <h2 className="ar-r-titulo">La obra: <em>{noche.obra.nombre}</em></h2>
                <div className="ar-r-paquetes">
                  {Object.values(PAQUETES).filter((p) => p.para.includes(noche.tipo)).map((p) => (
                    <button key={p.id} type="button" className={`ar-paquete ${paquete === p.id ? 'on' : ''}`} onClick={() => setPaquete(p.id)}>
                      <span className="n">{p.nombre}</span>
                      <span className="p">{pesos(p.precio + (noche.tipo === 'neon' ? EXTRA_NEON * (p.fijo || 1) : 0))}<small> por {p.por}</small></span>
                      <ul>{p.incluye.map((x) => <li key={x}>{x}</li>)}</ul>
                    </button>
                  ))}
                </div>
                {noche.tipo === 'neon' && <p className="ar-r-nota">Noche Neón: +{pesos(EXTRA_NEON)} por persona por la pintura fluorescente y la luz negra.</p>}
                {!paq?.fijo && (
                  <div className="ar-r-personas">
                    <span>¿Cuántos vienen?</span>
                    <button type="button" onClick={() => setPersonas((x) => Math.max(1, x - 1))} aria-label="Menos">−</button>
                    <b>{personas}</b>
                    <button type="button" onClick={() => setPersonas((x) => Math.min(10, x + 1))} aria-label="Más">+</button>
                    <small>{lugares ? `${lugares} lugares libres` : 'Sin lugares'} · más de 10 = la terraza privada</small>
                  </div>
                )}
                {lleno && !yaEnFila && <p className="ar-r-espera">{lugares ? `Solo quedan ${lugares} lugares para esa noche.` : 'Esta noche está llena.'} Fórmate en la lista de espera: no se cobra nada y, si se libera un lugar, es tuyo.</p>}
                {yaEnFila && <p className="ar-r-espera">Ya estás en la fila de esta noche{yaEnFila.estado === 'oferta' ? ' y se liberó tu lugar: confírmalo en Mi Arda.' : ` (lugar ${posicionEspera(e, yaEnFila)}).`}</p>}
                <Pie total={total} texto={lleno ? 'Formarme en la lista' : 'Seguir'} activo={!!paq && !yaEnFila} alSeguir={() => setPaso(2)} />
              </section>
            )}

            {paso === 2 && (
              <section className="ar-r-paso">
                <h2 className="ar-r-titulo">¿A nombre de <em>quién</em>?</h2>
                <div className="ar-r-campos">
                  <label><span>Nombre</span><input value={datos.nombre} onChange={(ev) => setDatos({ ...datos, nombre: ev.target.value })} placeholder="Como va en la invitación" autoComplete="name" /></label>
                  <label><span>WhatsApp</span><input value={datos.telefono} onChange={(ev) => setDatos({ ...datos, telefono: ev.target.value })} placeholder="222 123 4567" inputMode="tel" autoComplete="tel" /></label>
                  <label><span>Correo <i>(opcional)</i></span><input value={datos.correo} onChange={(ev) => setDatos({ ...datos, correo: ev.target.value })} placeholder="para mandarte también la invitación" inputMode="email" autoComplete="email" /></label>
                </div>
                <p className="ar-r-sub">¿Qué celebran?</p>
                <div className="ar-r-filtro">
                  {OCASIONES.map((o) => <button key={o} type="button" className={datos.ocasion === o ? 'on' : ''} onClick={() => setDatos({ ...datos, ocasion: o })}>{o}</button>)}
                </div>
                <p className="ar-r-sub">¿Alguna alergia o restricción? <i>(para la cena)</i></p>
                <div className="ar-r-filtro">
                  {ALERGIAS.map((a) => {
                    const on = a === 'Ninguna' ? !datos.alergias.length : datos.alergias.includes(a);
                    return <button key={a} type="button" className={on ? 'on' : ''} onClick={() => setDatos({ ...datos, alergias: a === 'Ninguna' ? [] : on ? datos.alergias.filter((x) => x !== a) : [...datos.alergias, a] })}>{a}</button>;
                  })}
                </div>
                <label className="ar-r-dedica">
                  <span>Una línea para la invitación <i>(la verá tu acompañante)</i></span>
                  <input value={datos.dedicatoria} maxLength={90} onChange={(ev) => setDatos({ ...datos, dedicatoria: ev.target.value })} placeholder="Feliz aniversario, ahora sí pintamos juntos" />
                </label>
                <button type="button" className="ar-r-llenar" onClick={() => setDatos({ nombre: cuenta?.nombre || 'Andrea Torres', telefono: cuenta?.telefono || '222 418 2290', correo: 'andrea@ejemplo.com', ocasion: 'Aniversario', dedicatoria: 'Un año, una obra. Te quiero.', alergias: [] })}>Llenar con datos de prueba</button>
                {cuenta && <p className="ar-r-nota">Reservas con tu cuenta de {cuenta.nombre.split(' ')[0]}: la noche, sus fotos y tus puntos quedan en Mi Arda.</p>}
                <Pie total={total} texto={lleno ? 'Seguir' : 'Ir a pagar'} activo={datosOk} alSeguir={() => setPaso(3)} />
              </section>
            )}

            {paso === 3 && noche && lleno && (
              <section className="ar-r-paso ar-r-pago">
                <h2 className="ar-r-titulo">Fórmate en la <em>lista</em></h2>
                <p className="ar-r-noche">{EXPERIENCIAS[noche.tipo].nombre} · {fechaLarga(noche.fecha)} · {gente} {gente === 1 ? 'persona' : 'personas'} · {paq.nombre}</p>
                <p className="ar-r-sub">Si se libera un lugar…</p>
                <div className="ar-r-modos">
                  <button type="button" className={!auto ? 'on' : ''} onClick={() => setAuto(false)}>
                    <b>Avísame y confirmo yo</b><span>Te llega un WhatsApp y tienes {OFERTA_MIN / 60} h para decir que sí. Si no, pasa al siguiente.</span>
                  </button>
                  <button type="button" className={auto ? 'on' : ''} onClick={() => setAuto(true)}>
                    <b>Apártamelo solo</b><span>Es tuyo al instante y se cobra el 50% a esta tarjeta. Ideal si de verdad quieres esa noche.</span>
                  </button>
                </div>
                <label className="ar-r-tarjeta">
                  <span>Tarjeta {auto ? 'para cobrar si se libera' : 'para apartar cuando confirmes'}</span>
                  <input value={tarjeta} onChange={(ev) => { setTarjeta(formato(ev.target.value)); setEstado('listo'); }} inputMode="numeric" autoComplete="off" name="tarjeta-prueba" />
                  <small>Hoy no se cobra nada. 4242… aprueba · …0002 se rechaza.</small>
                </label>
                {estado === 'rechazada' && <p className="ar-r-error">El banco rechazó la tarjeta. Prueba con otra.</p>}
                <p className="ar-r-secreto">Ya hay <b>{esperaDe(e, noche.id).length}</b> en la fila de esta noche.</p>
                <Pie total={0} etiqueta="Hoy pagas" texto={estado === 'cobrando' ? 'Formándote…' : 'Formarme'} activo={estado !== 'cobrando'} alSeguir={formarme} />
              </section>
            )}

            {paso === 3 && noche && !lleno && (
              <section className="ar-r-paso ar-r-pago">
                <h2 className="ar-r-titulo">Aparta tu <em>lugar</em></h2>
                <div className="ar-r-resumen">
                  <p><span>{EXPERIENCIAS[noche.tipo].nombre}</span><b>{fechaLarga(noche.fecha)}</b></p>
                  <p><span>{paq.nombre}</span><b>{gente} {gente === 1 ? 'persona' : 'personas'}</b></p>
                  <p><span>Total</span><b>{pesos(total)}</b></p>
                </div>
                <div className="ar-r-modos">
                  <button type="button" className={modo === 'anticipo' ? 'on' : ''} onClick={() => setPago('anticipo')}>
                    <b>Apartar con el 50%</b><span>{pesos(Math.round(total / 2))} hoy · el resto antes de tu noche o ahí</span>
                  </button>
                  <button type="button" className={modo === 'total' ? 'on' : ''} onClick={() => setPago('total')}>
                    <b>Pagar todo</b><span>{pesos(total)} · llegas y solo disfrutas</span>
                  </button>
                  {grupoPosible && (
                    <button type="button" className={modo === 'grupo' ? 'on' : ''} onClick={() => setPago('grupo')}>
                      <b>Cada quien paga lo suyo</b><span>Pagas tu parte ({pesos(Math.round(total / gente))}) y mandas un link: a cada quien le llega su invitación al pagar</span>
                    </button>
                  )}
                </div>
                <div className="ar-r-codigos">
                  <span>¿Código de regalo o saldo a favor?</span>
                  <div>
                    <input value={escrito} onChange={(ev) => setEscrito(ev.target.value.toUpperCase())} placeholder="REGALO-XXXX" onKeyDown={(ev) => { if (ev.key === 'Enter') agregarCodigo(escrito); }} />
                    <button type="button" className="ar-mini" onClick={() => agregarCodigo(escrito)}>Aplicar</button>
                  </div>
                  {escrito && !buscarCodigo(e, escrito) && escrito.length > 8 && <small className="ar-r-error">Ese código no existe o ya se usó.</small>}
                  {misCodigos.filter((g) => !codigos.includes(g.codigo)).map((g) => <button key={g.codigo} type="button" className="ar-mini" onClick={() => agregarCodigo(g.codigo)}>Usar {g.nombre} · {pesos(g.monto - g.usado)}</button>)}
                  {descuentos.map(({ g, usa }) => <p key={g.codigo} className="ar-r-desc">{g.nombre} ({g.codigo}) <b>−{pesos(usa)}</b> <button type="button" onClick={() => setCodigos(codigos.filter((c) => c !== g.codigo))}>quitar</button></p>)}
                </div>
                <label className="ar-r-tarjeta">
                  <span>Tarjeta de prueba</span>
                  <input value={tarjeta} onChange={(ev) => { setTarjeta(formato(ev.target.value)); setEstado('listo'); }} inputMode="numeric" autoComplete="off" name="tarjeta-prueba" />
                  <small>4242 4242 4242 4242 aprueba · 4000 0000 0000 0002 se rechaza. No se mueve dinero.</small>
                </label>
                {estado === 'rechazada' && <p className="ar-r-error">El banco rechazó la tarjeta. Prueba con otra.</p>}
                <p className="ar-r-secreto">Al pagar te llega la <b>invitación</b> por WhatsApp con la dirección. No la publicamos en ningún lado. {cuenta ? <>Ganas <b>{ganaria} puntos</b>.</> : <>Con cuenta ganarías <b>{ganaria} puntos</b>.</>}</p>
                <Pie total={cobro} etiqueta={modo === 'total' ? 'Pagas' : 'Pagas hoy'} texto={estado === 'cobrando' ? 'Cobrando…' : cobro ? `Pagar ${pesos(cobro)}` : 'Confirmar con mi código'} activo={estado !== 'cobrando'} alSeguir={cobrar} />
              </section>
            )}
          </>
        )}
      </div>
    </div>,
    document.body,
  );
}

function Pie({ total, etiqueta = 'Total', texto, activo, alSeguir }) {
  return (
    <div className="ar-r-pie">
      <span>{etiqueta} <b>{pesos(total)}</b></span>
      <button type="button" className="ar-boton" disabled={!activo} onClick={alSeguir}>{texto}</button>
    </div>
  );
}

function EnEspera({ h, alCerrar }) {
  return (
    <section className="ar-r-paso ar-r-enviada">
      <p className="ar-mano">Estás en la fila</p>
      <h2 className="ar-r-titulo">Eres la número <em>{h.posicion}</em></h2>
      <p>{EXPERIENCIAS[h.noche.tipo].nombre} · {fechaLarga(h.noche.fecha)}. {h.auto ? 'Si se libera un lugar, es tuyo al instante y te llega la invitación.' : `Si se libera un lugar te escribimos y tienes ${OFERTA_MIN / 60} h para confirmar.`} Lo ves en Mi Arda.</p>
      <button type="button" className="ar-boton" onClick={alCerrar}>Va</button>
    </section>
  );
}

function Enviada({ r, alListo }) {
  return (
    <section className="ar-r-paso ar-r-enviada">
      <div className="ar-sobre-chico" aria-hidden="true"><span className="ar-sello"><Flama alto={22} /></span></div>
      <h2 className="ar-r-titulo">Tu invitación va <em>en camino</em></h2>
      <p>Se la mandamos a {r.nombre.split(' ')[0]} por WhatsApp con la dirección. Código <b>{r.codigo}</b>.</p>
      <div className="ar-wa">
        <span className="ar-wa-de">Casa Arda</span>
        <p>Hola {r.nombre.split(' ')[0]} ✨ Ya tienes tu lugar. Aquí está tu invitación: ábrela para ver la dirección y, la noche que vengas, para abrir la puerta.</p>
        <span className="ar-wa-link">casaarda.mx/i/{r.codigo.slice(5).toLowerCase()}</span>
      </div>
      {r.grupo && (
        <div className="ar-wa">
          <span className="ar-wa-de">Para tu grupo</span>
          <span>Ya pagaste tu parte. Manda este link: cada quien paga {pesos(r.grupo.parte)} y le llega su invitación.</span>
          <span className="ar-wa-link">casaarda.mx/g/{r.codigo.slice(5).toLowerCase()}</span>
        </div>
      )}
      <button type="button" className="ar-boton" onClick={alListo}>Abrir mi invitación</button>
    </section>
  );
}
