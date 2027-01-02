import { useState } from 'react';
import { CreditCard, FileText, UserRound } from 'lucide-react';
import { pesos } from '../../sucursales';
import { Firma, Marco, Pago } from '../../inscripcion/Pasos';
import Papel from '../../papeles/Papel';
import { docCarta } from '../../papeles/docs';
import { cobra, useSeguimiento } from '../almacen';
import { dice, hoyK } from '../dia';
import { atraso, useMembresia } from '../membresia';
import { firmaCarta } from '../registro';
import { Fila } from './Perfil';

// SIN PAGO NO HAY ACCESO (Zahir, 1-ene): la app se limita a pagar, ver lo que se debe y el perfil. Al pagar se activa sola. La firma de la carta también se hace aquí si quedó pendiente.
// El pago es de prueba, con el flujo de Stripe: no se cobra nada.
export function Restringida({ yo, traba, abre, alPagar }) {
  const s = useSeguimiento(); const m = useMembresia(yo.id); const [recepcion, setRecepcion] = useState(false); const primero = traba.que === 'pago'; const monto = primero ? traba.monto : m.monto; const dias = atraso(s, yo.id); const uno = (s.perfiles[yo.id]?.nombre || yo.nombre).split(' ')[0];
  const paga = (f) => { if (f === 'En recepción') { setRecepcion(true); return; } cobra(yo.id, monto, 'Tarjeta', 'la app', f); alPagar(); };
  return (
    <div className="ca-pausa"><header className="sc-alto"><h1>{primero ? `Falta tu primer pago, ${uno}` : 'Tu acceso está en pausa'}</h1><p>{primero ? 'Tu inscripción ya está registrada. En cuanto pagues se activa tu app.' : m.estado === 'rechazada' ? 'Tu banco no aceptó el cobro de este mes. Paga aquí y tu acceso se activa al momento.' : 'Tu mensualidad venció. Paga aquí y tu acceso se activa al momento.'}</p></header>
      <section className="ca-debe"><span>Total por pagar</span><strong>{pesos(monto)}</strong><dl><div><dt>Concepto</dt><dd>{primero ? 'Inscripción y primer mes' : `Un mes de ${m.plan}`}</dd></div>{!primero && <div><dt>{m.proximo <= hoyK() ? 'Venció' : 'Fecha del cobro'}</dt><dd>{dice(m.proximo)}</dd></div>}{dias > 0 && <div><dt>Días de atraso</dt><dd>{dias}</dd></div>}</dl></section>
      {recepcion ? <p className="ca-recep" role="status"><b>Recepción ya tiene el aviso</b>Paga {pesos(monto)} al llegar, con efectivo, tarjeta o transferencia. Tu acceso se activa en ese momento.</p> : <div className={`ca-tramite ca-paga ${yo.suc === 'elite' ? 'e' : yo.suc === 'cancun' ? 'c' : 's'}`}><Pago total={monto} de={yo.suc} alPagar={paga} enRecepcion="Le avisamos a recepción y pagas al llegar. Tu acceso se activa en cuanto pagues." /></div>}
      <div className="cp-lista"><Fila Icono={CreditCard} nota="Lo que has pagado y tus comprobantes" alTocar={() => abre('membresia')}>Membresía y pagos</Fila><Fila Icono={UserRound} nota="Teléfono, correo y contacto de emergencia" alTocar={() => abre('datos')}>Tus datos</Fila><Fila Icono={FileText} nota="Tu carta responsiva y el reglamento" alTocar={() => abre('papeles')}>Documentos</Fila></div>
      <p className="cp-chico">Mientras haya un pago pendiente, la app solo te avisa de tu pago.</p></div>
  );
}
const CARTA = { firma: ['Falta firmar tu carta responsiva', 'Fírmala aquí. En cuanto el gimnasio la valide, tu pase abre la entrada.', 'Leer y firmar'], corregir: ['Tu carta responsiva necesita una corrección', '', 'Revisar y firmar'], revision: ['Tu carta responsiva está en revisión', 'El gimnasio la valida y te avisa aquí mismo. Después, tu pase abre la entrada.', null] };
/** El aviso de la carta, arriba en Hoy. */
export function AvisoCarta({ traba, alFirmar }) { const [t, d, b] = CARTA[traba.que]; return <section className="ca-carta"><b>{t}</b><p>{traba.que === 'corregir' ? traba.sol.nota || 'Revisa tus datos y vuelve a firmarla.' : d}</p>{b && <button type="button" className="sc-boton" onClick={alFirmar}>{b}</button>}</section>; }
/** Leer la carta y firmarla, adentro del teléfono. */
export function FirmarCarta({ sol, alCerrar }) {
  const [firma, setFirma] = useState(null); const [lei, setLei] = useState(false); const [falta, setFalta] = useState(''); const papel = docCarta({ ...sol, firma: null, k: hoyK() });
  return <div className="ca-firma" style={{ height: '100%' }}><Marco de={sol.de} paso={0} pasos={['Carta responsiva']} titulo="Tu carta responsiva" sub="Léela con calma y firma al final." alCerrar={alCerrar} falta={falta} seguir={{ t: 'Firmar y enviar', hacer: () => { if (!lei) setFalta('Marca que leíste la carta.'); else if (!firma) setFalta('Falta la firma.'); else { firmaCarta(sol.id, firma); alCerrar(); } } }}><div className="pa-hoja" tabIndex={0}><Papel doc={{ ...papel, renglones: papel.renglones.filter((r) => !r.firma) }} /></div><label className="pa-acepto"><input type="checkbox" checked={lei} onChange={(e) => { setLei(e.target.checked); setFalta(''); }} /><span>Leí la carta responsiva y estoy de acuerdo.</span></label><Firma valor={firma} nombre={sol.tutor || sol.nombre} alCambiar={setFirma} /></Marco></div>;
}
