// ─────────────────────────────────────────────────────────────────────────────
// PLACAS: retratos de la ciudad del propio sitio, para lo que se hace en Blender.
//   node placas.mjs <página del pabellón en local> <carpeta de trabajo> [--entra=<tu link personal /d/…>]
//   p. ej.  node placas.mjs "http://localhost:5199/eventos/arda?rol=sitio" ~/arda-horno --entra=http://localhost:5199/d/TUCODIGO
// Deja en <carpeta>/placas:
//   noche · neon · tarde   el fondo de las vistas previas (escenario.py)
//   ciudad                 lo que se ve desde el balcón de la galería, sin la Estrella (esa va viva)
// Con --app saca en su lugar el fondo de la página de la app (?rol=app en compu; app/Escenario.jsx):
//   app-tarde · app-noche · app-manana   la misma vista a tres horas, sin la Estrella
//   app-aro                              la Estrella sola, de frente y en negro
//   (--app=tarde,noche saca solo esas; en dos corridas a la vez tarda la mitad)
//   y luego: python3 desenfoque.py <carpeta>   las saca de foco y las deja en public/arda/app
// El servidor tiene que ser el de desarrollo (npm run dev): solo ahí existe window.__pab.
// Fuera de la Mac: CHROME=<ruta de Chrome> antes del comando.
// ─────────────────────────────────────────────────────────────────────────────
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const [url, carpeta, ...mas] = process.argv.slice(2); const entra = mas.find((x) => x.startsWith('--entra='))?.slice(8);
const APP = mas.find((x) => x.startsWith('--app')); const SOLO = APP?.split('=')[1]?.split(','); // --app=tarde,noche saca nada más esas
if (!url || !carpeta) { console.log('node placas.mjs <página> <carpeta de trabajo> [--app] [--entra=<link personal>]'); process.exit(1); }
const sale = path.join(path.resolve(carpeta), 'placas'); fs.mkdirSync(sale, { recursive: true });
const perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'arda-placas-')); const espera = (ms) => new Promise((r) => { setTimeout(r, ms); });
const chrome = spawn(process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${perfil}`, '--no-first-run', '--mute-audio', '--enable-gpu', '--ignore-gpu-blocklist', '--hide-scrollbars', ...(process.platform === 'darwin' ? ['--use-angle=metal'] : []), 'about:blank'], { stdio: 'ignore' });
// ── EL FONDO DE LA APP ──────────────────────────────────────────────────────
// Una sola cámara para las tres horas: desde el pretil de la terraza, con telefoto, viendo el eje
// de la rueda. La Estrella se retrata aparte porque la página la gira y la pinta (app/Escenario.jsx).
async function laApp({ pantalla, espera: pausa, js, imagen, guarda }) {
  const W = 2916; const H = 1080; const FOV = 13.5; const SUBE = 0.06; const va = (n) => !SOLO || SOLO.includes(n);
  await pantalla(W, H); await pausa(1200);
  await js(`(()=>{ const P=window.__pab, T=P.THREE; P.derecho(); const c=P.cam=new T.PerspectiveCamera(${FOV},${W}/${H},0.1,6000); c.position.set(0,2.2,-9); const d=P.mundo.posEstrella().clone().sub(c.position); c.rotation.order='YXZ';
    c.rotation.set(Math.atan2(d.y,Math.hypot(d.x,d.z))-T.MathUtils.degToRad(${FOV * SUBE}),Math.atan2(-d.x,-d.z),0); c.updateMatrixWorld(); P.mundo.estrella.grupo.visible=false;
    P.hora=(cielo,apagon)=>{ P.derecho(); for(let k=0;k<70;k+=1) P.o.a.call(P.mundo,20+k*0.2,0.3,{cielo,apagon});
      P.mundo.grupo.children.forEach((o)=>{ if(o.geometry?.parameters?.radiusBottom<100) o.material.color.multiplyScalar(0.34); }); }; // la torre a media luz: no le roba vista al teléfono
    // sin tono ni resplandor, al doble y reducido: orillas limpias
    P.crudo=()=>{ const R=P.cine.renderer, a=R.toneMapping, p=R.getPixelRatio(); R.setRenderTarget(null); R.toneMapping=T.NoToneMapping; R.setPixelRatio(1); R.setSize(${W * 2},${H * 2},false); R.render(P.escena,c); const k=document.createElement('canvas'); k.width=${W}; k.height=${H}; const x=k.getContext('2d',{willReadFrequently:true}); x.imageSmoothingQuality='high'; x.drawImage(R.domElement,0,0,${W},${H}); R.toneMapping=a; R.setPixelRatio(p); R.setSize(${W},${H},false); return x.getImageData(0,0,${W},${H}).data; };
    P.hoja=(f)=>{ const k=document.createElement('canvas'); k.width=${W}; k.height=${H}; const x=k.getContext('2d'); const F=x.createImageData(${W},${H}); f(F.data); x.putImageData(F,0,0); return k.toDataURL('image/png'); };
  })()`);
  for (const n of ['tarde', 'noche']) if (va(n)) guarda(`app-${n}`, await imagen(`(()=>{ const P=window.__pab; P.hora('${n}',0); P.o.r.call(P.cine,P.escena,P.cam,20); return P.cine.renderer.domElement.toDataURL('image/png'); })()`));
  // la Estrella de frente, sola y en negro (nada más lo que gira): fuera de foco es el aro de luz
  if (va('aro')) guarda('app-aro', await imagen(`(async()=>{ const T=window.__pab.THREE; const { crearEstrellaPuebla }=await import('/src/demo/arda/versiones/estrellaPuebla.js');
    const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}); R.setPixelRatio(1); R.setSize(1600,1600,false); R.setClearColor(0,1); const L=34.5*1.3, c=new T.OrthographicCamera(-L,L,L,-L,1,900); c.position.z=300;
    const s=new T.Scene(), w=crearEstrellaPuebla({suelo:false}); s.add(w.grupo); w.grupo.children.forEach((o)=>{ o.visible=o===w.rueda; }); for(let k=0;k<30;k+=1) w.actualizar(10+k*0.2,'hielo'); w.rueda.rotation.z=0; R.render(s,c); const d=R.domElement.toDataURL('image/png'); R.dispose(); return d; })()`));
  // la mañana siguiente: el mismo cielo de foto con otra luz, la ciudad apagada y la bruma que se come lo de lejos
  if (va('manana')) guarda('app-manana', await imagen(`(()=>{ const P=window.__pab, T=P.THREE, G=P.mundo.grupo; P.hora('tarde',1); const cielo=G.children[0], puntos=G.children[1], m0=cielo.material; puntos.visible=false;
    const V='varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }';
    const liso=(x)=>new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:V,fragmentShader:'void main(){ gl_FragColor=vec4(vec3('+x+'),1.0); }'});
    const amanece=new T.ShaderMaterial({uniforms:m0.uniforms,side:T.BackSide,depthWrite:false,vertexShader:V,fragmentShader:\`varying vec3 vP; uniform sampler2D tTarde;
      void main(){ vec3 d=normalize(vP); vec2 q=vec2((degrees(atan(d.x,-d.z))+19.0)/160.0+0.5,(degrees(asin(clamp(d.y,-1.0,1.0)))+4.0)/60.0); vec3 s=texture2D(tTarde,q).rgb; float L=dot(s,vec3(0.34,0.46,0.2)), h=degrees(asin(clamp(d.y,-1.0,1.0)));
        vec3 c=mix(vec3(0.985,0.90,0.79),vec3(0.925,0.905,0.88),smoothstep(-0.5,4.5,h)); c=mix(c,vec3(0.74,0.81,0.865),smoothstep(3.0,12.0,h));
        c=mix(c,vec3(0.80,0.79,0.83),(1.0-smoothstep(0.16,0.42,L))*0.5); c=mix(c,vec3(1.0,0.965,0.915),smoothstep(0.36,0.78,L)*0.75); gl_FragColor=vec4(c,1.0); }\`});
    cielo.material=liso('0.0'); const A=P.crudo(); cielo.material=liso('1.0'); const B=P.crudo();
    cielo.material=amanece; const otros=G.children.filter((o)=>o!==cielo&&o.visible); otros.forEach((o)=>{o.visible=false;}); const S=P.crudo(); otros.forEach((o)=>{o.visible=true;}); cielo.material=m0; puntos.visible=true;
    const t1=(v)=>Math.max(0,Math.min(1,v)), su=(a,b,v)=>{ const t=t1((v-a)/(b-a)); return t*t*(3-2*t); }; const bruma=[0.80,0.775,0.775];
    return P.hoja((f)=>{ for(let j=0;j<${H};j+=1){ const k=(1-su(0.80,0.99,j/${H}))*0.80+0.10; for(let i=0;i<${W};i+=1){ const n=(j*${W}+i)*4, al=t1((B[n+1]-A[n+1])/255), L=Math.min((A[n]*0.3+A[n+1]*0.5+A[n+2]*0.2)/255,0.34), z=Math.pow(L,0.62)*1.05, cerca=[0.36+z*0.62,0.345+z*0.56,0.38+z*0.50];
      for(let q=0;q<3;q+=1) f[n+q]=S[n+q]*al+255*(cerca[q]*(1-k)+bruma[q]*k)*(1-al); f[n+3]=255; } } }); })()`));
}

let bien = false; const tope = setTimeout(() => { console.log('Se tardó demasiado. ¿Está prendido el servidor local y abre esa página sin pedir código?'); chrome.kill(); process.exit(1); }, 90000);
try {
  let puerto = 0; for (let i = 0; i < 60 && !puerto; i += 1) { await espera(200); try { puerto = +fs.readFileSync(path.join(perfil, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch { /* todavía no abre */ } }
  const hoja = (await (await fetch(`http://127.0.0.1:${puerto}/json`)).json()).find((x) => x.type === 'page'); const ws = new WebSocket(hoja.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
  let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d.result); pend.delete(d.id); } };
  const cmd = (method, params = {}) => new Promise((r) => { id += 1; pend.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
  const js = async (expression) => { const r = await cmd('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r?.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description?.slice(0, 400)); return r?.result?.value; };
  // las imágenes se traen en pedazos: el WebSocket de Node tira cualquier mensaje de más de 4 MB (y la espera se quedaba colgada)
  const imagen = async (expression) => { const n = await js(`(async()=>{ window.__u = await ${expression}; return window.__u.length; })()`); let u = ''; for (let i = 0; i < n; i += 2e6) u += await js(`window.__u.slice(${i}, ${i + 2e6})`); return u; };
  const pantalla = (width, height) => cmd('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  await cmd('Page.enable'); await pantalla(1920, 1200); if (entra) { await cmd('Page.navigate', { url: entra }); await espera(4000); }
  await cmd('Page.navigate', { url }); let hay = false; for (let i = 0; i < 200 && !hay; i += 1) { await espera(200); hay = await js('!!window.__pab?.mundo'); }
  if (!hay) throw new Error('La página abrió, pero no el pabellón: revisa que sea el servidor de desarrollo y que no pida código (--entra=).');
  await espera(1500);
  // se detiene el sitio y se deja solo la ciudad. Ojo: el motor la sigue girando con su cámara, por eso `derecho` va antes de cada retrato
  await js(`(()=>{ const P=window.__pab; P.o={ r:P.cine.render, a:P.mundo.actualizar }; P.cine.render=()=>{}; P.mundo.actualizar=()=>{}; P.escena.children.forEach((o)=>{ if(o!==P.giroMundo) o.visible=false; });
    P.derecho=()=>{ P.giroMundo.rotation.y=0; P.giroMundo.updateMatrixWorld(true); };
    P.saca=(cielo,apagon,c)=>{ for(let k=0;k<260;k+=1) P.o.a.call(P.mundo,20+k*0.05,0.05,{cielo,apagon}); P.o.r.call(P.cine,P.escena,c,20); return P.cine.renderer.domElement.toDataURL('image/png'); }; })()`);
  const t0 = Date.now(); const guarda = (n, u) => { fs.writeFileSync(path.join(sale, `${n}.png`), Buffer.from(u.split(',')[1], 'base64')); console.log('placa', n, `${Math.round((Date.now() - t0) / 1000)} s`); };
  if (APP) await laApp({ pantalla, espera, js, imagen, guarda });
  else {
    await pantalla(1536, 1400); await espera(900);
    guarda('ciudad', await imagen(`(()=>{ const P=window.__pab, T=P.THREE; P.derecho(); const c=new T.PerspectiveCamera(19.5,1536/1400,0.1,4000); c.position.set(0,2.2,-9); const d=P.mundo.posEstrella().clone().sub(c.position); c.rotation.order='YXZ'; c.rotation.set(Math.atan2(d.y,Math.hypot(d.x,d.z))-T.MathUtils.degToRad(19.5*0.05),Math.atan2(-d.x,-d.z),0); c.updateMatrixWorld(); const e=P.mundo.estrella.grupo; e.visible=false; const u=P.saca('noche',0,c); e.visible=true; return u; })()`));
    await pantalla(1920, 1200); await espera(900);
    for (const cielo of ['noche', 'neon', 'tarde']) guarda(cielo, await imagen(`(()=>{ const P=window.__pab, T=P.THREE; P.derecho(); const c=new T.PerspectiveCamera(62,1920/1200,0.1,4000); c.position.set(0,1.55,8); c.rotation.set(T.MathUtils.degToRad(6),0,0); c.updateMatrixWorld(); return P.saca('${cielo}',${cielo === 'neon' ? 1 : 0},c); })()`));
  }
  bien = true;
} catch (err) { console.log(String(err.message || err)); } finally { clearTimeout(tope); chrome.kill(); await espera(400); fs.rmSync(perfil, { recursive: true, force: true, maxRetries: 8, retryDelay: 150 }); }
process.exit(bien ? 0 : 1);
