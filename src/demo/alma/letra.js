import { useEffect } from 'react';

// Mona Sans (OFL), de Google Fonts: la única letra de Studio Alma, en el sitio y en los cinco perfiles.
export function useLetra() {
  useEffect(() => {
    if (document.getElementById('mk-letra')) return;
    const l = document.createElement('link'); l.id = 'mk-letra'; l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Mona+Sans:wdth,wght@75..125,200..900&display=swap';
    document.head.appendChild(l);
  }, []);
}
