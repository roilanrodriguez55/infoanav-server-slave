import { useParams } from 'react-router-dom';
import { Ship } from 'lucide-react';
import { FormPage } from '@/components/common/FormPage';
import { useVolver } from '@/hooks/useVolver';
import BuqueFicha from './BuqueFicha';

export default function BuquePage() {
  const { id } = useParams<{ id: string }>();
  const volver = useVolver('/flota?tab=buques');

  return (
    <FormPage
      icon={Ship}
      title={id ? 'Ficha del buque' : 'Nuevo buque'}
      description="Datos técnicos, certificados y dotación del buque"
      onBack={volver}
    >
      <BuqueFicha key={id ?? 'nuevo'} idBuque={id ?? null} onTerminado={volver} onCancelar={volver} />
    </FormPage>
  );
}
