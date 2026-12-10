import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { cerrarAviso, useAvisos, type TipoAviso } from '@/lib/avisos';
import { cn } from '@/lib/utils';

const ESTILO: Record<TipoAviso, { clase: string; Icono: typeof Info }> = {
  exito: { clase: 'border-green-500/40 text-green-700 dark:text-green-300', Icono: CheckCircle2 },
  error: { clase: 'border-red-500/40 text-red-700 dark:text-red-300', Icono: AlertCircle },
  info: { clase: 'border-blue-500/40 text-blue-700 dark:text-blue-300', Icono: Info },
};

export function Avisos() {
  const avisos = useAvisos();
  return (
    <div className="fixed top-4 right-4 z-[100000] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2">
      {avisos.map(({ id, tipo, mensaje }) => {
        const { clase, Icono } = ESTILO[tipo];
        return (
          <div
            key={id}
            role={tipo === 'error' ? 'alert' : 'status'}
            className={cn('flex items-start gap-3 rounded-lg border bg-white p-3 text-sm shadow-lg dark:bg-gray-800', clase)}
          >
            <Icono className="mt-0.5 h-4 w-4 shrink-0" />
            <p className="flex-1 break-words text-gray-800 dark:text-gray-100">{mensaje}</p>
            <button type="button" onClick={() => cerrarAviso(id)} aria-label="Cerrar" className="text-gray-500 hover:text-gray-800 dark:hover:text-gray-200">
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
