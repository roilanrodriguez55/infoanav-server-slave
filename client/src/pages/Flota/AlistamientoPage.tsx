import { useSearchParams } from 'react-router-dom';
import { CalendarClock } from 'lucide-react';
import { FormPage } from '@/components/common/FormPage';
import { useVolver } from '@/hooks/useVolver';
import { RegistrarMes } from './AlistamientoTab';

export default function AlistamientoPage() {
  const [searchParams] = useSearchParams();
  const anoParam = Number(searchParams.get('ano'));
  const anoInicial = Number.isInteger(anoParam) && anoParam > 0 ? anoParam : new Date().getFullYear();
  const volver = useVolver('/flota?tab=alistamiento');

  return (
    <FormPage
      icon={CalendarClock}
      title="Registrar mes de alistamiento"
      description="Días de misión, días F/S y fechas del mes para un buque"
      onBack={volver}
    >
      <RegistrarMes anoInicial={anoInicial} onTerminado={volver} onCancelar={volver} />
    </FormPage>
  );
}
