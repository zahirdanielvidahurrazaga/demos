import { useRef, useState } from 'react';
import { Camera, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import { uploadAvatar } from '../../lib/avatar';
import { Avatar, Aviso, Hoja } from './piezas';

// Foto de perfil: la misma lógica que Mi Cuenta de Be Fit (comprimir a 300 px,
// subir al bucket `avatars` y guardar users.avatar_url). En el celular el
// selector de archivos ofrece cámara o galería.

function comprimir(dataUrl) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const lado = 300;
      const r = Math.min(lado / img.width, lado / img.height, 1);
      const lienzo = document.createElement('canvas');
      lienzo.width = img.width * r;
      lienzo.height = img.height * r;
      lienzo.getContext('2d').drawImage(img, 0, 0, lienzo.width, lienzo.height);
      resolve(lienzo.toDataURL('image/jpeg', 0.8));
    };
    img.onerror = () => resolve(null); // no se pudo leer (p. ej. HEIC en Safari viejo): no se sube
    img.src = dataUrl;
  });
}

export default function FotoPerfil({ tam = 64 }) {
  const { user, avatarUrl, setAvatarUrl, profileName } = useAuth();
  const entrada = useRef(null);
  const [pendiente, setPendiente] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [falloFormato, setFalloFormato] = useState(false);

  const elegir = (e) => {
    const archivo = e.target.files?.[0];
    e.target.value = '';
    if (!archivo) return;
    const lector = new FileReader();
    lector.onload = async () => {
      const lista = await comprimir(lector.result);
      if (!lista) { setError(''); setFalloFormato(true); return; }
      setFalloFormato(false);
      setError('');
      setPendiente(lista);
    };
    lector.readAsDataURL(archivo);
  };

  const guardar = async () => {
    setGuardando(true);
    setError('');
    const { url, error: e } = await uploadAvatar(user.id, pendiente);
    if (e || !url) { setGuardando(false); setError('No se pudo subir la foto. Revisa tu conexión e inténtalo de nuevo.'); return; }
    const { error: e2 } = await supabase.from('users').update({ avatar_url: url }).eq('id', user.id);
    setGuardando(false);
    if (e2) { setError('La foto se subió pero no se pudo guardar. Inténtalo de nuevo.'); return; }
    setAvatarUrl(`${url}${url.includes('?') ? '&' : '?'}v=${Date.now()}`);
    try { localStorage.setItem(`avatar_${user.id}`, url); } catch { /* sin almacenamiento */ }
    setPendiente(null);
  };

  return (
    <>
      <button type="button" className="ak-foto" onClick={() => entrada.current?.click()} aria-label="Cambiar foto de perfil"><Avatar src={avatarUrl} nombre={profileName} tam={tam} /><i><Camera size={17} /></i></button>
      <input ref={entrada} type="file" accept="image/*" onChange={elegir} style={{ display: 'none' }} />
      <Hoja abierta={falloFormato} alCerrar={() => setFalloFormato(false)} titulo="Foto no compatible">
        <h2 className="ak-hoja-t">No pudimos leer esa foto</h2><p className="ak-hoja-p" style={{ marginBottom: 24 }}>Prueba con otra o tómala con la cámara (JPG o PNG).</p>
        <button type="button" className="ak-boton ancho" onClick={() => { setFalloFormato(false); entrada.current?.click(); }}>Escoger otra foto</button>
      </Hoja>
      <Hoja abierta={Boolean(pendiente)} alCerrar={() => !guardando && setPendiente(null)} titulo="Tu foto">
        <h2 className="ak-hoja-t">¿Usamos esta foto?</h2>
        {pendiente && <img src={pendiente} alt="Tu foto nueva" style={{ width: 190, height: 190, borderRadius: '50%', objectFit: 'cover', margin: '26px auto', display: 'block' }} />}
        <div className="ak-accion"><button type="button" className="ak-boton ancho" onClick={guardar} disabled={guardando}>{guardando && <Loader2 className="ak-gira" size={17} />}{guardando ? 'Guardando…' : 'Usar esta foto'}</button><button type="button" className="ak-boton fino ancho" onClick={() => entrada.current?.click()} disabled={guardando}>Escoger otra</button></div>
        {error && <Aviso tono="error">{error}</Aviso>}
      </Hoja>
    </>
  );
}
