// ─────────────────────────────────────────────────────────────────────────────
// PLACAS: retratos de la ciudad del propio sitio, para lo que se hace en Blender.
//   node placas.mjs <página del pabellón en local> <carpeta de trabajo> [--entra=<tu link personal /d/…>]
//   p. ej.  node placas.mjs "http://localhost:5199/eventos/arda?rol=sitio" ~/arda-horno --entra=http://localhost:5199/d/TUCODIGO
// Deja en <carpeta>/placas:
//   noche · neon · tarde   el fondo de las vistas previas (escenario.py)
//   ciudad                 lo que se ve desde el balcón de la galería, sin la Estrella (esa va viva)
// El servidor tiene que ser el de desarrollo (npm run dev): solo ahí existe window.__pab.
// Fuera de la Mac: CHROME=<ruta de Chrome> antes del comando.
// ─────────────────────────────────────────────────────────────────────────────
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const [url, carpeta, ...mas] = process.argv.slice(2); const entra = mas.find((x) => x.startsWith('--entra='))?.slice(8);
if (!url || !carpeta) { console.log('node placas.mjs <página> <carpeta de trabajo> [--entra=<link personal>]'); process.exit(1); }
const sale = path.join(path.resolve(carpeta), 'placas'); fs.mkdirSync(sale, { recursive: true });
const perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'arda-placas-')); const espera = (ms) => new Promise((r) => { setTimeout(r, ms); });
const chrome = spawn(process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${perfil}`, '--no-first-run', '--mute-audio', '--enable-gpu', '--ignore-gpu-blocklist', '--hide-scrollbars', ...(process.platform === 'darwin' ? ['--use-angle=metal'] : []), 'about:blank'], { stdio: 'ignore' });
let bien = false; const tope = setTimeout(() => { console.log('Se tardó demasiado. ¿Está prendido el servidor local y abre esa página sin pedir código?'); chrome.kill(); process.exit(1); }, 90000);
try {
  let puerto = 0; for (let i = 0; i < 60 && !puerto; i += 1) { await espera(200); try { puerto = +fs.readFileSync(path.join(perfil, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch { /* todavía no abre */ } }
  const hoja = (await (await fetch(`http://127.0.0.1:${puerto}/json`)).json()).find((x) => x.type === 'page'); const ws = new WebSocket(hoja.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
  let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d.result); pend.delete(d.id); } };
  const cmd = (method, params = {}) => new Promise((r) => { id += 1; pend.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
  const js = async (expression) => { const r = await cmd('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r?.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description?.slice(0, 400)); return r?.result?.value; };
  const pantalla = (width, height) => cmd('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  await cmd('Page.enable'); await pantalla(1920, 1200); if (entra) { await cmd('Page.navigate', { url: entra }); await espera(4000); }
  await cmd('Page.navigate', { url }); let hay = false; for (let i = 0; i < 200 && !hay; i += 1) { await espera(200); hay = await js('!!window.__pab?.mundo'); }
  if (!hay) throw new Error('La página abrió, pero no el pabellón: revisa que sea el servidor de desarrollo y que no pida código (--entra=).');
  await espera(1500);
  // se detiene el sitio y se deja solo la ciudad. Ojo: el motor la sigue girando con su cámara, por eso `derecho` va antes de cada retrato
  await js(`(()=>{ const P=window.__pab; P.o={ r:P.cine.render, a:P.mundo.actualizar }; P.cine.render=()=>{}; P.mundo.actualizar=()=>{}; P.escena.children.forEach((o)=>{ if(o!==P.giroMundo) o.visible=false; });
    P.derecho=()=>{ P.giroMundo.rotation.y=0; P.giroMundo.updateMatrixWorld(true); };
    P.saca=(cielo,apagon,c)=>{ for(let k=0;k<260;k+=1) P.o.a.call(P.mundo,20+k*0.05,0.05,{cielo,apagon}); P.o.r.call(P.cine,P.escena,c,20); return P.cine.renderer.domElement.toDataURL('image/png'); }; })()`);
  const guarda = (n, u) => { fs.writeFileSync(path.join(sale, `${n}.png`), Buffer.from(u.split(',')[1], 'base64')); console.log('placa', n); };
  await pantalla(1536, 1400); await espera(900);
  guarda('ciudad', await js(`(()=>{ const P=window.__pab, T=P.THREE; P.derecho(); const c=new T.PerspectiveCamera(19.5,1536/1400,0.1,4000); c.position.set(0,2.2,-9); const d=P.mundo.posEstrella().clone().sub(c.position); c.rotation.order='YXZ'; c.rotation.set(Math.atan2(d.y,Math.hypot(d.x,d.z))-T.MathUtils.degToRad(19.5*0.05),Math.atan2(-d.x,-d.z),0); c.updateMatrixWorld(); const e=P.mundo.estrella.grupo; e.visible=false; const u=P.saca('noche',0,c); e.visible=true; return u; })()`));
  await pantalla(1920, 1200); await espera(900);
  for (const cielo of ['noche', 'neon', 'tarde']) guarda(cielo, await js(`(()=>{ const P=window.__pab, T=P.THREE; P.derecho(); const c=new T.PerspectiveCamera(62,1920/1200,0.1,4000); c.position.set(0,1.55,8); c.rotation.set(T.MathUtils.degToRad(6),0,0); c.updateMatrixWorld(); return P.saca('${cielo}',${cielo === 'neon' ? 1 : 0},c); })()`));
  bien = true;
} catch (err) { console.log(String(err.message || err)); } finally { clearTimeout(tope); chrome.kill(); await espera(400); fs.rmSync(perfil, { recursive: true, force: true }); }
process.exit(bien ? 0 : 1);
