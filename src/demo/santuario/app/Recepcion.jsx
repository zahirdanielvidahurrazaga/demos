import { useEffect, useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { SUCURSALES, hora, pesos } from '../sucursales';
import { proxima, useAhora } from '../sitio/piezas';
import { COACHES, SOCIOS } from './datos';
import { cobra, entra, useSeguimiento, visitas } from './almacen';
import { sesion } from './cuentas';

// RECEPCIÓN. Un lector de QR conectado por USB escribe el código solo: la caja de arriba siempre está lista para recibirlo. Nunca se usa la cámara.
// No hay cupos, así que aquí no se pasa lista: se ve quién entró, si va al corriente y a qué viene.
const PRECIO = { 'Clases ilimitadas': 1650, '3 clases a la semana': 1450, '2 clases a la semana': 1250, 'Gimnasio abierto': 1900, 'Personalizado Elite': 16000, 'Personalizado Lite': 10000 };

export default function Recepcion() {
  const s = useSeguimiento(); const t = useAhora(); const caja = useRef(null); const [lee, setLee] = useState(''); const [quien, setQuien] = useState(null); const [mal, setMal] = useState(''); const [de, setDe] = useState('todas'); const [apuntadas] = useState(visitas);
  useEffect(() => { const f = (e) => { if (e.key.length === 1 && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '')) caja.current?.focus(); }; window.addEventListener('keydown', f); caja.current?.focus({ preventScroll: true }); return () => window.removeEventListener('keydown', f); }, []);
  const pasa = (texto) => {
    const id = texto.trim().replace(/^SANTUARIO.?/i, '').toLowerCase(); const x = SOCIOS.find((q) => q.id === id) || SOCIOS.find((q) => id.length > 2 && q.nombre.toLowerCase().includes(id)); setLee('');
    if (!x) { setMal(texto.trim() ? 'No encontré a nadie con ese pase.' : ''); return; } setMal(''); setQuien({ id: x.id, n: (quien?.n || 0) + 1 }); entra(x.id);
  };
  const x = quien && SOCIOS.find((q) => q.id === quien.id); const debe = x?.debe && !s.pagos[x.id]; const usadas = x?.usa && x.usa[0] >= x.usa[1]; const suc = x && SUCURSALES[x.de]; const clase = suc?.clases && proxima(suc, t); const suya = x?.coach && sesion(s, x.id, t.dia);
  const dentro = s.entradas.map((e) => ({ ...e, q: SOCIOS.find((k) => k.id === e.id) })).filter((e) => e.q && (de === 'todas' || e.q.de === de));
  return (
    <div className="sr">
      <section className="sr-lee">
        <form onSubmit={(e) => { e.preventDefault(); pasa(lee); }}><label htmlFor="sr-pase">Pasa la credencial por el lector o escribe un nombre</label><input id="sr-pase" ref={caja} value={lee} onChange={(e) => setLee(e.target.value)} autoComplete="off" spellCheck={false} /></form>
        {mal && <p role="alert" className="sr-mal">{mal}</p>}
        {x ? (
          <article key={quien.n} className={debe || usadas ? 'ojo' : 'bien'} aria-live="polite">
            <i className="st-tubo" /><h2>{x.nombre}</h2><p>{x.plan}, {suc.id === 'cancun' ? 'Cancún' : suc.nombre}</p>
            <strong>{debe ? `Debe ${pesos(PRECIO[x.plan])}` : usadas ? 'Ya usó sus clases' : 'Adelante'}</strong>
            <p>{debe ? `Su pago venció hace ${x.debe} días.` : usadas ? `Lleva ${x.usa[0]} de ${x.usa[1]} esta semana. Puede pagar una visita de ${pesos(200)}.` : suya ? `Hoy le toca ${suya.titulo.toLowerCase()} con ${COACHES.find((q) => q.id === x.coach).nombre}.` : clase?.faltan === 0 ? `La próxima clase es a las ${hora(clase.clase[0])}.` : `Su plan vence en ${x.vence} días.`}</p>
            {debe && <button type="button" onClick={() => cobra(x.id)}>Ya pagó</button>}{s.pagos[x.id] && <p>Pagó hoy a las {s.pagos[x.id]}.</p>}
          </article>
        ) : <div className="sr-vacio"><h2>Lista para recibir</h2><p>Prueba con las credenciales de abajo.</p></div>}
        <div className="sr-pases">{SOCIOS.filter((q) => ['daniel', 'camila', 'renata', 'lucia'].includes(q.id)).map((q) => <button key={q.id} type="button" onClick={() => pasa(`SANTUARIO:${q.id}`)}><QRCodeSVG value={`SANTUARIO:${q.id}`} size={62} bgColor="#fff" fgColor="#0d0d0e" /><span><b>{q.nombre}</b>{q.plan}</span></button>)}</div>
      </section>
      <aside>
        <header><h2>{dentro.length} {dentro.length === 1 ? 'entró' : 'entraron'} hoy</h2><div>{[['todas', 'Todas'], ['santuario', 'Santuario'], ['elite', 'Elite'], ['cancun', 'Cancún']].map(([k, n]) => <button key={k} type="button" aria-pressed={de === k} onClick={() => setDe(k)}>{n}</button>)}</div></header>
        <ul>{dentro.map((e) => <li key={e.id}><b>{e.q.nombre}</b><span>{e.q.plan}</span><time>{e.hora}</time></li>)}{!dentro.length && <li className="nada">Todavía no entra nadie.</li>}</ul>
        <header><h2>Visitas apartadas</h2></header>
        <ul>{apuntadas.slice(0, 6).map((v, i) => <li key={i}><b>{v.nombre}</b><span>{SUCURSALES[v.de]?.nombre}{v.plan ? `. Le interesa: ${v.plan}` : ''}</span><time>{v.dia}{v.hora ? `, ${hora(v.hora)}` : ''}</time></li>)}{!apuntadas.length && <li className="nada">Cuando alguien aparte su visita en el sitio, sale aquí.</li>}</ul>
      </aside>
    </div>
  );
}
