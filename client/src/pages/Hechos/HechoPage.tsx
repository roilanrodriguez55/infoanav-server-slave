import { useEffect, useState, type ReactNode } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useVolver } from '@/hooks/useVolver';
import { AlertCircle, Loader2, ShieldAlert } from 'lucide-react';
import { FormPage } from '@/components/common/FormPage';
import HechoForm from '@/components/senal/HechoForm';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { hechosService, type HechoRegistro } from '@/services/api/hechosApi';
import { etiquetaSenal } from '@/lib/utils';

export default function HechoPage() {
  const { id } = useParams<{ id: string }>();
  // Desde la pestaña de la señal llega ?senal=<id>, que fija la señal del formulario.
  const [searchParams] = useSearchParams();
  const idSenal = searchParams.get('senal');
  const [hecho, setHecho] = useState<HechoRegistro | null>(null);
  const [listo, setListo] = useState(!id);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    const cargar = async () => {
      try {
        const dato = await hechosService.getHecho(id);
        if (dato) {
          setHecho(dato);
        } else {
          setError('No se encontró el hecho');
        }
      } catch {
        setError('No se pudo cargar el hecho');
      }
      setListo(true);
    };
    void cargar();
  }, [id]);

  const volver = useVolver('/hechos');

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
        Cargando hecho...
      </div>
    );
  } else {
    contenido = (
      <HechoForm
        key={hecho?.id_hecho ?? 'nuevo'}
        idSenal={idSenal}
        hecho={hecho}
        onTerminado={volver}
        onCancelar={volver}
      />
    );
  }

  return (
    <FormPage
      icon={ShieldAlert}
      title={id ? 'Editar hecho' : 'Nuevo hecho'}
      description={hecho?.senal ? etiquetaSenal(hecho.senal.codigo_lsm, hecho.senal.nombre) : 'Hecho extraordinario de la señal'}
      onBack={volver}
    >
      {contenido}
    </FormPage>
  );
}
