import { useState } from 'react';
import { Loader2, RefreshCw } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { monitoreoService, type SensorCuartiles } from '@/services/api/monitoreoApi';

interface CuartilesPanelProps {
  cuartil: SensorCuartiles | undefined;
  isAdmin: boolean;
  onRecalculado: () => void;
}

const numero = (valor: number | null): string =>
  valor === null ? '—' : valor.toLocaleString('es', { maximumFractionDigits: 3 });

const fechaLegible = (valor: string): string =>
  new Date(valor).toLocaleString('es', { dateStyle: 'medium', timeStyle: 'short' });

export default function CuartilesPanel({ cuartil, isAdmin, onRecalculado }: CuartilesPanelProps) {
  const [recalculando, setRecalculando] = useState(false);
  const [aviso, setAviso] = useState<{ tipo: 'success' | 'error'; texto: string } | null>(null);

  const recalcular = async () => {
    setRecalculando(true);
    setAviso(null);
    const respuesta = await monitoreoService.recalcularCuartiles();
    setRecalculando(false);
    if (respuesta.success) {
      setAviso({ tipo: 'success', texto: `Se calcularon ${respuesta.data.calculados} sensores.` });
      onRecalculado();
    } else {
      setAviso({ tipo: 'error', texto: respuesta.message });
    }
  };

  const sinCalculo = !cuartil?.aplicado;

  return (
    <div className="space-y-4 text-sm">
      <p className="text-gray-600 dark:text-gray-300">
        Límite inferior = Q1 − 1,5 × IQR y superior = Q3 + 1,5 × IQR. Se usan las mediciones de los últimos 10 días
        cercanas a las 00:00, 08:00 y 16:00 (hora de Cuba). El cálculo se repite cada día y necesita al menos 10 muestras.
      </p>

      {aviso && (
        <Alert className={aviso.tipo === 'success'
          ? 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20'
          : 'border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20'}>
          <AlertDescription className={aviso.tipo === 'success'
            ? 'text-green-700 dark:text-green-300'
            : 'text-red-700 dark:text-red-300'}>
            {aviso.texto}
          </AlertDescription>
        </Alert>
      )}

      {sinCalculo ? (
        <div className="space-y-1">
          <p className="font-medium text-gray-900 dark:text-gray-100">Sin cálculo</p>
          <p className="text-gray-600 dark:text-gray-300">
            {cuartil?.motivo ?? 'Todavía no hay un cálculo para este sensor.'}
          </p>
        </div>
      ) : (
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
          <div>
            <dt className="text-gray-500 dark:text-gray-400">Muestras</dt>
            <dd className="font-medium">{cuartil.muestras}</dd>
          </div>
          <div>
            <dt className="text-gray-500 dark:text-gray-400">Atípicos</dt>
            <dd className="font-medium">{cuartil.atipicos}</dd>
          </div>
          <div>
            <dt className="text-gray-500 dark:text-gray-400">Q1</dt>
            <dd className="font-medium">{numero(cuartil.q1)}</dd>
          </div>
          <div>
            <dt className="text-gray-500 dark:text-gray-400">Mediana</dt>
            <dd className="font-medium">{numero(cuartil.mediana)}</dd>
          </div>
          <div>
            <dt className="text-gray-500 dark:text-gray-400">Q3</dt>
            <dd className="font-medium">{numero(cuartil.q3)}</dd>
          </div>
          <div>
            <dt className="text-gray-500 dark:text-gray-400">IQR</dt>
            <dd className="font-medium">{numero(cuartil.iqr)}</dd>
          </div>
          <div>
            <dt className="text-gray-500 dark:text-gray-400">Límite inferior</dt>
            <dd className="font-medium">{numero(cuartil.limite_inferior)}</dd>
          </div>
          <div>
            <dt className="text-gray-500 dark:text-gray-400">Límite superior</dt>
            <dd className="font-medium">{numero(cuartil.limite_superior)}</dd>
          </div>
          <div className="col-span-2">
            <dt className="text-gray-500 dark:text-gray-400">Calculado el</dt>
            <dd className="font-medium">{fechaLegible(cuartil.calculado_en)}</dd>
          </div>
        </dl>
      )}

      {isAdmin && (
        <div className="flex justify-end border-t pt-4">
          <Button variant="outline" onClick={() => { void recalcular(); }} disabled={recalculando}>
            {recalculando ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            {recalculando ? 'Recalculando...' : 'Recalcular ahora'}
          </Button>
        </div>
      )}
    </div>
  );
}
