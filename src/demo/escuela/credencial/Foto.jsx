import { useEffect, useRef, useState } from 'react';
import { Camera, ImageUp, RotateCcw } from 'lucide-react';
import { FOTO, completo, grado, ponerFoto } from '../datos';
import { decir, tope } from '../util';
import { Interruptor, Ventana } from '../comun';
import { quitarFondo } from './quitarFondo';

// Foto de credencial: cámara de la compu (o archivo), encuadre con la silueta y, si la pared es lisa, sin fondo.
const W = 460; const H = 500;

export default function Foto({ a, alCerrar }) {
  const g = grado(a.grado); const video = useRef(null); const lienzo = useRef(null); const archivo = useRef(null);
  const [camara, setCamara] = useState('no');            // no · pidiendo · viva · negada
  const [img, setImg] = useState(null);                  // { el, w, h }
  const [ver, setVer] = useState({ x: 0, y: 0, z: 1 }); const [sin, setSin] = useState(true); const [aviso, setAviso] = useState('');
  const flujo = useRef(null); const jala = useRef(null);

  const apaga = () => { flujo.current?.getTracks().forEach((t) => t.stop()); flujo.current = null; };
  const abierta = useRef(true);
  useEffect(() => { abierta.current = true; return () => { abierta.current = false; apaga(); }; }, []);
  useEffect(() => { if (camara === 'viva' && video.current) { video.current.srcObject = flujo.current; video.current.play().catch(() => {}); } }, [camara]);
  const prende = async () => {
    setImg(null); setCamara('pidiendo');
    try { const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } } }); if (!abierta.current) { s.getTracks().forEach((t) => t.stop()); return; } flujo.current = s; setCamara('viva'); } catch { setCamara('negada'); }
  };
  const toma = () => { const v = video.current; if (!v?.videoWidth) return; const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight; const x = c.getContext('2d'); x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(v, 0, 0); apaga(); setCamara('no'); setVer({ x: 0, y: 0, z: 1 }); setImg({ el: c, w: c.width, h: c.height }); };
  const abre = (f) => { if (!f) return; const u = URL.createObjectURL(f); const im = new Image(); im.onload = () => { apaga(); setCamara('no'); setVer({ x: 0, y: 0, z: 1 }); setImg({ el: im, w: im.naturalWidth, h: im.naturalHeight }); }; im.onerror = () => setAviso('Ese archivo no es una foto.'); im.src = u; };

  // dibuja el recorte; el fondo se quita aquí mismo, en la compu
  const [final, setFinal] = useState(null);
  useEffect(() => {
    if (!img) return undefined;
    const t = setTimeout(() => {
      const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true });
      const k = Math.max(W / img.w, H / img.h) * ver.z; const dw = img.w * k; const dh = img.h * k;
      x.drawImage(img.el, (W - dw) / 2 + ver.x, (H - dh) / 2 + ver.y, dw, dh);
      const limpio = sin ? quitarFondo(c) : null; setAviso(sin && !limpio ? 'La pared no se ve lisa, así que se queda con su fondo.' : '');
      const sale = limpio || c; const v = lienzo.current?.getContext('2d'); if (v) { v.clearRect(0, 0, W, H); v.drawImage(sale, 0, 0); }
      setFinal({ c: sale, limpio: !!limpio });
    }, 60);
    return () => clearTimeout(t);
  }, [img, ver, sin]);

  const arrastra = (ev) => { if (!img) return; ev.currentTarget.setPointerCapture(ev.pointerId); jala.current = { x: ev.clientX, y: ev.clientY, v: ver, k: W / ev.currentTarget.clientWidth }; };
  const mueve = (ev) => { const j = jala.current; if (!j) return; const kb = Math.max(W / img.w, H / img.h) * j.v.z; const lx = Math.max(0, (img.w * kb - W) / 2); const ly = Math.max(0, (img.h * kb - H) / 2); setVer({ ...j.v, x: tope(j.v.x + (ev.clientX - j.x) * j.k, -lx, lx), y: tope(j.v.y + (ev.clientY - j.y) * j.k, -ly, ly) }); };
  const guarda = () => { ponerFoto(a.id, final.limpio ? final.c.toDataURL('image/webp', 0.86) : final.c.toDataURL('image/jpeg', 0.88)); decir(`Listo, la credencial de ${a.nombre} ya tiene foto.`); alCerrar(); };
  const ejemplo = () => { ponerFoto(a.id, `${a.grado}-${String(a.n).padStart(2, '0')}`); decir(`Listo, la credencial de ${a.nombre} ya tiene foto.`); alCerrar(); };
  const tieneEjemplo = a.n < 12 && !a.alta;

  return (
    <Ventana titulo={`Foto de ${a.nombre}`} sub={`${completo(a)}, ${g.nombre}`} alCerrar={alCerrar} ancho={760}>
      <div className="am-foto">
        <div className="am-foto-marco" style={{ '--p': g.papel }} onPointerDown={arrastra} onPointerMove={mueve} onPointerUp={() => { jala.current = null; }}>
          {camara === 'viva' && <video ref={video} playsInline muted />}
          {img && <canvas ref={lienzo} width={W} height={H} />}
          {!img && <svg viewBox="0 0 460 500" className="am-foto-guia" aria-hidden="true"><path d="M230 78c62 0 98 48 98 118 0 76-44 138-98 138s-98-62-98-138c0-70 36-118 98-118ZM28 500c8-92 70-130 140-142M432 500c-8-92-70-130-140-142" fill="none" stroke={camara === 'viva' ? '#fff' : g.sobre} strokeWidth="5" strokeDasharray="3 15" strokeLinecap="round" opacity=".85" /></svg>}
          {!img && camara !== 'viva' && a.foto && <img src={FOTO(a.foto)} alt="" />}
        </div>
        <div className="am-foto-lado">
          {img ? (
            <>
              <p>Arrástrala para centrar la cara en la credencial.</p>
              <label className="am-campo">Acercar<input type="range" min="1" max="3" step="0.02" value={ver.z} onChange={(ev) => setVer((v) => ({ ...v, z: Number(ev.target.value), x: 0, y: 0 }))} /></label>
              <Interruptor prendido={sin} alCambiar={setSin} nota="Funciona con una pared lisa. La foto no sale de esta compu.">Quitar el fondo</Interruptor>
              {aviso && <p className="am-foto-aviso">{aviso}</p>}
              <button type="button" className="am-boton" onClick={guarda} disabled={!final}>Usar esta foto</button>
              <button type="button" className="am-enlace" onClick={() => { setImg(null); setFinal(null); }}><RotateCcw size={16} /> Repetir</button>
            </>
          ) : camara === 'viva' ? (
            <><p>Que la cara llene el óvalo, de frente y con luz pareja.</p><button type="button" className="am-boton" onClick={toma}><Camera size={19} /> Tomar</button><button type="button" className="am-enlace" onClick={() => { apaga(); setCamara('no'); }}>Apagar la cámara</button></>
          ) : (
            <>
              <p>Con la cámara de esta compu o con una foto que ya tengas. De frente, con una pared lisa atrás.</p>
              {camara === 'negada' && <p className="am-foto-aviso">No hay cámara o el navegador no dio permiso. Puedes subir una foto.</p>}
              <button type="button" className="am-boton" onClick={prende} disabled={camara === 'pidiendo'}><Camera size={19} /> {camara === 'pidiendo' ? 'Prendiendo…' : 'Prender la cámara'}</button>
              <button type="button" className="am-boton claro" onClick={() => archivo.current.click()}><ImageUp size={19} /> Subir una foto</button>
              {tieneEjemplo && <button type="button" className="am-enlace" onClick={ejemplo}>Usar una foto de ejemplo</button>}
              <input ref={archivo} type="file" accept="image/*" hidden onChange={(ev) => abre(ev.target.files[0])} />
            </>
          )}
        </div>
      </div>
    </Ventana>
  );
}
