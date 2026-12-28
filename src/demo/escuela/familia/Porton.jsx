import { adulto, grado } from '../datos';
import { Arco } from '../credencial/Credencial';
import { Amigo, Logo, Retrato, Silueta } from '../marca';
import './porton.css';

// ─────────────────────────────────────────────────────────────────────────────
// EL PORTÓN — la respuesta en un dibujo. Cerrado: todavía no llega. Abierto con el
// niño adentro: ya entró. Con alguien a un lado: vienen por él. Afuera y juntos:
// ya salió. Es el mismo arco de la fachada y de la credencial.
// `va`: espera · salon · llamado · viene · salio · falta
// ─────────────────────────────────────────────────────────────────────────────
export default function Porton({ e, a, va, con, className = '' }) {
  const g = grado(a.grado); const ad = con ? adulto(e, con) : null; const abierto = ['salon', 'llamado', 'viene'].includes(va);
  return (
    <div className={`cc-porton ${va} ${abierto ? 'abierto' : ''} ${className}`} aria-hidden="true">
      <div className="cc-porton-arco">
        <Arco color={g.id === 'p6' ? '#4A59A8' : g.papel} fondo="#fff" />
        <div className="cc-porton-hueco">
          <span className="cc-porton-nino">{a.foto ? <Retrato a={a} alt="" /> : <Amigo de={g.animal} />}</span>
          <i className="hoja izq" /><i className="hoja der" /><span className="cc-porton-letrero"><Logo size="1em" color="#1E8A40" /></span>
        </div>
      </div>
      {va === 'salio' && <span className="cc-porton-fuera"><Retrato a={a} alt="" /></span>}
      {ad && ['llamado', 'viene', 'salio'].includes(va) && <span className="cc-porton-con">{ad.foto ? <Retrato a={ad} alt="" /> : <Silueta color="#C9CEE4" />}</span>}
      {!(ad && va !== 'salon') && <Amigo de={g.animal} vivo className={`cc-porton-amigo ${g.animal}`} />}
      {va === 'falta' && <b className="cc-porton-zz">zzz</b>}
      <i className="cc-porton-piso" />
    </div>
  );
}
