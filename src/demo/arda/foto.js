// Achica una foto del teléfono antes de guardarla (en la demo vive en
// localStorage; en el sistema real se sube a un bucket con la misma medida).
export function achicarFoto(archivo, lado = 1100, calidad = 0.74) {
  return new Promise((ok, mal) => {
    const url = URL.createObjectURL(archivo);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, lado / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      ok(c.toDataURL('image/jpeg', calidad));
    };
    img.onerror = () => { URL.revokeObjectURL(url); mal(new Error('No se pudo leer la foto')); };
    img.src = url;
  });
}

// descarga como en las galerías de eventos: en iPhone abre compartir → Guardar imagen
export async function guardarFoto(src, nombre = 'casa-arda.jpg') {
  try {
    const blob = await (await fetch(src)).blob();
    const archivo = new File([blob], nombre, { type: blob.type || 'image/jpeg' });
    if (navigator.canShare?.({ files: [archivo] })) { await navigator.share({ files: [archivo] }); return; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = nombre; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  } catch { /* cancelado */ }
}

// .ics para agregar la noche al calendario (como Be Fit)
export function calendarioIcs({ titulo, inicio, fin, lugar, nota }) {
  const f = (t) => new Date(t).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Casa Arda//ES', 'BEGIN:VEVENT', `UID:${inicio}@casaarda`, `DTSTAMP:${f(Date.now())}`, `DTSTART:${f(inicio)}`, `DTEND:${f(fin)}`, `SUMMARY:${titulo}`, `LOCATION:${lugar}`, `DESCRIPTION:${nota}`, 'BEGIN:VALARM', 'TRIGGER:-PT3H', 'ACTION:DISPLAY', 'DESCRIPTION:Hoy es tu noche en Casa Arda', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'casa-arda.ics'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
