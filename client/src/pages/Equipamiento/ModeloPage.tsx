import { useEffect, useState, type ReactNode } from 'react';
import { useParams } from 'react-router-dom';
import { useVolver } from '@/hooks/useVolver';
import { AlertCircle, Loader2, Package } from 'lucide-react';
import { FormPage } from '@/components/common/FormPage';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { equiposService, type ModeloEquipo, type TipoEquipo } from '@/services/api/equiposApi';
import { ModeloForm } from './ModeloForm';

interface Datos {
  tipos: TipoEquipo[];
  modelo: ModeloEquipo | null;
}

export default function ModeloPage() {
  const { id } = useParams<{ id: string }>();
  const [datos, setDatos] = useState<Datos | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const cargar = async () => {
      try {
        const [tipos, modelo] = await Promise.all([
          equiposService.getTipos(),
          id ? equiposService.getModelo(id) : Promise.resolve(null),
        ]);
        if (id && !modelo) {
          setError('No se encontró el modelo');
          return;
        }
        setDatos({ tipos, modelo });
      } catch {
        setError('No se pudo cargar el modelo');
      }
    };
    void cargar();
  }, [id]);

  const volver = useVolver('/equipamiento?tab=modelos');

  let contenido: ReactNode;
  if (error) {
    contenido = (
      <Alert className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20">
        <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
        <AlertDescription className="text-red-700 dark:text-red-300">{error}</AlertDescription>
      </Alert>
    );
  } else if (!datos) {
    contenido = (
      <div className="flex items-center justify-center py-12 text-gray-600 dark:text-gray-300">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-icon" />
        Cargando modelo...
      </div>
    );
  } else {
    contenido = (
      <ModeloForm modelo={datos.modelo} tipos={datos.tipos} onTerminado={volver} onCancelar={volver} />
    );
  }

  return (
    <FormPage
      icon={Package}
      title={id ? 'Editar modelo' : 'Nuevo modelo'}
      description="Catálogo de modelos por tipo de equipamiento"
      onBack={volver}
    >
      {contenido}
    </FormPage>
  );
}
