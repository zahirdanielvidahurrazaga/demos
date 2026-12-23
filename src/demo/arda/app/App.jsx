import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState } from 'react';
import { CalendarDays, Camera, Images, QrCode, User, Wine } from 'lucide-react';
import {
  ahora, alCambiar, cuentaDe, faseDe, fechaCorta, inicioDe, leer, momentoDe, nochePorId, pedidosDe, tel, useArda,
} from '../datos';
import { acomodo, mesaDe } from '../centro/cuentas';
import { Flama } from '../marca';
import Bloqueo from './Bloqueo';
import { Aviso, Hoja, Isla } from './Capas';
import Coleccion, { Fotos, UnaObra } from './Coleccion';
import { Ctx, loPedido } from './contexto';
import { Arranque, Bienvenida } from './Entrada';
import { GuiaEnCasa, Regalar, Terraza } from './Extras';
import Fechas from './Fechas';
import { etapaPorHora, guiaDe } from './guias';
import Hoy from './Hoy';
import { useLuz } from './luz';
import { Cuenta, Pedir } from './Mesa';
import MiPase from './MiPase';
import { Cambios, Cocina, MiNoche } from './MiNoche';
import { CARTERA, isla, toque, useTic } from './nativo';
import { Apartar, Espera, Noche } from './Noche';
import { BotonFoto } from './partes';
import Yo, { Canje } from './Yo';

// ─────────────────────────────────────────────────────────────────────────────
// LA APP DE CASA ARDA (rehecha el 23-dic-2026). Cuatro pestañas y tu pase, siempre
// a un toque. Cada función existe por algo que pasa en el negocio:
//   antes      escoger la obra, apartar, que cada quien pague lo suyo
//   al llegar  el pase en la pantalla bloqueada
//   durante    la guía de la obra, pedir a la mesa, pagar la cuenta
//   después    tu obra a la colección, las fotos, volver
// Las pantallas y hojas se apilan aquí; cómo se mueven está en pantalla.js.
// ─────────────────────────────────────────────────────────────────────────────

const PANTALLAS = { noche: Noche, minoche: MiNoche, obra: UnaObra, fotos: Fotos, guia: GuiaEnCasa, regalar: Regalar, privada: Terraza };
const HOJAS = {
  pase: { Que: MiPase, titulo: 'Tu pase', clase: 'noche' }, apartar: { Que: Apartar, titulo: 'Apartar', grande: true }, espera: { Que: Espera, titulo: 'Lista de espera' },
  pedir: { Que: Pedir, titulo: 'Pide a tu mesa', grande: true, clase: 'noche' }, cuenta: { Que: Cuenta, titulo: 'Tu cuenta', clase: 'noche' },
  cocina: { Que: Cocina, titulo: 'Para la cocina' }, cambios: { Que: Cambios, titulo: '¿No puedes ir?' }, canje: { Que: Canje, titulo: 'Canjear' },
};
const NOCHE = ['obra', 'fotos', 'guia'];
const TABS = [['hoy', 'Hoy', (p) => <Flama alto={p.size} />], ['fechas', 'Fechas', CalendarDays], ['coleccion', 'Colección', Images], ['yo', 'Yo', User]];
const LLAVE = 'demo_arda_avisos';
const leeAvisos = () => { try { return { lugar: true, preventa: true, mesa: true, fotos: false, ...JSON.parse(localStorage.getItem(LLAVE) || '{}') }; } catch { return { lugar: true, preventa: true, mesa: true, fotos: false }; } };
let serie = 0;

export default function App({ cel = false }) {
  const e = useArda(); const m = momentoDe(e); const c = cuentaDe(e);
  const [arranque, setArranque] = useState('va'); // va → sale → (nada)
  useEffect(() => { const a = setTimeout(() => setArranque('sale'), 1250); const b = setTimeout(() => setArranque(''), 1950); return () => { clearTimeout(a); clearTimeout(b); }; }, []);
  useEffect(() => () => isla(null), []);
  return (
    <div className={`ap ${cel ? 'cel' : ''}`}>
      {/* cada momento de la noche es otra hora: la pantalla se apaga y despierta limpia (`key`) */}
      {c ? <Dentro key={m} m={m} e={e} c={c} cel={cel} listo={!arranque} /> : <Bienvenida />}
      {arranque && <Arranque sale={arranque === 'sale'} />}
      {!cel && <Estado />}
      {!cel && <i className="ap-indicador" aria-hidden="true" />}
    </div>
  );
}

function Dentro({ m, e, c, cel, listo }) {
  useTic(20000); const f = faseDe(e);
  const [tab, setTab] = useState('hoy'); const [vista, setVista] = useState('obras'); const [chica, setChica] = useState(false);
  const [pila, setPila] = useState([]); const [hoja, setHoja] = useState(null); const [aviso, setAviso] = useState(null);
  const [etapas, setEtapas] = useState({}); const [avisos, ponAvisos] = useState(leeAvisos); const [bloqueada, setBloqueada] = useState(m === 'llegar' && !cel);
  const capas = useRef([]);
  useEffect(() => { isla(null); }, []);

  const registrar = useCallback((fn) => { capas.current.push(fn); return () => { capas.current = capas.current.filter((x) => x !== fn); }; }, []);
  const abrir = useCallback((que, op = {}, origen = null) => { serie += 1; const id = serie; setAviso(null); setPila((p) => [...p, { k: id, que, op, origen, modo: origen ? 'zoom' : 'lado' }]); }, [setAviso, setPila]);
  const abreHoja = useCallback((que, op = {}) => { serie += 1; setHoja({ k: serie, que, op }); }, [setHoja]);
  const ir = useCallback((t, sub) => { toque(); [...capas.current].forEach((x) => x()); setTab(t); setChica(false); if (sub) setVista(sub); }, [setChica, setTab, setVista]);
  const avisar = useCallback((a) => { serie += 1; toque(20); setAviso({ ...a, k: serie }); }, [setAviso]);
  const setAvisos = useCallback((x) => { ponAvisos(x); try { localStorage.setItem(LLAVE, JSON.stringify(x)); } catch { /* nada */ } }, []);
  const idNoche = f.n?.id; const etapa = etapas[idNoche] ?? (f.n ? etapaPorHora(ahora() - inicioDe(f.n)) : 0);
  const setEtapa = useCallback((x) => setEtapas((y) => ({ ...y, [idNoche]: x })), [idNoche, setEtapas]);

  // ── avisos: salen de lo que de verdad cambió en tu mesa (aunque lo haya movido otra pestaña) ──
  const revisar = useEffectEvent((a, b) => {
    if (!a || momentoDe(a) !== momentoDe(b) || a.sesion !== b.sesion || !b.sesion) return;
    for (const r of b.reservas) {
      if (r.cancelada || tel(r.telefono) !== b.sesion) continue;
      const era = a.reservas.find((x) => x.id === r.id); if (!era) continue;
      const mas = (r.grupo?.pagaron.length || 0) - (era.grupo?.pagaron.length || 0);
      if (mas > 0 && avisos.mesa) avisar({ titulo: `${r.grupo.pagaron.at(-1).nombre.split(' ')[0]} ya puso su parte`, texto: r.grupo.pagaron.length >= r.grupo.partes ? 'Tu mesa está completa.' : `Van ${r.grupo.pagaron.length} de ${r.grupo.partes}.`, toca: () => abrir('minoche', { id: r.id }) });
      if (r.llegada?.abierta && !era.llegada?.abierta) { const n = nochePorId(b, r.nocheId); toque(40); setBloqueada(false); isla({ k: 'listo', t: 'Ya estás adentro', s: mesaDe(n, acomodo(b, n), r) }, 3000); if (hoja?.que !== 'pase') abreHoja('pase'); }
      for (const p of b.pedidos || []) { if (p.reservaId === r.id && p.estado === 'va' && a.pedidos?.find((x) => x.id === p.id)?.estado === 'nuevo' && avisos.mesa) avisar({ titulo: 'Va para tu mesa', texto: loPedido(p.cosas), toca: () => ir('hoy') }); }
      const nueva = b.fotos.length > a.fotos.length && avisos.fotos && b.fotos.find((x) => x.nocheId === r.nocheId && x.tel !== b.sesion && !a.fotos.some((y) => y.id === x.id));
      if (nueva) avisar({ titulo: `${nueva.autor.split(' ')[0]} subió una foto`, texto: 'De tu noche en Casa Arda.', toca: () => ir('coleccion', 'fotos') });
    }
    const of = avisos.lugar && (b.espera || []).find((x) => tel(x.telefono) === b.sesion && x.estado === 'oferta' && a.espera.find((y) => y.id === x.id)?.estado === 'espera');
    if (of) avisar({ titulo: 'Se liberó un lugar', texto: `${nochePorId(b, of.nocheId).obra.nombre}, ${fechaCorta(nochePorId(b, of.nocheId).fecha)}. Te lo guardamos 2 horas.`, toca: () => ir('hoy') });
  });
  useEffect(() => { let antes = leer(); return alCambiar(() => { const b = leer(); const a = antes; antes = b; revisar(a, b); }); }, []);
  // la preventa llega sola una vez, como le llegaría a quien es Flama
  const preventa = useEffectEvent(() => { if (m === 'antes' && avisos.preventa && !hoja && !pila.length) avisar({ titulo: 'Preventa de enero', texto: 'Ya está abierta para ti. En Instagram sale el jueves.', toca: () => ir('fechas') }); });
  useEffect(() => { if (!listo) return undefined; const t = setTimeout(preventa, 9000); return () => clearTimeout(t); }, [listo]);
  // en el celular no hay pantalla bloqueada: el pase llega como aviso
  const llega = useEffectEvent(() => { if (cel && m === 'llegar' && f.fase === 'cerca') avisar({ titulo: 'Ya puedes subir', texto: 'Enseña tu pase al llegar arriba.', toca: () => abreHoja('pase') }); });
  useEffect(() => { if (!listo) return undefined; const t = setTimeout(llega, 1100); return () => clearTimeout(t); }, [listo]);

  // el botón de atrás del teléfono cierra lo de encima, no la demo
  useAtras(cel, pila.length + (hoja ? 1 : 0), () => capas.current.at(-1)?.());

  const ctx = useMemo(() => ({ e, c, f, cel, tab, cartera: cel ? CARTERA : 'Apple Pay', ir, abrir, hoja: abreHoja, avisar, registrar, etapa, setEtapa, avisos, setAvisos }), [e, c, f, cel, tab, ir, abrir, abreHoja, avisar, registrar, etapa, setEtapa, avisos, setAvisos]);
  const enVivo = f.fase === 'adentro'; const encima = pila.at(-1);
  // la obra que se está viendo le presta sus colores a la Estrella de atrás (en compu)
  const id = encima?.op.id; const abierta = id && (nochePorId(e, id) || nochePorId(e, e.reservas.find((x) => x.id === id)?.nocheId));
  useLuz(abierta?.obra || (!encima && tab === 'hoy' ? f.n?.obra : null));
  const clara = bloqueada || (hoja && HOJAS[hoja.que].grande) || (encima ? NOCHE.includes(encima.que) : enVivo && tab === 'hoy');
  const rodar = (abajo) => setChica(abajo);
  const cada = { alRodar: rodar }; const H = hoja && HOJAS[hoja.que];
  return (
    <Ctx value={ctx}>
      <div className="ap-capas" inert={bloqueada} data-barra={clara ? 'clara' : 'oscura'}>
        <div className="ap-base" data-tono={enVivo && tab === 'hoy' ? 'noche' : 'claro'}>
          <Hoy on={tab === 'hoy'} {...cada} key={`${enVivo}`} />
          <Fechas on={tab === 'fechas'} {...cada} />
          <Coleccion on={tab === 'coleccion'} {...cada} vista={vista} setVista={setVista} />
          <Yo on={tab === 'yo'} {...cada} />
          <Barra tab={tab} chica={chica} alCrecer={() => setChica(false)} ir={ir} pase={() => { toque(12); abreHoja('pase'); }} vivo={enVivo || (f.fase === 'cerca' && tab !== 'hoy') ? { ...f, etapa } : null} pedir={() => { toque(); abreHoja('pedir'); }} e={e} />
        </div>
        {pila.map((p) => { const Que = PANTALLAS[p.que]; return <Que key={p.k} {...p.op} modo={p.modo} origen={p.origen} alSalir={() => setPila((x) => x.filter((y) => y.k !== p.k))} />; })}
      </div>
      {hoja && <Hoja key={hoja.k} titulo={H.titulo} grande={H.grande} clase={H.clase} alSalir={() => setHoja((x) => (x?.k === hoja.k ? null : x))}><H.Que {...hoja.op} /></Hoja>}
      {aviso && <Aviso key={aviso.k} a={aviso} alQuitar={() => setAviso((x) => (x?.k === aviso.k ? null : x))} />}
      {bloqueada && f.r && <Bloqueo e={e} r={f.r} n={f.n} alAbrir={() => { setBloqueada(false); abreHoja('pase'); }} />}
      <Isla cel={cel} vivo={!bloqueada && listo && enVivo ? `Etapa ${etapa + 1} de 4` : ''} />
      <div className="ap-apagada" aria-hidden="true" />
    </Ctx>
  );
}

// ── LA BARRA: se recoge al bajar para dejar ver, y en medio queda tu noche en vivo ──
function Barra({ tab, chica, alCrecer, ir, pase, vivo, pedir, e }) {
  const i = TABS.findIndex(([k]) => k === tab); const van = vivo ? pedidosDe(e, vivo.r.id).filter((p) => p.estado === 'nuevo') : [];
  return (
    <div className={`ap-barra ${chica ? 'chica' : ''}`} style={{ '--i': i }}>
      {/* durante la noche, pedir siempre está a la mano */}
      {vivo?.fase === 'adentro' && tab === 'hoy' && (
        <div className="ap-envivo-chico ap-pide">
          <button type="button" onClick={pedir}><Wine size={21} strokeWidth={1.8} /><span><b>Pide a tu mesa</b>{van.length > 0 && <small>{loPedido(van[0].cosas.slice(0, 1))} {van[0].cosas[0].de === 'cocina' ? 'en la cocina' : van[0].cosas[0].de === 'taller' ? 'en camino' : 'en la barra'}</small>}</span></button>
          <BotonFoto noche={vivo.n.id} clase="foto" etiqueta="Subir una foto"><Camera size={21} strokeWidth={1.8} /></BotonFoto>
        </div>
      )}
      {vivo && tab !== 'hoy' && (
        <button type="button" className="ap-envivo-chico" onClick={() => ir('hoy')}>
          <Flama alto={18} /><span><b>{vivo.fase === 'adentro' ? guiaDe(vivo.n)[vivo.etapa].nombre : 'Ya puedes subir'}</b><small>{mesaDe(vivo.n, acomodo(e, vivo.n), vivo.r)}</small></span>
        </button>
      )}
      <nav className="ap-tabs" aria-label="Secciones">
        <i className="gota" />
        {TABS.map((t, j) => { const [k, nombre, Icono] = t; return <button key={k} type="button" style={{ '--k': j }} className={k === tab ? 'on' : ''} aria-current={k === tab ? 'page' : undefined} onClick={() => { if (chica) { toque(); alCrecer(); } else if (k === tab) { toque(); document.querySelector('.ap-vista[data-on] .ap-rollo')?.scrollTo({ top: 0, behavior: 'smooth' }); } else ir(k); }}><Icono size={22} strokeWidth={k === tab ? 2.1 : 1.7} /><span>{nombre}</span></button>; })}
      </nav>
      <button type="button" className="ap-qr" onClick={pase} aria-label="Tu pase"><QrCode size={25} strokeWidth={1.9} /></button>
    </div>
  );
}

// la barra de arriba del teléfono, con el reloj de la demo
function Estado() {
  useTic(5000); const d = new Date(ahora());
  return (
    <div className="ap-estado" aria-hidden="true">
      <b>{d.getHours() % 12 || 12}:{String(d.getMinutes()).padStart(2, '0')}</b>
      <span>
        <svg viewBox="0 0 19 12" width="19"><path d="M1 8.2h2.6v3H1zM5.6 6h2.6v5.200H5.6zM10.200 3.400h2.600v7.800h-2.600zM14.800 .8h2.600v10.400h-2.600z" /></svg>
        <svg viewBox="0 0 17 12" width="17"><path d="M8.500 2.400c2.300 0 4.400.9 6 2.400l1.100-1.100A10.300 10.300 0 0 0 8.500.8C5.700.8 3.200 1.900 1.400 3.700l1.100 1.100a8.700 8.700 0 0 1 6-2.400Zm0 3.700c1.300 0 2.500.5 3.400 1.300L13 6.300a6.600 6.600 0 0 0-9 0l1.100 1.100c.9-.8 2.100-1.300 3.400-1.300Zm0 3.200-1.900 1.500 1.900.9 1.900-.9z" /></svg>
        <svg viewBox="0 0 27 13" width="27"><rect x=".5" y=".5" width="22.500" height="12" rx="3.600" fill="none" stroke="currentColor" strokeOpacity=".4" /><rect x="2" y="2" width="17" height="9" rx="2.300" /><path d="M24.500 4.300c1 .4 1.500 1.200 1.500 2.200s-.5 1.800-1.500 2.200z" fillOpacity=".45" /></svg>
      </span>
    </div>
  );
}

function useAtras(activo, n, cerrar) {
  const puestas = useRef(0); const ignora = useRef(0); const cierra = useEffectEvent(cerrar);
  useEffect(() => {
    if (!activo) return undefined;
    const f = () => { if (ignora.current > 0) { ignora.current -= 1; return; } if (puestas.current > 0) { puestas.current -= 1; cierra(); } };
    window.addEventListener('popstate', f); return () => window.removeEventListener('popstate', f);
  }, [activo]);
  useEffect(() => {
    if (!activo) return;
    while (puestas.current < n) { puestas.current += 1; window.history.pushState({ ...window.history.state, ap: puestas.current }, ''); }
    if (puestas.current > n) { ignora.current += 1; const k = puestas.current - n; puestas.current = n; window.history.go(-k); }
  }, [activo, n]);
}
