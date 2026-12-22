import { useCallback, useEffect, useRef, useState } from 'react';
import { CAPAS, OBRA_H, OBRA_W, PALETAS, brochazo, lino, obraPorCapas } from './obra';

// ─────────────────────────────────────────────────────────────────────────────
// LA OBRA DE ESTA NOCHE, GUIADA (18-dic-2026)
// Pintas «Noche sobre la Estrella» en tres capas, como la enseña la guía en la
// terraza: el cielo, la Estrella, las luces. Tus brochazos DESCUBREN cada capa
// (la obra ya está pintada por debajo), así que a nadie le sale fea, pero cada
// quien la deja distinta: donde no pasaste, se queda el lino.
// Con `neon` la misma obra cambia a pintura fluorescente.
// ─────────────────────────────────────────────────────────────────────────────

const lienzo = (w = OBRA_W, h = OBRA_H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const blanco = () => '#fff';

export default function ObraGuiada({ neon = false, alTerminar, alApartar, nocheTexto }) {
  const vista = useRef(null);
  // lienzos de trabajo (una máscara por capa, uno temporal y el lino)
  const [L] = useState(() => ({ mascaras: CAPAS.map(() => lienzo()), tmp: lienzo(), base: lino(OBRA_W, OBRA_H) }));
  const ultimo = useRef(null);
  const sucio = useRef(true);
  const llenando = useRef(false);
  const [capa, setCapa] = useState(0);
  const [avance, setAvance] = useState([0, 0, 0]);
  const [lista, setLista] = useState(false);
  const [final, setFinal] = useState(null); // dataURL de la obra terminada
  const capaRef = useRef(0);
  const neonRef = useRef(neon);
  useEffect(() => { capaRef.current = capa; neonRef.current = neon; }, [capa, neon]);

  // dibuja: lino + cada capa recortada por lo que pintaste + la «calca» de la actual
  const dibujar = useCallback(() => {
    const c = vista.current; if (!c) return;
    const x = c.getContext('2d');
    const obra = obraPorCapas({ neon: neonRef.current });
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
    if (neonRef.current) { x.fillStyle = '#0B0714'; x.fillRect(0, 0, OBRA_W, OBRA_H); x.globalAlpha = 0.18; x.drawImage(L.base, 0, 0); x.globalAlpha = 1; }
    else x.drawImage(L.base, 0, 0);
    const actual = capaRef.current;
    CAPAS.forEach((cp, i) => {
      if (i > actual && !lista) return;
      const t = L.tmp.getContext('2d');
      t.globalCompositeOperation = 'source-over'; t.clearRect(0, 0, OBRA_W, OBRA_H);
      t.drawImage(L.mascaras[i], 0, 0);
      t.globalCompositeOperation = 'source-in';
      t.drawImage(obra[cp.id], 0, 0);
      x.drawImage(L.tmp, 0, 0);
    });
    if (!lista) {
      x.globalAlpha = actual === 0 ? 0.16 : 0.22;
      x.drawImage(obra[CAPAS[actual].id], 0, 0);
      x.globalAlpha = 1;
    }
  }, [lista, L]);

  useEffect(() => { sucio.current = true; }, [neon, capa, lista]);
  useEffect(() => {
    let id;
    const paso = () => { if (sucio.current) { sucio.current = false; dibujar(); } id = requestAnimationFrame(paso); };
    id = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(id);
  }, [dibujar]);

  // cuánto de la capa actual ya descubriste (solo cuenta donde la capa tiene pintura)
  const muestras = useRef({});
  const medir = useCallback(() => {
    const i = capaRef.current;
    const k = `${i}-${neonRef.current}`;
    if (!muestras.current[k]) {
      const d = obraPorCapas({ neon: neonRef.current })[CAPAS[i].id].getContext('2d').getImageData(0, 0, OBRA_W, OBRA_H).data;
      const idx = [];
      for (let p = 3; p < d.length; p += 4 * 37) if (d[p] > 40) idx.push(p);
      muestras.current[k] = idx;
    }
    const m = L.mascaras[i].getContext('2d').getImageData(0, 0, OBRA_W, OBRA_H).data;
    const idx = muestras.current[k];
    let si = 0; idx.forEach((p) => { if (m[p] > 70) si += 1; });
    return idx.length ? si / idx.length : 0;
  }, [L]);
  useEffect(() => {
    if (lista) return undefined;
    const id = setInterval(() => {
      const a = medir();
      setAvance((v) => { const n = [...v]; n[capaRef.current] = a; return n; });
    }, 350);
    return () => clearInterval(id);
  }, [medir, lista]);

  const pintar = (x0, y0, x1, y1, i = capaRef.current, ancho = CAPAS[i].ancho) => {
    const m = L.mascaras[i].getContext('2d');
    // el cuerpo de la pincelada (carga de pintura) y encima las cerdas
    m.globalAlpha = 0.6; m.strokeStyle = '#fff'; m.lineCap = 'round'; m.lineWidth = ancho * 0.8;
    m.beginPath(); m.moveTo(x0, y0); m.lineTo(x1, y1); m.stroke(); m.globalAlpha = 1;
    brochazo(m, x0, y0, x1, y1, ancho, blanco, Math.random, { alfa: [0.4, 0.95], grosor: [2, 5] });
    sucio.current = true;
  };

  const punto = (ev) => {
    const r = vista.current.getBoundingClientRect();
    return [((ev.clientX - r.left) / r.width) * OBRA_W, ((ev.clientY - r.top) / r.height) * OBRA_H];
  };
  const bajar = (ev) => {
    if (lista || llenando.current) return;
    ev.preventDefault();
    ev.currentTarget.setPointerCapture?.(ev.pointerId);
    const p = punto(ev);
    ultimo.current = p;
    // un toque también pinta (las luces se ponen a toquecitos)
    pintar(p[0] - 4, p[1] - 2, p[0] + 4, p[1] + 2);
  };
  const mover = (ev) => {
    if (!ultimo.current || lista || llenando.current) return;
    const p = punto(ev);
    pintar(...ultimo.current, ...p);
    ultimo.current = p;
  };
  const soltar = () => { ultimo.current = null; };

  // termina la capa a brochazos rápidos y pasa a la siguiente
  const rellenar = (i, listo) => {
    llenando.current = true;
    const t0 = performance.now();
    const paso = () => {
      const t = (performance.now() - t0) / 700;
      for (let k = 0; k < 4; k += 1) {
        const y = Math.random() * OBRA_H; const x = Math.random() * OBRA_W;
        pintar(x - 160, y, x + 160, y + (Math.random() - 0.5) * 30, i, 110);
      }
      if (t < 1) { requestAnimationFrame(paso); return; }
      const m = L.mascaras[i].getContext('2d');
      m.globalAlpha = 1; m.fillStyle = '#fff'; m.fillRect(0, 0, OBRA_W, OBRA_H);
      sucio.current = true; llenando.current = false;
      listo?.();
    };
    requestAnimationFrame(paso);
  };

  const firmar = () => {
    const c = lienzo(); const x = c.getContext('2d');
    x.drawImage(vista.current, 0, 0);
    x.font = '600 34px Caveat, cursive'; x.textAlign = 'right';
    x.fillStyle = neon ? '#FFE14A' : '#F6E7B8';
    const hoy = new Date().toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
    x.fillText(`Casa Arda · ${hoy}`, OBRA_W - 34, OBRA_H - 30);
    return c;
  };

  const siguiente = () => {
    const i = capa;
    rellenar(i, () => {
      if (i < CAPAS.length - 1) { setCapa(i + 1); return; }
      setLista(true);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        dibujar();
        const c = firmar();
        setFinal(c.toDataURL('image/jpeg', 0.92));
        alTerminar?.(c);
      }));
    });
  };

  const otraVez = () => {
    L.mascaras.forEach((m) => m.getContext('2d').clearRect(0, 0, OBRA_W, OBRA_H));
    setCapa(0); setAvance([0, 0, 0]); setLista(false); setFinal(null); sucio.current = true;
  };

  const a = avance[capa];
  const puede = a > 0.45;
  const pal = PALETAS[neon ? 'neon' : 'noche'][CAPAS[capa].id];

  return (
    <div className={`al-obra ${lista ? 'lista' : ''}`}>
      <div className="al-obra-caballete">
        <div className="al-obra-marco">
          <canvas ref={vista} width={OBRA_W} height={OBRA_H}
            onPointerDown={bajar} onPointerMove={mover} onPointerUp={soltar} onPointerCancel={soltar} onPointerLeave={soltar}
            aria-label="Lienzo: arrastra para pintar la capa" />
          {!lista && a < 0.02 && <span className="al-obra-pista">Arrastra para pintar</span>}
        </div>
      </div>

      <div className="al-obra-guia">
        {!lista ? (
          <>
            <ol className="al-obra-pasos">
              {CAPAS.map((c, i) => (
                <li key={c.id} className={i === capa ? 'aqui' : i < capa ? 'hecha' : ''}>
                  <span>{String(i + 1).padStart(2, '0')}</span>{c.nombre}
                </li>
              ))}
            </ol>
            <p className="al-obra-consejo">{CAPAS[capa].consejo}</p>
            <div className="al-paleta" aria-hidden="true">
              {pal.map((col, i) => <i key={col} style={{ background: col, '--g': `${(i * 37) % 60 - 30}deg` }} />)}
            </div>
            <div className="al-obra-avance">
              <div className="al-obra-riel"><i style={{ width: `${Math.min(100, (a / 0.45) * 100)}%` }} /></div>
              <button type="button" className="al-boton" disabled={!puede} onClick={siguiente}>
                {capa < CAPAS.length - 1 ? `Listo, sigue ${CAPAS[capa + 1].nombre.toLowerCase()}` : 'Firmarla'}
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="al-mano">Quedó tuya.</p>
            <h3 className="al-obra-titulo">Ahora píntala en grande, <em>frente a la de verdad.</em></h3>
            <p className="al-obra-consejo">Lienzo de 40 × 50, la guía a tu lado, cena y una copa. {nocheTexto}</p>
            <div className="al-obra-acciones">
              <button type="button" className="al-boton" onClick={alApartar}>Apartar mi caballete</button>
              {final && <a className="al-enlace" href={final} download="mi-obra-casa-arda.jpg">Guardar mi obra</a>}
              <button type="button" className="al-enlace" onClick={otraVez}>Pintar otra vez</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
