import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronLeft } from 'lucide-react';
import { SUCURSALES, TERMOS, dinero, hacerseSocio, iniciarSesion, socioPorCodigo, sucursalDe, termoDe } from './datos';
import { TermoPlano, Wordmark } from './marca';
import { useLector } from './comun';
import { BotonPagar, Interruptor, TarjetaPrueba, vibra } from './AppPiezas';
import LarryP from './LarryP';
import Pin from './Pines';

// abre como el sitio: Larry dormido, abre un ojo, despierta con su vaso
export function Splash() {
  const [ojos, setOjos] = useState('dormido');
  useEffect(() => {
    const a = setTimeout(() => setOjos('medio'), 650);
    const b = setTimeout(() => { setOjos('abiertos'); vibra(12); }, 1250);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, []);
  const despierto = ojos === 'abiertos';
  return (
    <div className="bca-splash">
      <motion.div className="bca-splash-marca" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}><Wordmark alto={24} color="#151413" /></motion.div>
      <motion.span className="bca-splash-hora" key={despierto ? 'si' : 'no'} initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>{despierto ? '7:00' : '6:59'}</motion.span>
      <motion.div className={`bca-splash-larry ${despierto ? 'alarma' : ''}`} initial={{ y: 90 }} animate={{ y: 0 }} transition={{ type: 'spring', stiffness: 140, damping: 15 }}>
        <LarryP id="splash" ojos={ojos} vaso={despierto} />
      </motion.div>
    </div>
  );
}

// ── bienvenida · entrar · hacerse socio en 3 pasos (una pregunta por pantalla) ──
const ANTES = { entrar: 'inicio', termo: 'inicio', datos: 'termo', pagar: 'datos' };
const PASOS = ['termo', 'datos', 'pagar'];
export default function Bienvenida({ e }) {
  const [paso, setPaso] = useState('inicio'); const [lado, setLado] = useState(1);
  const [codigo, setCodigo] = useState(''); const [error, setError] = useState('');
  const [nombre, setNombre] = useState(''); const [termo, setTermo] = useState('jarra-negro');
  const [suc, setSuc] = useState('upaep'); const [auto, setAuto] = useState(true);
  const ir = (p) => { vibra(6); setLado(p === ANTES[paso] ? -1 : 1); setError(''); setPaso(p); };
  const entrar = (v) => {
    const s = socioPorCodigo(e, v) || e.socios.find((x) => x.correo && x.correo.toLowerCase() === String(v).trim().toLowerCase());
    if (!s) { setError('No encontramos ese pase. Revisa el código.'); vibra(30); return; }
    vibra(10); iniciarSesion(s.id);
  };
  useLector(entrar, paso === 'entrar');
  const n = PASOS.indexOf(paso);
  return (
    <div className="bca-bienvenida">
      {paso !== 'inicio' && (
        <div className="bca-bv-barra">
          <button type="button" className="bca-atras" onClick={() => ir(ANTES[paso])}><ChevronLeft size={24} /><span>Atrás</span></button>
          {n >= 0 && <span className="bca-bv-pasos" role="img" aria-label={`Paso ${n + 1} de 3`}>{PASOS.map((x, k) => <i key={x} className={k <= n ? 'si' : ''} />)}</span>}
        </div>
      )}
      <AnimatePresence mode="popLayout" initial={false} custom={lado}>
        <motion.div key={paso} custom={lado} className={`bca-bv ${paso}`} variants={{ entra: (d) => ({ x: `${d * 60}%`, opacity: 0 }), esta: { x: 0, opacity: 1 }, sale: (d) => ({ x: `${d * -30}%`, opacity: 0 }) }} initial="entra" animate="esta" exit="sale" transition={{ x: { type: 'spring', stiffness: 380, damping: 38 }, opacity: { duration: 0.18 } }}>
          {paso === 'inicio' && <>
            <div className="bca-bv-arte"><LarryP id="bv" pose="calco" /></div>
            <Wordmark alto={26} color="#151413" />
            <h1>Café gratis<br />todas las mañanas</h1>
            <p>Tu termo, tu americano de cada mañana y precio de socio en todo el menú.</p>
            <div className="bca-bv-pie">
              <button type="button" className="bca-boton" onClick={() => ir('termo')}>Hazte socio por {dinero(e.club.precio)}</button>
              <button type="button" className="bca-boton claro" onClick={() => ir('entrar')}>Ya soy socio</button>
            </div>
          </>}
          {paso === 'entrar' && <>
            <h2>Entra a tu club</h2>
            <p>Con el código de tu pase o tu correo.</p>
            <form onSubmit={(ev) => { ev.preventDefault(); entrar(codigo); }} className="bca-forma">
              <input value={codigo} onChange={(ev) => { setCodigo(ev.target.value); setError(''); }} placeholder="BC-0142 o tu correo" autoCapitalize="characters" aria-invalid={!!error} />
              {error && <span className="bca-error">{error}</span>}
              <button type="submit" className="bca-boton">Entrar</button>
            </form>
            <div className="bca-pruebas"><span>Cuentas de prueba</span>
              <button type="button" onClick={() => entrar('BC-0142')}><b>Andrea</b><em>Club activo</em></button>
              <button type="button" onClick={() => entrar('BC-0388')}><b>Diego</b><em>Club vencido</em></button>
            </div>
            <div className="bca-bv-saluda"><LarryP id="bv-entrar" pose="saluda" /></div>
          </>}
          {paso === 'termo' && <>
            <h2>Escoge tu termo</h2>
            <p>Ahí te servimos tu café cada mañana.</p>
            <div className="bca-bv-termo"><motion.div key={termo} initial={{ rotate: -12, y: 14, scale: 0.9 }} animate={{ rotate: 0, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 220, damping: 12 }}><TermoPlano color={termo} size={178} /></motion.div></div>
            <b className="bca-bv-cual">{termoDe(termo).nombre}</b>
            <div className="bca-colores">{TERMOS.map((t) => <button key={t.id} type="button" className={termo === t.id ? 'activo' : ''} onClick={() => { vibra(); setTermo(t.id); }} aria-label={t.nombre} aria-pressed={termo === t.id}><TermoPlano color={t.id} size={24} /></button>)}</div>
            <div className="bca-bv-pie"><button type="button" className="bca-boton" onClick={() => ir('datos')}>Este quiero</button></div>
          </>}
          {paso === 'datos' && <>
            <h2>¿A nombre de quién?</h2>
            <div className="bca-forma"><input value={nombre} onChange={(ev) => setNombre(ev.target.value.slice(0, 26))} placeholder="Nombre y apellido" autoComplete="name" /></div>
            <h3>Tu barra de siempre</h3>
            <div className="bca-bv-barras">{SUCURSALES.map((s) => <button key={s.id} type="button" className={suc === s.id ? 'si' : ''} aria-pressed={suc === s.id} onClick={() => { vibra(); setSuc(s.id); }}><Pin suc={s.id} size={44} /><b>{s.nombre}</b></button>)}</div>
            <Interruptor si={auto} alCambiar={setAuto} titulo="Que se renueve solo cada mes" detalle={auto ? 'Se cobra cada 30 días y lo apagas cuando quieras.' : 'Dura 30 días y te avisamos para renovar.'} />
            <div className="bca-bv-asoma"><LarryP id="bv-datos" pose="asoma" ojos={nombre.trim() ? 'abiertos' : 'medio'} /></div>
            <div className="bca-bv-pie"><button type="button" className="bca-boton" disabled={nombre.trim().length < 2} onClick={() => ir('pagar')}>Seguir</button></div>
          </>}
          {paso === 'pagar' && <>
            <h2>Así queda tu pase</h2>
            <div className="bca-bv-pase" style={{ background: termoDe(termo).cuerpo, color: termoDe(termo).claro ? '#151413' : '#F7F2E8' }}>
              <div><Wordmark alto={18} color={termoDe(termo).claro ? '#151413' : '#F7F2E8'} /></div>
              <i><TermoPlano color={termo} size={52} /></i>
              <span><em>Socio</em><b>{nombre}</b><em>{sucursalDe(suc).nombre}</em></span>
            </div>
            <ul className="bca-bv-incluye">{['Un americano cada mañana en tu termo', 'Precio de socio en todo el menú', auto ? 'Se renueva solo cada 30 días' : 'Dura 30 días, sin cobro automático'].map((x) => <li key={x}><Check size={16} strokeWidth={3} />{x}</li>)}</ul>
            <TarjetaPrueba />
            <div className="bca-bv-asoma"><LarryP id="bv-pagar" pose="sella" /></div>
            <div className="bca-bv-pie"><BotonPagar total={e.club.precio} texto="Pagar" alPagar={() => hacerseSocio({ nombre, termo, suc, auto })} /></div>
          </>}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
