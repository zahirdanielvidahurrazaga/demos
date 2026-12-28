import { useEffect, useMemo, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { useAuth } from '../../../context/AuthContext';
import { toLocalDateStr } from '../../../lib/dates';
import { clasesDelDia, hora, minutosDelDia, nombreCoach } from '../datos';
import { RITMO, RITMOS, onda, ritmoDe } from '../sitio/marcaRitmos';
import { Encabezado } from './Panel';

// ─────────────────────────────────────────────────────────────────────────────
// HISTORIAS — la imagen de Instagram (1080×1920) con el horario, en la marca de
// Alma. Lo mismo que hacía el generador de Be Fit: semana o un solo día, oscuro
// o claro, la fecha que quieras, compartir en el celular y descargar en compu.
// Se dibuja en un lienzo, así lo que ves es exactamente lo que se comparte.
// ─────────────────────────────────────────────────────────────────────────────

const DIA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']; const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const C = { claro: { fondo: '#ffa4b9', tinta: '#551022', fuerte: '#d9361a', caja: '#fffaf3', letra: '#2f0b1a' }, oscuro: { fondo: '#2f0b1a', tinta: '#fff3ea', fuerte: '#ffd23f', caja: '#4a1427', letra: '#fff3ea' } };
const COLOR = { soltar: ['#ffa4b9', '#551022'], fluir: ['#394ee1', '#fff0f3'], activar: ['#7a2a38', '#ffe9ed'] };
const deFecha = (f) => new Date(`${f}T12:00:00`); const mas = (f, n) => { const d = deFecha(f); d.setDate(d.getDate() + n); return toLocalDateStr(d); };

function pinta(ctx, { semana, claro, fecha, clases, coaches }) {
  const c = C[claro ? 'claro' : 'oscuro']; const F = (peso, px, ancho = 'expanded') => { ctx.font = `${peso} ${px}px 'Mona Sans', Manrope, sans-serif`; try { ctx.fontStretch = ancho; ctx.letterSpacing = `${(-px * 0.045).toFixed(1)}px`; } catch { /* navegador viejo */ } };
  const T = (t, x, y, color, max) => { ctx.fillStyle = color; ctx.fillText(t, x, y, max); };
  const caja = (x, y, w, h, r, color) => { ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); };
  const ola = (r, x, y, w, h, color, grueso) => { ctx.save(); ctx.translate(x, y); ctx.strokeStyle = color; ctx.lineWidth = grueso; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(new Path2D(onda(r, w, h))); ctx.restore(); };
  const simbolo = (r, x, y, d) => { ctx.fillStyle = claro || r.id !== 'activar' ? COLOR[r.id][0] : '#a8485a'; ctx.beginPath(); ctx.arc(x, y, d / 2, 0, 7); ctx.fill(); ola(r, x - d * 0.31, y - d * 0.17, d * 0.62, d * 0.34, COLOR[r.id][1], d * 0.062); };
  ctx.textBaseline = 'alphabetic'; caja(0, 0, 1080, 1920, 0, c.fondo);
  F(900, 176); T('alma', 62, 330, c.fuerte); F(700, 38, 'normal'); ctx.textAlign = 'right'; T('Pilates reformer', 1008, 330, c.tinta); ctx.textAlign = 'left';
  if (semana) {
    const lunes = mas(fecha, -((deFecha(fecha).getDay() + 6) % 7)); const dias = Array.from({ length: 7 }, (_, i) => mas(lunes, i)); const a = deFecha(dias[0]); const b = deFecha(dias[6]);
    const filas = [...new Set(dias.flatMap((d) => clasesDelDia(clases, d).map((k) => k.time)))].sort((x, y) => minutosDelDia(x) - minutosDelDia(y)).slice(0, 10);
    F(900, 92); T('Horario de', 62, 470, c.tinta); T('la semana', 62, 556, c.tinta); F(700, 40, 'normal'); T(`Del ${a.getDate()} de ${MES[a.getMonth()]} al ${b.getDate()} de ${MES[b.getMonth()]}`, 64, 624, c.tinta);
    const x0 = 236; const w = 114; const y0 = 780; const alto = Math.min(98, 760 / Math.max(1, filas.length)); caja(36, 668, 1008, y0 - 668 + filas.length * alto + 26, 52, c.caja);
    dias.forEach((d, i) => { const q = deFecha(d); ctx.textAlign = 'center'; F(650, 27, 'normal'); T(DIA[q.getDay()].slice(0, 3).replace(/^./, (z) => z.toUpperCase()), x0 + i * w + 30, 722, c.letra); F(900, 38); T(String(q.getDate()), x0 + i * w + 30, 764, c.letra); });
    filas.forEach((t, j) => { const y = y0 + j * alto + alto / 2 + 8; const h = hora(t); ctx.textAlign = 'left'; F(850, 33); T(h.texto, 66, y + 11, c.letra); const an = ctx.measureText(h.texto).width; F(650, 22, 'normal'); T(h.sufijo, 74 + an, y + 11, c.letra); dias.forEach((d, i) => { const k = clasesDelDia(clases, d).find((z) => z.time === t); if (k) simbolo(ritmoDe(k.title), x0 + i * w + 30, y, Math.min(84, alto - 12)); else { ctx.globalAlpha = 0.25; caja(x0 + i * w + 24, y - 2, 12, 5, 3, c.letra); ctx.globalAlpha = 1; } }); });
    const y = 1640; RITMOS.forEach((r, i) => { const x = 104 + i * 330; ctx.fillStyle = c.caja; ctx.beginPath(); ctx.arc(x, y, 44, 0, 7); ctx.fill(); simbolo(r, x, y, 74); ctx.textAlign = 'left'; F(850, 38); T(r.nombre, x + 54, y + 1, c.tinta); F(600, 25, 'normal'); T(['Intensidad suave', 'Intensidad media', 'Intensidad alta'][i], x + 54, y + 33, c.tinta); });
  } else {
    const q = deFecha(fecha); const lista = clasesDelDia(clases, fecha).slice(0, 9); F(900, 128); T(DIA[q.getDay()].replace(/^./, (z) => z.toUpperCase()), 60, 500, c.tinta); F(700, 44, 'normal'); T(`${q.getDate()} de ${MES[q.getMonth()]}`, 66, 566, c.tinta);
    const alto = Math.min(128, 1010 / Math.max(1, lista.length)); caja(36, 616, 1008, Math.max(200, lista.length * alto + 44), 56, c.caja); if (!lista.length) { F(800, 44); T('No hay clases este día', 84, 730, c.letra); }
    lista.forEach((k, j) => { const y = 638 + j * alto + alto / 2; const h = hora(k.time); if (j) { ctx.globalAlpha = 0.16; caja(76, y - alto / 2 - 1, 928, 2.5, 0, c.letra); ctx.globalAlpha = 1; } F(850, 48); T(h.texto, 78, y + 17, c.letra); const an = ctx.measureText(h.texto).width; F(650, 28, 'normal'); T(h.sufijo, 88 + an, y + 17, c.letra); simbolo(ritmoDe(k.title), 346, y, Math.min(86, alto - 22)); F(850, 42); T(k.title, 418, y + 1, c.letra, 580); F(600, 28, 'normal'); T(`Con ${nombreCoach(k, coaches)}`, 420, y + 38, c.letra); });
  }
  ctx.textAlign = 'left'; ola(RITMO.fluir, 62, 1716, 330, 76, c.fuerte, 14); F(850, 46); ctx.textAlign = 'right'; T('Aparta tu lugar en la app', 1014, 1772, c.tinta); ctx.textAlign = 'left';
}

export default function Historias() {
  const { globalClasses, coaches } = useAuth(); const ref = useRef(null);
  const [semana, setSemana] = useState(false); const [claro, setClaro] = useState(true); const [fecha, setFecha] = useState(() => toLocalDateStr()); const [aviso, setAviso] = useState(''); const [ocupado, setOcupado] = useState(false);
  const datos = useMemo(() => ({ semana, claro, fecha, clases: globalClasses, coaches }), [semana, claro, fecha, globalClasses, coaches]);
  useEffect(() => { let vivo = true; const p = () => { const ctx = ref.current?.getContext('2d'); if (vivo && ctx) pinta(ctx, datos); }; p(); Promise.all([850, 700, 600].map((n) => document.fonts.load(`${n} 40px 'Mona Sans'`))).then(p).catch(() => {}); return () => { vivo = false; }; }, [datos]);
  const comparte = async () => {
    setOcupado(true); setAviso(''); const nombre = `horario-alma-${fecha}.png`;
    try {
      const blob = await new Promise((si) => ref.current.toBlob(si, 'image/png'));
      if (Capacitor.isNativePlatform()) {
        const { Filesystem, Directory } = await import('@capacitor/filesystem'); const { Share } = await import('@capacitor/share');
        await Filesystem.writeFile({ path: nombre, data: ref.current.toDataURL('image/png').split(',')[1], directory: Directory.Cache }); const { uri } = await Filesystem.getUri({ path: nombre, directory: Directory.Cache }); await Share.share({ title: 'Horario de Studio Alma', files: [uri] }); return;
      }
      const archivo = new File([blob], nombre, { type: 'image/png' }); const celular = window.matchMedia('(pointer: coarse)').matches;
      if (celular && navigator.canShare?.({ files: [archivo] })) { await navigator.share({ files: [archivo], title: 'Horario de Studio Alma' }); return; }
      const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = nombre; a.click(); setTimeout(() => URL.revokeObjectURL(url), 2000); setAviso('La imagen se descargó. Súbela a tu historia.');
    } catch (e) { if (e?.name !== 'AbortError') setAviso('No se pudo hacer la imagen. Inténtalo de nuevo.'); } finally { setOcupado(false); }
  };
  const dos = (titulo, v, pon, a, b) => <div><p style={{ fontWeight: 750 }}>{titulo}</p><div className="ak-opciones" style={{ margin: '10px 0 0' }}><button type="button" aria-pressed={v} onClick={() => pon(true)}>{a}</button><button type="button" aria-pressed={!v} onClick={() => pon(false)}>{b}</button></div></div>;
  return (
    <>
      <Encabezado titulo="Historias" sub="La imagen con el horario, lista para subir a Instagram." />
      <div className="ak-historia">
        <canvas ref={ref} width={1080} height={1920} role="img" aria-label={`Historia con el horario ${semana ? 'de la semana' : 'del día'} ${fecha}`} />
        <div className="ak-col" style={{ gap: 26 }}>
          {dos('Qué horario', semana, setSemana, 'Toda la semana', 'Un solo día')}{dos('Color', claro, setClaro, 'Claro', 'Oscuro')}
          <label className="ak-campo" style={{ margin: 0 }}>{semana ? 'Semana del' : 'Día'}<input type="date" value={fecha} onChange={(e) => e.target.value && setFecha(e.target.value)} /></label>
          <button type="button" className="ak-boton ancho" onClick={comparte} disabled={ocupado}>{ocupado ? 'Haciendo la imagen…' : 'Compartir o descargar'}</button>
          <p className="ak-sub">{aviso || 'En el celular se abre el menú para mandarla a Instagram. En la computadora se descarga.'}</p>
        </div>
      </div>
    </>
  );
}
