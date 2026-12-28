import { useState } from 'react';
import { Printer } from 'lucide-react';
import { marcarCred, plural } from '../datos';
import { decir } from '../util';
import { Interruptor, Ventana } from '../comun';
import Imprenta from '../imprenta';
import Pliegos, { Pliego } from './Pliegos';
import { Credencial } from './Credencial';
import { enHojas, paginas } from './papel';

const PAPELES = [
  { id: 'carta', nombre: 'Hoja carta', nota: '9 por hoja, para cortar y enmicar' },
  { id: 'pvc', nombre: 'Impresora de tarjetas', nota: 'PVC de 54 × 85.6 mm, una por una' },
];

// Antes de gastar papel: qué sale, en cuántas hojas y cómo se ve. Al terminar pregunta si salieron bien.
export default function Imprimir({ e, lista, alCerrar }) {
  const [papel, setPapel] = useState('carta'); const [ambos, setAmbos] = useState(true); const [perfora, setPerfora] = useState(false);
  const [paso, setPaso] = useState('arma'); const [hoja, setHoja] = useState(0); const [atras, setAtras] = useState(false);
  const hojas = enHojas(lista); const n = paginas(lista.length, papel, ambos); const i = Math.min(hoja, hojas.length - 1);
  const listas = lista.filter((x) => x.estado !== 'entregada').map((x) => x.id);

  if (paso === 'salio') {
    return (
      <Ventana titulo="¿Salieron bien?" sub={`${plural(lista.length, 'credencial', 'credenciales')}. Si se atoró el papel, no se marca nada.`} alCerrar={alCerrar} ancho={460}>
        <div className="am-pila">
          <button type="button" data-foco className="am-boton ancho" onClick={() => { marcarCred(listas, 'impresa'); decir(`${plural(listas.length, 'credencial marcada', 'credenciales marcadas')} como impresas.`); alCerrar(true); }}>Sí, marcarlas como impresas</button>
          <button type="button" className="am-boton claro ancho" onClick={() => setPaso('arma')}>No, volver a intentar</button>
        </div>
      </Ventana>
    );
  }
  return (
    <Ventana titulo={`Imprimir ${plural(lista.length, 'credencial', 'credenciales')}`} sub="Así van a salir de la impresora." alCerrar={() => alCerrar(false)} ancho={900} className="am-imprimir">
      <div className="am-imp">
        <div className="am-imp-vista">
          {papel === 'carta' ? (
            <div className="am-imp-hoja"><div><Pliego key={`${i}${atras}`} e={e} lista={hojas[i]} lado={atras && ambos ? 'reverso' : 'frente'} perfora={perfora} pie="" /></div></div>
          ) : <div className={`am-imp-pvc ${perfora ? 'perfora' : ''}`}><Credencial e={e} tipo={lista[0].tipo} de={lista[0].de} />{ambos && <Credencial e={e} tipo={lista[0].tipo} de={lista[0].de} lado="reverso" />}</div>}
          {papel === 'carta' && (
            <div className="am-imp-pasa">
              {hojas.length > 1 && <span className="am-imp-hojas">{hojas.map((h, k) => <button key={h[0].clave} type="button" aria-label={`Hoja ${k + 1}`} aria-pressed={k === i} onClick={() => setHoja(k)}>{k + 1}</button>)}</span>}
              {ambos && <button type="button" className="am-enlace" onClick={() => setAtras((x) => !x)}>{atras ? 'Ver los frentes' : 'Ver los reversos'}</button>}
            </div>
          )}
        </div>
        <div className="am-imp-lado">
          <div className="am-imp-papel" role="radiogroup" aria-label="Papel">{PAPELES.map((p) => <button key={p.id} type="button" role="radio" aria-checked={papel === p.id} onClick={() => setPapel(p.id)}><b>{p.nombre}</b><span>{p.nota}</span></button>)}</div>
          <Interruptor prendido={ambos} alCambiar={(x) => { setAmbos(x); setAtras(false); }} nota={papel === 'carta' ? 'Los reversos ya van en espejo: voltea la hoja por el lado largo.' : 'Dos caras por tarjeta.'}>Por los dos lados</Interruptor>
          <Interruptor prendido={perfora} alCambiar={setPerfora} nota="Contorno de 14 × 3 mm para la perforadora del gafete.">Marcar dónde se perfora</Interruptor>
          <p className="am-imp-cuenta"><b>{n}</b> {papel === 'carta' ? (n === 1 ? 'página carta' : `páginas carta${ambos ? `, ${plural(n / 2, 'hoja', 'hojas')} por los dos lados` : ''}`) : n === 1 ? 'cara' : 'caras de tarjeta'}</p>
          <button type="button" data-foco className="am-boton ancho" onClick={() => setPaso('imprime')} disabled={paso === 'imprime'}><Printer size={19} /> {paso === 'imprime' ? 'Preparando…' : 'Imprimir'}</button>
          <p className="am-imp-nota">En la ventana de la impresora: tamaño real (100 %) y sin márgenes.</p>
        </div>
      </div>
      {paso === 'imprime' && <Imprenta pagina={papel === 'pvc' ? '54mm 85.6mm' : 'letter portrait'} alTerminar={() => setPaso('salio')}><Pliegos e={e} lista={lista} papel={papel} ambos={ambos} perfora={perfora} /></Imprenta>}
    </Ventana>
  );
}
