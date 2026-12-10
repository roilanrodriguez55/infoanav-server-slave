import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { format, isValid } from 'date-fns';
import { es } from 'date-fns/locale';
import { AlertTriangle, Loader2 } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { SeveridadBadge } from '@/components/common/SeveridadBadge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { etiquetaSenal } from '@/lib/utils';
import { monitoreoService, type FallaMonitoreo } from '@/services/api/monitoreoApi';

const fechaLegible = (valor: string | null): string => {
  if (!valor) return '—';
  const date = new Date(valor);
  return isValid(date) ? format(date, 'dd/MM/yyyy HH:mm', { locale: es }) : '—';
};

export default function FallasMonitoreoTab() {
  const [fallas, setFallas] = useState<FallaMonitoreo[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    monitoreoService
      .listFallasAutomaticasAbiertas()
      .then(setFallas)
      .catch(() => setError('No se pudieron cargar las fallas automáticas'))
      .finally(() => setCargando(false));
  }, []);

  if (cargando) {
    return (
      <div className="flex items-center justify-center py-12 text-gray-600 dark:text-gray-300">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-icon" />
        Cargando fallas...
      </div>
    );
  }

  if (error) {
    return (
      <Alert className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20">
        <AlertDescription className="text-red-700 dark:text-red-300">{error}</AlertDescription>
      </Alert>
    );
  }

  if (fallas.length === 0) {
    return <EmptyState icon={<AlertTriangle />} title="Sin fallas automáticas abiertas" description="Las fallas detectadas por el monitoreo aparecen aquí hasta que se restablecen." />;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow className="bg-gray-100 dark:bg-gray-700">
          <TableHead className="font-semibold">Fecha</TableHead>
          <TableHead className="font-semibold">Señal</TableHead>
          <TableHead className="font-semibold">Sensor</TableHead>
          <TableHead className="font-semibold">Severidad</TableHead>
          <TableHead className="font-semibold">Causa</TableHead>
          <TableHead className="font-semibold text-center">Acciones</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {fallas.map((falla) => (
          <TableRow key={falla.id_falla} className="hover:bg-gray-50 dark:hover:bg-gray-700">
            <TableCell>{fechaLegible(falla.fecha_falla)}</TableCell>
            <TableCell>{etiquetaSenal(falla.senales?.codigo_lsm, falla.senales?.nombre)}</TableCell>
            <TableCell>{falla.sensor?.nombre ?? '—'}</TableCell>
            <TableCell>
              <SeveridadBadge severidad={falla.severidad} />
            </TableCell>
            <TableCell className="max-w-xs truncate">{falla.causa_de_falla ?? '—'}</TableCell>
            <TableCell>
              <div className="flex justify-center">
                <Link to={`/gestion-fallas/${falla.id_falla}`} className="text-blue-600 hover:underline dark:text-blue-400">
                  Ver falla
                </Link>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
