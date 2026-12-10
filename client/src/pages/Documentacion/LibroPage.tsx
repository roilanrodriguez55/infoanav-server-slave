import { useEffect, useState, type ReactNode } from 'react';
import { useParams } from 'react-router-dom';
import { useVolver } from '@/hooks/useVolver';
import { AlertCircle, BookOpen, Loader2 } from 'lucide-react';
import { FormPage } from '@/components/common/FormPage';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { documentacionService, type LibroRegistro } from '@/services/api/documentacionApi';
import { useCatalogosDocumentacion } from './useCatalogosDocumentacion';
import LibroForm from './LibroForm';

export default function LibroPage() {
  const { id } = useParams<{ id: string }>();
  const { catalogos, error: errorCatalogos, crearEn } = useCatalogosDocumentacion();
  const [libro, setLibro] = useState<LibroRegistro | null>(null);
  const [listo, setListo] = useState(!id);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    const cargar = async () => {
      try {
        const dato = await documentacionService.getLibro(id);
        if (dato) {
          setLibro(dato);
        } else {
          setError('No se encontró el libro');
        }
      } catch {
        setError('No se pudo cargar el libro');
      }
      setListo(true);
    };
    void cargar();
  }, [id]);

  const volver = useVolver('/documentacion');

  let contenido: ReactNode;
  if (error ?? errorCatalogos) {
    contenido = (
      <Alert className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20">
        <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
        <AlertDescription className="text-red-700 dark:text-red-300">{error ?? errorCatalogos}</AlertDescription>
      </Alert>
    );
  } else if (!listo) {
    contenido = (
      <div className="flex items-center justify-center py-12 text-gray-600 dark:text-gray-300">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-icon" />
        Cargando libro...
      </div>
    );
  } else {
    contenido = (
      <LibroForm
        key={libro?.id_libro ?? 'nuevo'}
        libro={libro}
        catalogos={catalogos}
        crearEn={crearEn}
        onTerminado={volver}
        onCancelar={volver}
      />
    );
  }

  return (
    <FormPage
      icon={BookOpen}
      title={id ? 'Editar libro' : 'Nuevo libro'}
      description="Libro de la biblioteca"
      onBack={volver}
    >
      {contenido}
    </FormPage>
  );
}
