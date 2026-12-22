import { useEffect, useRef, useState } from 'react';

// ─────────────────────────────────────────────────────────────────────────────
// EL LIENZO — un lienzo en blanco sobre el caballete. Con el cursor (o el dedo)
// pintas brochazos que descubren lo que hay detrás: la terraza de noche.
// Al pasar del 42% se termina de pintar solo: "ya es tuya".
// ─────────────────────────────────────────────────────────────────────────────

export default function Lienzo({ foto, alTerminar }) {
  const lienzo = useRef(null);
  const [avance, setAvance] = useState(0);
  const [lista, setLista] = useState(false);
  const ultimo = useRef(null);

  // el lienzo: imprimación de lino con un poco de textura
  useEffect(() => {
    const c = lienzo.current; if (!c) return 0; const ctx = c.getContext('2d');
    const w = c.width = 900; const h = c.height = 1125;
    ctx.fillStyle = '#EDE6DA'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i += 1) {
      ctx.fillStyle = `rgba(${Math.random() < 0.5 ? '120,100,80' : '255,255,255'},${Math.random() * 0.06})`;
      ctx.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1);
    }
    ctx.strokeStyle = 'rgba(60,40,20,0.05)';
    for (let y = 0; y < h; y += 3) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y + 1); ctx.stroke(); }
  }, []);

  const medir = () => {
    const c = lienzo.current; if (!c) return 0; const ctx = c.getContext('2d');
    const d = ctx.getImageData(0, 0, c.width, c.height).data;
    let vacio = 0; let total = 0;
    for (let i = 3; i < d.length; i += 4 * 97) { total += 1; if (d[i] < 40) vacio += 1; }
    return vacio / total;
  };

  // un brochazo = muchas cerdas con jitter que se abren en el trazo
  const pintar = (x0, y0, x1, y1) => {
    const ctx = lienzo.current.getContext('2d');
    ctx.globalCompositeOperation = 'destination-out';
    const dx = x1 - x0; const dy = y1 - y0;
    const largo = Math.hypot(dx, dy) || 1;
    const nx = -dy / largo; const ny = dx / largo;
    const ancho = 70;
    for (let k = 0; k < 26; k += 1) {
      const o = (k / 25 - 0.5) * ancho + (Math.random() - 0.5) * 6;
      ctx.strokeStyle = `rgba(0,0,0,${0.35 + Math.random() * 0.55})`;
      ctx.lineWidth = 2 + Math.random() * 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x0 + nx * o, y0 + ny * o);
      ctx.lineTo(x1 + nx * o + (Math.random() - 0.5) * 3, y1 + ny * o + (Math.random() - 0.5) * 3);
      ctx.stroke();
    }
  };

  const punto = (ev) => {
    const r = lienzo.current.getBoundingClientRect();
    return [((ev.clientX - r.left) / r.width) * 900, ((ev.clientY - r.top) / r.height) * 1125];
  };
  const mover = (ev) => {
    if (lista) return;
    if (ev.pointerType !== 'mouse' && ev.buttons === 0) return;
    const p = punto(ev);
    if (ultimo.current) pintar(...ultimo.current, ...p);
    ultimo.current = p;
  };
  const soltar = () => { ultimo.current = null; };

  // medir de vez en cuando (es caro)
  useEffect(() => {
    if (lista) return undefined;
    const id = setInterval(() => {
      const a = medir(); setAvance(a);
      if (a > 0.42) {
        setLista(true); alTerminar?.();
      }
    }, 450);
    return () => clearInterval(id);
  }, [lista, alTerminar]);

  return (
    <div className={`ar-caballete ${lista ? 'lista' : ''}`}>
      <div className="ar-lienzo" onPointerMove={mover} onPointerLeave={soltar} onPointerUp={soltar} onPointerDown={(ev) => { ultimo.current = punto(ev); }}>
        <img src={foto} alt="" draggable="false" />
        <canvas ref={lienzo} aria-label="Lienzo para pintar con el cursor" />
        {avance < 0.02 && <span className="ar-lienzo-pista">Pinta aquí</span>}
      </div>
      <div className="ar-caballete-patas" aria-hidden="true"><i /><i /><i /></div>
      <p className="ar-lienzo-firma">{lista ? 'Ya es tuya.' : `${Math.round(Math.min(avance / 0.42, 1) * 100)}% pintada`}</p>
    </div>
  );
}
