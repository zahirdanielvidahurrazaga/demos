import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  EXPERIENCIAS, REACCIONES, ahora, borrarFoto, fechaLarga, fotosAbiertas, fotosDe, horaDe, puedeVerFotos,
  reaccionar, subirFoto, useArda,
} from './datos';
import { achicarFoto, guardarFoto } from './foto';

// ─────────────────────────────────────────────────────────────────────────────
// LA NOCHE EN FOTOS — como las galerías de las bodas y comuniones: cada quien
// sube las suyas durante la noche, pero aquí SOLO las ven los que fueron
// (tener lugar esa noche es la llave). Reacciones, guardar foto y borrar las
// propias. El dueño puede ocultar cualquiera desde su panel.
// ─────────────────────────────────────────────────────────────────────────────

export default function Galeria({ noche, alCerrar, dueno = false }) {
  const e = useArda();
  const fotos = fotosDe(e, noche.id);
  const [visor, setVisor] = useState(null);
  const [subiendo, setSubiendo] = useState(0);
  const [error, setError] = useState('');
  const entrada = useRef(null);
  const puede = dueno || puedeVerFotos(e, noche.id);
  const abiertas = fotosAbiertas(noche, ahora());

  useEffect(() => {
    const tecla = (ev) => { if (ev.key === 'Escape' && visor === null) alCerrar(); };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [alCerrar, visor]);

  const subir = async (lista) => {
    setError('');
    const archivos = [...lista].slice(0, 6);
    setSubiendo(archivos.length);
    for (const a of archivos) {
      try { subirFoto(noche.id, await achicarFoto(a)); } catch { setError('Una foto no se pudo leer.'); }
      setSubiendo((x) => x - 1);
    }
  };

  return createPortal(
    <div className="ar ar-galeria" role="dialog" aria-modal="true" aria-label="Fotos de la noche">
      <header className="ar-galeria-cab">
        <button type="button" className="ar-x" onClick={alCerrar}>← Volver</button>
        <div>
          <p className="ar-et">{EXPERIENCIAS[noche.tipo].nombre} · {fechaLarga(noche.fecha)}</p>
          <h2>{noche.obra.nombre}</h2>
        </div>
        {puede && abiertas && !dueno && (
          <button type="button" className="ar-boton" disabled={subiendo > 0} onClick={() => entrada.current?.click()}>
            {subiendo ? `Subiendo ${subiendo}…` : 'Subir fotos'}
          </button>
        )}
        <input ref={entrada} type="file" accept="image/*" multiple hidden onChange={(ev) => { subir(ev.target.files); ev.target.value = ''; }} />
      </header>

      {!puede ? (
        <div className="ar-galeria-candado">
          <p className="ar-mano">Lo que pasa en la terraza…</p>
          <p>Las fotos de cada noche solo las ven los que estuvieron ahí.</p>
        </div>
      ) : (
        <>
          <p className="ar-galeria-nota">
            {fotos.length} {fotos.length === 1 ? 'foto' : 'fotos'} · solo las ven los que vinieron esta noche
            {error && <b> · {error}</b>}
          </p>
          {fotos.length ? (
            <ul className="ar-galeria-muro">
              {fotos.map((f, i) => (
                <li key={f.id} className={f.nueva ? 'nueva' : ''}>
                  <button type="button" onClick={() => setVisor(i)}>
                    <img src={f.src} alt={`Foto de ${f.autor}`} loading="lazy" />
                    <span className="ar-galeria-pie"><b>{f.autor.split(' ')[0]}</b> <Reacciones f={f} mini /></span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="ar-galeria-candado">
              <p className="ar-mano">{abiertas ? 'Sé la primera en subir una' : 'Se abre la noche de tu reserva'}</p>
              <p>{abiertas ? 'Tus fotos de la noche, la mesa, la vista, tu obra a medias.' : 'Desde que llegas a la terraza puedes subir fotos y ver las de los demás.'}</p>
            </div>
          )}
        </>
      )}

      {visor !== null && fotos[visor] && (
        <Visor fotos={fotos} i={visor} alMover={setVisor} alCerrar={() => setVisor(null)} sesion={e.sesion} />
      )}
    </div>,
    document.body,
  );
}

export function Reacciones({ f, mini = false }) {
  if (mini) {
    const total = Object.values(f.r).reduce((s, n) => s + n, 0);
    const top = REACCIONES.filter(([k]) => f.r[k]).sort((a, b) => f.r[b[0]] - f.r[a[0]]).slice(0, 2);
    return total ? <i className="ar-reac-mini">{top.map(([, em]) => em).join('')} {total}</i> : null;
  }
  return (
    <div className="ar-reac">
      {REACCIONES.map(([k, em]) => (
        <button key={k} type="button" className={f.yo.includes(k) ? 'on' : ''} onClick={() => reaccionar(f.id, k)} aria-pressed={f.yo.includes(k)}>
          <span>{em}</span>{f.r[k] > 0 && <b>{f.r[k]}</b>}
        </button>
      ))}
    </div>
  );
}

function Visor({ fotos, i, alMover, alCerrar, sesion }) {
  const f = fotos[i];
  const mover = useCallback((d) => alMover((x) => (x + d + fotos.length) % fotos.length), [alMover, fotos.length]);
  useEffect(() => {
    const tecla = (ev) => {
      if (ev.key === 'Escape') alCerrar();
      if (ev.key === 'ArrowRight') mover(1);
      if (ev.key === 'ArrowLeft') mover(-1);
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [alCerrar, mover]);
  const inicio = useRef(null);
  return (
    <div className="ar-visor" onTouchStart={(ev) => { inicio.current = ev.touches[0].clientX; }}
      onTouchEnd={(ev) => { const dx = ev.changedTouches[0].clientX - (inicio.current ?? 0); if (Math.abs(dx) > 50) mover(dx < 0 ? 1 : -1); }}>
      <button type="button" className="ar-visor-cerrar" onClick={alCerrar}>Cerrar</button>
      <img key={f.id} src={f.src} alt={`Foto de ${f.autor}`} />
      {fotos.length > 1 && (
        <>
          <button type="button" className="ar-visor-flecha izq" onClick={() => mover(-1)} aria-label="Anterior">←</button>
          <button type="button" className="ar-visor-flecha der" onClick={() => mover(1)} aria-label="Siguiente">→</button>
        </>
      )}
      <footer className="ar-visor-pie">
        <p><b>{f.autor}</b> · {horaDe(f.t)} · {i + 1}/{fotos.length}</p>
        <Reacciones f={f} />
        <div className="ar-visor-acciones">
          <button type="button" className="ar-mini" onClick={() => guardarFoto(f.src, `casa-arda-${f.id}.jpg`)}>Guardar foto</button>
          {f.tel && f.tel === sesion && <button type="button" className="ar-mini" onClick={() => { borrarFoto(f.id); alCerrar(); }}>Borrar la mía</button>}
        </div>
      </footer>
    </div>
  );
}
