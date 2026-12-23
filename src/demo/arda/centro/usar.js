import { useEffect, useState } from 'react';
import { ahora } from '../datos';

// la hora de la casa (la real o la adelantada), que se refresca sola
export function useReloj(cada = 5000) {
  const [, setN] = useState(0);
  useEffect(() => { const id = setInterval(() => setN((x) => x + 1), cada); return () => clearInterval(id); }, [cada]);
  return ahora();
}
