import { useEffect, useState, type ReactNode } from 'react';
import { useParams } from 'react-router-dom';
import { useVolver } from '@/hooks/useVolver';
import { AlertCircle, Loader2, Radio } from 'lucide-react';
import { FormPage } from '@/components/common/FormPage';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { monitoreoService, type SensorRegistro } from '@/services/api/monitoreoApi';
import SensorForm from './SensorForm';

export default function SensorPage() {
  const { id } = useParams<{ id: string }>();
  const [sensor, setSensor] = useState<SensorRegistro | null>(null);
  const [listo, setListo] = useState(!id);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    const cargar = async () => {
      try {
        const dato = await monitoreoService.getSensor(id);
        if (dato) {
          setSensor(dato);
        } else {
          setError('No se encontró el sensor');
        }
      } catch {
        setError('No se pudo cargar el sensor');
      }
      setListo(true);
    };
    void cargar();
  }, [id]);

  const volver = useVolver('/monitoreo');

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
        Cargando sensor...
      </div>
    );
  } else {
    contenido = (
      <SensorForm
        key={sensor?.id_sensor ?? 'nuevo'}
        sensor={sensor}
        onTerminado={volver}
        onCancelar={volver}
      />
    );
  }

  return (
    <FormPage
      icon={Radio}
      title={id ? 'Editar sensor' : 'Nuevo sensor'}
      description="Sensor de monitoreo de una señal"
      onBack={volver}
    >
      {contenido}
    </FormPage>
  );
}
