import { useEffect, useState, type ReactNode } from 'react';
import { useParams } from 'react-router-dom';
import { useVolver } from '@/hooks/useVolver';
import { AlertCircle, Loader2, Users } from 'lucide-react';
import { FormPage } from '@/components/common/FormPage';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { flotaService, type PersonaRegistro } from '@/services/api/flotaApi';
import PersonaForm from './PersonaForm';

export default function PersonaPage() {
  const { id } = useParams<{ id: string }>();
  const [persona, setPersona] = useState<PersonaRegistro | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    void flotaService.getPersona(id).then((respuesta) => {
      if (respuesta.success && respuesta.data) setPersona(respuesta.data);
      else setError('No se pudo cargar la persona');
    });
  }, [id]);

  const volver = useVolver('/flota?tab=personal');

  let contenido: ReactNode;
  if (error) {
    contenido = (
      <Alert className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20">
        <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
        <AlertDescription className="text-red-700 dark:text-red-300">{error}</AlertDescription>
      </Alert>
    );
  } else if (id && !persona) {
    contenido = (
      <div className="flex items-center justify-center py-12 text-gray-600 dark:text-gray-300">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-icon" />
        Cargando persona...
      </div>
    );
  } else {
    contenido = <PersonaForm persona={persona} onTerminado={volver} onCancelar={volver} />;
  }

  return (
    <FormPage
      icon={Users}
      title={id ? 'Editar persona' : 'Nueva persona'}
      description="Datos personales, laborales y de formación del personal"
      onBack={volver}
    >
      {contenido}
    </FormPage>
  );
}
