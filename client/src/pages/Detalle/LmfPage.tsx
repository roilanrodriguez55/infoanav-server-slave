import { useEffect, useState, type ReactNode } from 'react';
import { useParams } from 'react-router-dom';
import { useVolver } from '@/hooks/useVolver';
import { AlertCircle, Anchor, Loader2 } from 'lucide-react';
import { FormPage } from '@/components/common/FormPage';
import { LmfForm } from '@/components/senal/TabLmf';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { lmfService, precargaDesdeFondeo, type LmfRegistro, type LmfTexto } from '@/services/api/lmfApi';

interface Datos {
  lmf: LmfRegistro | null;
  inicial: Partial<LmfTexto>;
  aviso: string | null;
}

export default function LmfPage() {
  const { idSenal = '', id } = useParams<{ idSenal: string; id: string }>();
  const [datos, setDatos] = useState<Datos | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const cargar = async () => {
      if (id) {
        try {
          const lmf = await lmfService.getLmf(id);
          if (lmf) {
            setDatos({ lmf, inicial: {}, aviso: null });
          } else {
            setError('No se encontró la operación de Leva, Mantenimiento y Fondeo (LMF)');
          }
        } catch {
          setError('No se pudo cargar la operación de Leva, Mantenimiento y Fondeo (LMF)');
        }
        return;
      }

      // Al registrar, el grupo de fondeo se precarga con el sistema_fondeo actual de la señal.
      try {
        const precarga = precargaDesdeFondeo(await lmfService.getSistemaFondeo(idSenal));
        if ('error' in precarga) {
          setDatos({ lmf: null, inicial: {}, aviso: `${precarga.error} El fondeo no se precargó.` });
        } else {
          setDatos({ lmf: null, inicial: precarga.valores, aviso: null });
        }
      } catch {
        setDatos({
          lmf: null,
          inicial: {},
          aviso: 'No se pudo leer el fondeo actual de la señal. El fondeo no se precargó.',
        });
      }
    };
    void cargar();
  }, [id, idSenal]);

  const volver = useVolver(`/gestion-senales/${idSenal}?tab=lmf`);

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
        Cargando operación de LMF...
      </div>
    );
  } else {
    contenido = (
      <LmfForm
        key={datos.lmf?.id_lmf ?? 'nuevo'}
        idSenal={idSenal}
        lmf={datos.lmf}
        inicial={datos.inicial}
        aviso={datos.aviso}
        onTerminado={volver}
        onCancelar={volver}
      />
    );
  }

  return (
    <FormPage
      icon={Anchor}
      title={id ? 'Editar LMF' : 'Registrar LMF'}
      description="Operación de leva, mantenimiento y fondeo de la señal"
      onBack={volver}
    >
      {contenido}
    </FormPage>
  );
}
