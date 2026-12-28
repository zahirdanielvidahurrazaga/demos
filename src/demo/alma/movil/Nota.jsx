import { Check, X } from 'lucide-react';
import { useAvisoCorto } from './avisa';

export const Senal = ({ mal }) => <i className="ak-senal" data-mal={mal}>{mal ? <X size={17} strokeWidth={3.2} /> : <Check size={17} strokeWidth={3.4} />}</i>;
export default function Nota() {
  const a = useAvisoCorto('alma-nota');
  return <div className="ak-nota-corta" role="status" data-ve={Boolean(a)}>{a && <><Senal mal={a.mal} /><span><b>{a.titulo}</b>{a.texto && <small>{a.texto}</small>}</span></>}</div>;
}
