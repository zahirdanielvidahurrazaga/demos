import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { ArrowUp, Pause, Play, Trash2 } from 'lucide-react';
import { guardaArchivo, traeArchivo } from './archivos';
import './voz.css';

// LAS NOTAS DE VOZ. Se graban con el micrófono del teléfono y se quedan en este navegador (archivos.js). Las de muestra no tienen audio: las lee la voz del propio teléfono.
// En producción, con Capacitor, es el mismo código: iPhone y Android piden permiso de micrófono la primera vez.
const BARRAS = 34; const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
/** Las barritas de una nota de muestra: siempre salen iguales para el mismo texto. */
const ondaDe = (t) => Array.from({ length: BARRAS }, (_, i) => { const c = t.charCodeAt((i * 7) % t.length); const h = (Math.sin(i * 1.7 + c) + 1) / 2; return t[Math.floor((i / BARRAS) * t.length)] === ' ' ? 0.14 : 0.24 + 0.7 * h * (0.65 + 0.35 * Math.sin((i / BARRAS) * Math.PI)); });
const junta = (l) => { if (!l.length) return Array(BARRAS).fill(0.15); const max = Math.max(0.05, ...l); return Array.from({ length: BARRAS }, (_, i) => { const a = Math.floor((i / BARRAS) * l.length); const b = Math.max(a + 1, Math.floor(((i + 1) / BARRAS) * l.length)); return Math.max(0.12, Math.max(...l.slice(a, b)) / max); }); };
const enPalabras = () => { const l = window.speechSynthesis?.getVoices() || []; return l.find((x) => x.lang.replace('_', '-') === 'es-MX') || l.find((x) => x.lang.startsWith('es')) || null; };
const calla = () => window.dispatchEvent(new CustomEvent('sn-calla')); // solo una a la vez

export function NotaVoz({ voz, de }) {
  const [corre, setCorre] = useState(false); const [va, setVa] = useState(0); const [rapido, setRapido] = useState(1); const [lee, setLee] = useState(false); const audio = useRef(null); const reloj = useRef(0); const onda = voz.onda || ondaDe(voz.dice || 'nota');
  const para = () => { cancelAnimationFrame(reloj.current); audio.current?.pause(); if (voz.dice) window.speechSynthesis?.cancel(); setCorre(false); }; const fin = useEffectEvent(para);
  useEffect(() => { const f = () => fin(); window.addEventListener('sn-calla', f); return () => { window.removeEventListener('sn-calla', f); f(); }; }, []);
  const corta = (seg, desde) => { const t0 = performance.now() - desde * 1000; const paso = () => { const t = (performance.now() - t0) / 1000; if (t >= seg) { para(); setVa(0); return; } setVa(t / seg); reloj.current = requestAnimationFrame(paso); }; reloj.current = requestAnimationFrame(paso); };
  const toca = async () => {
    if (corre) { para(); return; } calla(); setCorre(true);
    if (voz.dice) { const seg = voz.seg / rapido; setVa(0); if (window.speechSynthesis) { const u = new SpeechSynthesisUtterance(voz.dice); const v = enPalabras(); if (v) u.voice = v; u.lang = v?.lang || 'es-MX'; u.rate = rapido * 1.02; u.pitch = de === 'coach' ? 1.08 : 0.92; window.speechSynthesis.cancel(); window.speechSynthesis.speak(u); } corta(seg, 0); return; }
    try { if (!audio.current) { const b = await traeArchivo(`voz:${voz.id}`); if (!b) throw new Error('no está'); const x = new Audio(URL.createObjectURL(b)); x.onended = () => { para(); setVa(0); }; audio.current = x; } const x = audio.current; x.playbackRate = rapido; await x.play(); const paso = () => { setVa(Math.min(1, x.currentTime / voz.seg)); reloj.current = requestAnimationFrame(paso); }; paso(); } catch { setCorre(false); setVa(0); corta(voz.seg, 0); setCorre(true); }
  };
  const cambia = () => { const n = rapido === 1 ? 1.5 : rapido === 1.5 ? 2 : 1; setRapido(n); if (audio.current) audio.current.playbackRate = n; };
  return (
    <div className={`vz ${corre ? 'corre' : ''}`}><button type="button" className="vz-toca" aria-label={corre ? 'Detener la nota de voz' : `Oír la nota de voz, ${voz.seg} segundos`} onClick={toca}>{corre ? <Pause size={19} fill="currentColor" strokeWidth={0} /> : <Play size={19} fill="currentColor" strokeWidth={0} />}</button>
      <div className="vz-onda" aria-hidden="true">{onda.map((h, i) => <i key={i} className={i / BARRAS < va ? 'ya' : ''} style={{ '--h': h.toFixed(2) }} />)}</div>
      <span>{mmss(corre || va ? va * voz.seg : voz.seg)}</span><button type="button" className="vz-rapido" aria-label={`Velocidad ${rapido}`} onClick={cambia}>{rapido}×</button>
      {voz.dice && <button type="button" className="vz-texto" aria-expanded={lee} onClick={() => setLee((x) => !x)}>{lee ? voz.dice : 'Leer en lugar de oír'}</button>}</div>
  );
}

/** Graba con el micrófono. `alMandar({ id, seg, onda })` cuando ya quedó guardada. */
export function Grabadora({ alMandar, alCerrar }) {
  const [seg, setSeg] = useState(0); const [nivel, setNivel] = useState([]); const [mal, setMal] = useState(null); const g = useRef({ picos: [], trozos: [], manda: false }); const manda = useEffectEvent(alMandar);
  useEffect(() => {
    const x = g.current; let vivo = true; let r = 0; let ctx = null; let flujo = null; x.picos = []; x.trozos = []; x.manda = false;
    (async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) throw new Error('sin micrófono');
        flujo = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); if (!vivo) { flujo.getTracks().forEach((t) => t.stop()); return; }
        const tipo = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find((t) => MediaRecorder.isTypeSupported(t)); const m = new MediaRecorder(flujo, tipo ? { mimeType: tipo } : undefined); x.m = m; m.ondataavailable = (e) => { if (e.data.size) x.trozos.push(e.data); };
        m.onstop = async () => { flujo.getTracks().forEach((t) => t.stop()); if (!x.manda) return; const id = `v${Date.now()}`; const dura = Math.max(1, Math.round((performance.now() - x.t0) / 1000)); try { await guardaArchivo(`voz:${id}`, new Blob(x.trozos, { type: m.mimeType || 'audio/webm' })); manda({ id, seg: dura, onda: junta(x.picos) }); } catch { setMal('No se pudo guardar. Intenta otra vez.'); } };
        ctx = new (window.AudioContext || window.webkitAudioContext)(); const a = ctx.createAnalyser(); a.fftSize = 512; ctx.createMediaStreamSource(flujo).connect(a); const d = new Uint8Array(a.fftSize); m.start(250); x.t0 = performance.now(); let antes = 0;
        const paso = (t) => { a.getByteTimeDomainData(d); if (t - antes > 70) { antes = t; let p = 0; for (const v of d) p = Math.max(p, Math.abs(v - 128) / 128); x.picos.push(p); setNivel(x.picos.slice(-26)); setSeg((performance.now() - x.t0) / 1000); if (performance.now() - x.t0 > 120000) { x.manda = true; m.stop(); return; } } r = requestAnimationFrame(paso); }; r = requestAnimationFrame(paso);
      } catch (e) { if (vivo) setMal(e?.name === 'NotAllowedError' ? 'No hay permiso para el micrófono. Actívalo en los ajustes de tu navegador.' : 'Aquí no hay micrófono. En el teléfono sí se puede grabar.'); }
    })();
    return () => { vivo = false; cancelAnimationFrame(r); ctx?.close().catch(() => {}); if (x.m?.state === 'recording') x.m.stop(); else flujo?.getTracks().forEach((t) => t.stop()); };
  }, []);
  const listo = () => { const x = g.current; if (x.m?.state !== 'recording' || seg < 0.6) { alCerrar(); return; } x.manda = true; x.m.stop(); };
  if (mal) return <div className="vz-graba mal" role="alert"><p>{mal}</p><button type="button" onClick={alCerrar}>Entendido</button></div>;
  return <div className="vz-graba" role="status" aria-label="Grabando nota de voz"><button type="button" aria-label="Borrar la nota" onClick={alCerrar}><Trash2 size={20} /></button><i className="vz-punto" /><b>{mmss(seg)}</b><div className="vz-onda" aria-hidden="true">{nivel.map((h, i) => <i key={i} style={{ '--h': Math.max(0.1, Math.min(1, h * 1.8)).toFixed(2) }} />)}</div><button type="button" className="manda" aria-label="Mandar la nota de voz" onClick={listo}><ArrowUp size={21} strokeWidth={2.6} /></button></div>;
}
