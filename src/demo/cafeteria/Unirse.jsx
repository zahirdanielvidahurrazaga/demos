import { useState } from 'react';
import { MODELOS, SUCURSALES, dinero, hacerseSocio, sucursalDe, termoDe, termosDe } from './datos';
import { TermoPlano } from './marca';
import { PagoPrueba, Ventana, avisar } from './comun';
import './unirse.css';

// ── hazte socio (ventana) ───────────────────────────────────────────────────
export default function Unirse({ e, termo, setTermo, nombre, setNombre, alCerrar, alListo }) {
  const [suc, setSuc] = useState('upaep');
  const [paso, setPaso] = useState('datos');
  const t = termoDe(termo);
  const listo = nombre.trim().length >= 2;
  const unirse = () => {
    hacerseSocio({ nombre: nombre.trim(), termo, suc });
    avisar(`¡Ya eres del club, ${nombre.trim().split(' ')[0]}!`);
    alListo();
  };
  return (
    <Ventana titulo={paso === 'datos' ? 'Únete al club' : `Pagar ${dinero(e.club.precio)}`} alCerrar={alCerrar} ancho={440}>
      {paso === 'datos' ? (
        <div className="bh-unirse">
          <div className="bh-unirse-termo">
            <TermoPlano color={termo} size={64} />
            <div>
              <b>{t.nombre}</b>
              <span>{e.club.dias} días de club, café gratis cada mañana</span>
              <div className="bh-unirse-colores">{MODELOS.flatMap((m) => termosDe(m.id)).map((x) => (
                <button key={x.id} type="button" className={termo === x.id ? 'activo' : ''} onClick={() => setTermo(x.id)} title={x.nombre}><TermoPlano color={x.id} size={14} /></button>
              ))}</div>
            </div>
          </div>
          <label className="bh-campo"><span>Tu nombre</span><input value={nombre} onChange={(ev) => setNombre(ev.target.value.slice(0, 26))} placeholder="Nombre y apellido" autoComplete="name" /></label>
          <div className="bh-campo"><span>Lo recoges en</span>
            <div className="bh-chips">{SUCURSALES.map((s) => <button key={s.id} type="button" className={suc === s.id ? 'activo' : ''} onClick={() => setSuc(s.id)}>{s.nombre}</button>)}</div>
          </div>
          <button type="button" className="bc-boton lleno grande" disabled={!listo} onClick={() => setPaso('pago')}>{listo ? `Seguir por ${dinero(e.club.precio)}` : 'Escribe tu nombre para seguir'}</button>
        </div>
      ) : (
        <>
          <p className="bc-resumen-pago">{t.nombre}, {e.club.dias} días. Lo recoges en {sucursalDe(suc).nombre}.</p>
          <PagoPrueba total={e.club.precio} alPagar={unirse} boton="Pagar" />
        </>
      )}
    </Ventana>
  );
}

