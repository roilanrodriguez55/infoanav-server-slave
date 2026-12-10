import { useEffect, useState, type ReactNode } from 'react';
import { useParams } from 'react-router-dom';
import { useVolver } from '@/hooks/useVolver';
import { AlertCircle, Loader2, Wrench } from 'lucide-react';
import { FormPage } from '@/components/common/FormPage';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { senalesService } from '@/services/api/senalesApi';
import { mantenimientosService } from '@/services/api/mantenApi';
import { planMantService, type PlanMantenimiento } from '@/services/api/planMantApi';
import type { SenalOpcion, TipoOpcion } from '@/lib/planMantenimiento';
import { PlanFormPanel } from './PlanFormPanel';

export default function PlanPage() {
  const { id } = useParams<{ id: string }>();
  const [senales, setSenales] = useState<SenalOpcion[]>([]);
  const [tipos, setTipos] = useState<TipoOpcion[]>([]);
  const [plan, setPlan] = useState<PlanMantenimiento | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Los catalogos solo llenan los selectores; si fallan, quedan vacios.
    void senalesService.getSenales().then((res) => {
      if (res.success && Array.isArray(res.data)) setSenales(res.data as SenalOpcion[]);
    });
    void mantenimientosService.getTiposMantenimiento().then((res) => {
      if (res.success && Array.isArray(res.data)) setTipos(res.data as TipoOpcion[]);
    });
  }, []);

  useEffect(() => {
    if (!id) return;
    void planMantService.getById(id).then((res) => {
      const fila = Array.isArray(res.data) ? (res.data[0] as PlanMantenimiento | undefined) : undefined;
      if (res.success && fila) setPlan(fila);
      else setError('No se pudo cargar el plan');
    });
  }, [id]);

  const volver = useVolver('/plan-mantenimiento');

  let contenido: ReactNode;
  if (error) {
    contenido = (
      <Alert className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20">
        <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
        <AlertDescription className="text-red-700 dark:text-red-300">{error}</AlertDescription>
      </Alert>
    );
  } else if (id && !plan) {
    contenido = (
      <div className="flex items-center justify-center py-12 text-gray-600 dark:text-gray-300">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-icon" />
        Cargando plan...
      </div>
    );
  } else {
    contenido = (
      <PlanFormPanel plan={plan} senales={senales} tipos={tipos} onCerrar={volver} onGuardado={volver} />
    );
  }

  return (
    <FormPage
      icon={Wrench}
      title={id ? 'Editar plan' : 'Nuevo plan'}
      description="Programe un mantenimiento para una señal en una fecha determinada"
      onBack={volver}
    >
      {contenido}
    </FormPage>
  );
}
