// LAS LETRAS de la portada «Letra»: dibujadas a la medida, no son una tipografía.
//
// Cada letra es un trazo del mismo grueso `t` dentro de una caja de `w` por `h`. Así se pueden estirar hasta llenar la pantalla sin que se deformen: lo que
// crece es el largo de los rectos y nunca el grueso ni las curvas. En Santuario van angostas y gruesas; en Elite, anchas y delgadas.
export function letra(c, w, h, t) {
  const a = t / 2; const x0 = a; const x1 = w - a; const y0 = a; const y1 = h - a; const r = Math.min((w - t) / 2, h * 0.3); const L = x0 + r; const D = x1 - r; const m = h * 0.52;
  switch (c) {
    case 'S': { const k = h * 0.1; const p = y0 + r + h * 0.06; const q = y1 - r - h * 0.06; const s = (q - p) * 0.52;
      return { d: `M${x1} ${y0 + r + k}V${y0 + r}A${r} ${r} 0 0 0 ${D} ${y0}H${L}A${r} ${r} 0 0 0 ${x0} ${y0 + r}V${p}C${x0} ${p + s} ${x1} ${q - s} ${x1} ${q}V${y1 - r}A${r} ${r} 0 0 1 ${D} ${y1}H${L}A${r} ${r} 0 0 1 ${x0} ${y1 - r}V${y1 - r - k}` }; }
    case 'A': return { d: `M${x0} ${h}V${y0 + r}A${r} ${r} 0 0 1 ${L} ${y0}H${D}A${r} ${r} 0 0 1 ${x1} ${y0 + r}V${h}M${x0} ${h * 0.63}H${x1}` };
    case 'N': return { forma: true, d: `M0 ${h}V0H${t * 1.12}L${w - t} ${h * 0.6}V0H${w}V${h}H${w - t * 1.12}L${t} ${h * 0.4}V${h}Z` };
    case 'T': return { d: `M0 ${y0}H${w}M${w / 2} ${y0}V${h}` };
    case 'U': return { d: `M${x0} 0V${y1 - r}A${r} ${r} 0 0 0 ${L} ${y1}H${D}A${r} ${r} 0 0 0 ${x1} ${y1 - r}V0` };
    case 'R': return { d: `M${x0} ${h}V0M0 ${y0}H${D}A${r} ${r} 0 0 1 ${x1} ${y0 + r}V${m - r}A${r} ${r} 0 0 1 ${D} ${m}H${x0}M${D - r * 0.2} ${m}A${r * 1.2} ${r * 1.2} 0 0 1 ${x1} ${m + r * 1.2}V${h}` };
    case 'O': return { d: `M${x0} ${y0 + r}A${r} ${r} 0 0 1 ${L} ${y0}H${D}A${r} ${r} 0 0 1 ${x1} ${y0 + r}V${y1 - r}A${r} ${r} 0 0 1 ${D} ${y1}H${L}A${r} ${r} 0 0 1 ${x0} ${y1 - r}Z` };
    case 'E': return { d: `M${x0} 0V${h}M0 ${y0}H${w}M0 ${h / 2}H${w * 0.88}M0 ${y1}H${w}` };
    case 'L': return { d: `M${x0} 0V${h}M0 ${y1}H${w}` };
    default: return { d: '' };
  }
}

/** Acomoda una línea de letras de `x` a `x + ancho`. La I no se dibuja: deja `hueco` para la persona y se regresa su centro. */
export function linea(palabra, x, ancho, hueco, h, grueso, aire) {
  const n = [...palabra].filter((c) => c !== 'I').length; const huecos = palabra.length - 1; const libre = ancho - (palabra.includes('I') ? hueco : 0);
  const w = libre / (n + aire * huecos); const g = w * aire; let cx = x; let centro = 0; const salida = [];
  for (const c of palabra) { if (c === 'I') { centro = cx + hueco / 2; cx += hueco + g; } else { salida.push({ c, x: cx, w, h, t: w * grueso, ...letra(c, w, h, w * grueso) }); cx += w + g; } }
  return { letras: salida, centro };
}
