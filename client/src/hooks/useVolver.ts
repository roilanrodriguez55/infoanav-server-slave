import { useLocation, useNavigate } from 'react-router-dom';

// Sin historial (URL abierta directa) location.key vale 'default': vuelve a la lista.
export function useVolver(lista: string): () => void {
  const navigate = useNavigate();
  const location = useLocation();
  return () => {
    if (location.key === 'default') void navigate(lista);
    else void navigate(-1);
  };
}
