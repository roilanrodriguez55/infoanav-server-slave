import { useEffect, useState, type ReactNode } from 'react';
import { useParams } from 'react-router-dom';
import { useVolver } from '@/hooks/useVolver';
import { AlertCircle, Loader2, Zap } from 'lucide-react';
import { FormPage } from '@/components/common/FormPage';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { plantasService, type PlantaRegistro } from '@/services/api/plantasApi';
import PlantaForm from './PlantaForm';

export default function PlantaPage() {
  const { id } = useParams<{ id: string }>();
  const [planta, setPlanta] = useState<PlantaRegistro | null>(null);
  const [listo, setListo] = useState(!id);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    const cargar = async () => {
      try {
        const dato = await plantasService.getPlanta(id);
        if (dato) {
          setPlanta(dato);
        } else {
          setError('No se encontró la planta');
        }
      } catch {
        setError('No se pudo cargar la planta');
      }
      setListo(true);
    };
    void cargar();
  }, [id]);

  const volver = useVolver('/equipamiento?tab=plantas');

  let contenido: ReactNode;
  if (error) {
    contenido = (
      <Alert className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20">
        <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
        <AlertDescription className="text-red-700 dark:text-red-300">{error}</AlertDescription>
      </Alert>
    );
  } else if (!listo) {
    contenido = (
      <div className="flex items-center justify-center py-12 text-gray-600 dark:text-gray-300">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-icon" />
        Cargando planta...
      </div>
    );
  } else {
    contenido = (
      <PlantaForm
        key={planta?.id_planta ?? 'nueva'}
        planta={planta}
        onTerminado={volver}
        onCancelar={volver}
      />
    );
  }

  return (
    <FormPage
      icon={Zap}
      title={id ? 'Editar planta' : 'Nueva planta'}
      description="Grupo electrógeno"
      onBack={volver}
    >
      {contenido}
    </FormPage>
  );
}
