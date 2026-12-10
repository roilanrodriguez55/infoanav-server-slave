import { useEffect, useState, type ReactNode } from 'react';
import { useParams } from 'react-router-dom';
import { useVolver } from '@/hooks/useVolver';
import { AlertCircle, Loader2, UserCog } from 'lucide-react';
import { FormPage } from '@/components/common/FormPage';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { usersService, type Usuario } from '@/services/api/usersApi';
import UsuarioDialog from './UsuarioDialog';

export default function UsuarioPage() {
  const { id } = useParams<{ id: string }>();
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let vigente = true;
    void usersService
      .list()
      .then((lista) => {
        if (!vigente) return;
        const encontrado = lista.find((u) => u.id === id);
        if (encontrado) setUsuario(encontrado);
        else setError('No se encontró el usuario');
      })
      .catch((err: unknown) => {
        if (vigente) setError(err instanceof Error ? err.message : 'No se pudo cargar el usuario');
      });
    return () => {
      vigente = false;
    };
  }, [id]);

  const volver = useVolver('/usuarios');

  let contenido: ReactNode;
  if (error) {
    contenido = (
      <Alert className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20">
        <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
        <AlertDescription className="text-red-700 dark:text-red-300">{error}</AlertDescription>
      </Alert>
    );
  } else if (id && !usuario) {
    contenido = (
      <div className="flex items-center justify-center py-12 text-gray-600 dark:text-gray-300">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-icon" />
        Cargando usuario...
      </div>
    );
  } else {
    contenido = <UsuarioDialog usuario={usuario} onCerrar={volver} />;
  }

  return (
    <FormPage
      icon={UserCog}
      title={id ? 'Editar usuario' : 'Nuevo usuario'}
      description="Rol, cargo, empresa y contraseña del usuario del panel"
      onBack={volver}
    >
      {contenido}
    </FormPage>
  );
}
