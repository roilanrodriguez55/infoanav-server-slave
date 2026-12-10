import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart3, Loader2, Pencil, Plus, Radio, Trash2 } from 'lucide-react';
import { useAuth } from '@/context/useAuth';
import { EmptyState } from '@/components/common/EmptyState';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  monitoreoService,
  type SensorCuartiles,
  type SensorRegistro,
} from '@/services/api/monitoreoApi';
import CuartilesPanel from './CuartilesPanel';

interface DatosSensores {
  sensores: SensorRegistro[];
  cuartiles: Record<string, SensorCuartiles>;
}

const leerSensores = async (): Promise<DatosSensores> => {
  const sensores = await monitoreoService.listSensores();
  const cuartiles = await monitoreoService.ultimosCuartiles(sensores.map((sensor) => sensor.id_sensor));
  return { sensores, cuartiles };
};

const formatoLimites = (sensor: SensorRegistro): string => {
  if (sensor.limite_inferior === null && sensor.limite_superior === null) return '—';
  return `${sensor.limite_inferior ?? '—'} a ${sensor.limite_superior ?? '—'}`;
};

export default function SensoresTab() {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [datos, setDatos] = useState<DatosSensores>({ sensores: [], cuartiles: {} });
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<{ tipo: 'success' | 'error'; texto: string } | null>(null);
  const [sensorEstadistica, setSensorEstadistica] = useState<SensorRegistro | null>(null);
  const [sensorEliminar, setSensorEliminar] = useState<SensorRegistro | null>(null);
  const [eliminando, setEliminando] = useState(false);

  const recargar = () => {
    leerSensores().then(setDatos).catch(() => setError('No se pudieron cargar los sensores'));
  };

  useEffect(() => {
    leerSensores()
      .then(setDatos)
      .catch(() => setError('No se pudieron cargar los sensores'))
      .finally(() => setCargando(false));
  }, []);

  const eliminar = async () => {
    if (!sensorEliminar) return;
    setEliminando(true);
    const respuesta = await monitoreoService.eliminarSensor(sensorEliminar.id_sensor);
    setEliminando(false);
    setSensorEliminar(null);
    setAviso(respuesta.success
      ? { tipo: 'success', texto: 'Sensor eliminado' }
      : { tipo: 'error', texto: respuesta.message });
    if (respuesta.success) recargar();
  };

  if (cargando) {
    return (
      <div className="flex items-center justify-center py-12 text-gray-600 dark:text-gray-300">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-icon" />
        Cargando sensores...
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <Alert className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20">
          <AlertDescription className="text-red-700 dark:text-red-300">{error}</AlertDescription>
        </Alert>
      )}

      {aviso && (
        <Alert className={aviso.tipo === 'success'
          ? 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20'
          : 'border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20'}>
          <AlertDescription className={aviso.tipo === 'success'
            ? 'text-green-700 dark:text-green-300'
            : 'text-red-700 dark:text-red-300'}>
            {aviso.texto}
          </AlertDescription>
        </Alert>
      )}

      {isAdmin && (
        <div className="flex justify-end">
          <Button variant="brand" onClick={() => { void navigate('/monitoreo/sensores/nuevo'); }}>
            <Plus className="h-4 w-4" />
            Nuevo sensor
          </Button>
        </div>
      )}

      {datos.sensores.length === 0 ? (
        <EmptyState icon={<Radio />} title="Sin sensores" description="Todavía no hay sensores registrados." />
      ) : (
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-100 dark:bg-gray-700">
              <TableHead className="font-semibold">Nombre</TableHead>
              <TableHead className="font-semibold">Clave</TableHead>
              <TableHead className="font-semibold">Categoría</TableHead>
              <TableHead className="font-semibold">Unidad</TableHead>
              <TableHead className="font-semibold">Límites</TableHead>
              <TableHead className="font-semibold text-center">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {datos.sensores.map((sensor) => (
              <TableRow key={sensor.id_sensor} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                <TableCell>
                  <div className="flex flex-wrap items-center gap-2">
                    <span>{sensor.nombre ?? '—'}</span>
                    {sensor.es_predeterminado && (
                      <Badge className="bg-blue-light-50 text-blue-light-700 dark:bg-blue-light-900 dark:text-blue-light-300">
                        Predeterminado
                      </Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell>{sensor.clave_medicion ?? '—'}</TableCell>
                <TableCell>{sensor.categoria?.nombre ?? '—'}</TableCell>
                <TableCell>{sensor.unidad?.nombre ?? '—'}</TableCell>
                <TableCell>
                  <div className="flex flex-wrap items-center gap-2">
                    <span>{formatoLimites(sensor)}</span>
                    {sensor.limites_automaticos && (
                      <Badge
                        title="Límites calculados automáticamente (IQR)"
                        className="bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200"
                      >
                        Auto
                      </Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex justify-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Estadística IQR de ${sensor.nombre ?? 'el sensor'}`}
                      onClick={() => { setSensorEstadistica(sensor); }}
                      className="text-icon hover:text-icon-strong"
                    >
                      <BarChart3 className="h-4 w-4" />
                    </Button>
                    {isAdmin && (
                      <>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Editar sensor ${sensor.nombre ?? ''}`}
                          onClick={() => { void navigate(`/monitoreo/sensores/editar/${sensor.id_sensor}`); }}
                          className="text-icon hover:text-icon-strong"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        {!sensor.es_predeterminado && (
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Eliminar sensor ${sensor.nombre ?? ''}`}
                            onClick={() => { setSensorEliminar(sensor); }}
                            className="text-red-600 hover:text-red-700 dark:text-red-400"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <Dialog open={sensorEstadistica !== null} onOpenChange={(abierto) => { if (!abierto) setSensorEstadistica(null); }}>
        {sensorEstadistica && (
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Estadística IQR</DialogTitle>
              <DialogDescription>{sensorEstadistica.nombre ?? 'Sensor sin nombre'}</DialogDescription>
            </DialogHeader>
            <CuartilesPanel
              cuartil={datos.cuartiles[sensorEstadistica.id_sensor]}
              isAdmin={isAdmin}
              onRecalculado={recargar}
            />
          </DialogContent>
        )}
      </Dialog>

      <AlertDialog open={sensorEliminar !== null} onOpenChange={(abierto) => { if (!abierto) setSensorEliminar(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Está seguro?</AlertDialogTitle>
            <AlertDialogDescription>
              Se eliminará el sensor
              {sensorEliminar && <span className="font-semibold"> {sensorEliminar.nombre}</span>}
              {' '}y se darán de baja sus vínculos con señales. Esta acción no se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={eliminando}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => { void eliminar(); }}
              disabled={eliminando}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {eliminando ? 'Eliminando...' : 'Eliminar'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
