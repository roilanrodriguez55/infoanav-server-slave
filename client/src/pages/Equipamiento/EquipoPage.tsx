import { useEffect, useState, type ReactNode } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useVolver } from '@/hooks/useVolver';
import { AlertCircle, Loader2, Package } from 'lucide-react';
import { FormPage } from '@/components/common/FormPage';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  equiposService,
  type EquipoRegistro,
  type EquiposCatalogos,
  type TipoEquipo,
} from '@/services/api/equiposApi';
import { EquipoForm } from './EquipoForm';

interface Datos {
  tipo: TipoEquipo;
  catalogos: EquiposCatalogos;
  equipo: EquipoRegistro | null;
}

export default function EquipoPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const idTipo = searchParams.get('tipo');
  const [datos, setDatos] = useState<Datos | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const cargar = async () => {
      try {
        const [tipos, catalogos, equipo] = await Promise.all([
          equiposService.getTipos(),
          equiposService.getCatalogos(),
          id ? equiposService.getEquipo(id) : Promise.resolve(null),
        ]);
        const tipo = tipos.find((item) => item.id_tipo_equipamiento === (equipo?.id_tipo_equipamiento ?? idTipo));
        if (!tipo || (id && !equipo)) {
          setError('No se encontró el equipo o su tipo de equipamiento');
          return;
        }
        setDatos({ tipo, catalogos, equipo });
      } catch {
        setError('No se pudo cargar el equipo');
      }
    };
    void cargar();
  }, [id, idTipo]);

  const volver = useVolver('/equipamiento');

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
        Cargando equipo...
      </div>
    );
  } else {
    contenido = (
      <EquipoForm
        tipo={datos.tipo}
        catalogos={datos.catalogos}
        equipo={datos.equipo}
        onTerminado={volver}
        onCancelar={volver}
      />
    );
  }

  return (
    <FormPage
      icon={Package}
      title={id ? 'Editar equipo' : 'Nuevo equipo'}
      description={datos?.tipo.nombre ?? ''}
      onBack={volver}
    >
      {contenido}
    </FormPage>
  );
}
