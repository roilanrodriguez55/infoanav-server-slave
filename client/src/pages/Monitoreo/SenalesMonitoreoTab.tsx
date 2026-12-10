import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { format, isValid } from 'date-fns';
import { es } from 'date-fns/locale';
import { Anchor, Link2Off, Loader2, Plus } from 'lucide-react';
import { CommandSelect } from '@/components/ui/CommandSelect';
import { EmptyState } from '@/components/common/EmptyState';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { etiquetaSenal, esVacio } from '@/lib/utils';
import {
  monitoreoService,
  type MedicionSensor,
  type SensorRegistro,
  type VinculoSenalSensor,
} from '@/services/api/monitoreoApi';
import { senalesService, type CatalogoItem } from '@/services/api/senalesApi';

interface GrupoSenal {
  idSenal: string;
  etiqueta: string;
  vinculos: VinculoSenalSensor[];
}

const fechaLegible = (valor: string): string => {
  const date = new Date(valor);
  return isValid(date) ? format(date, 'dd/MM/yyyy HH:mm', { locale: es }) : '—';
};

export default function SenalesMonitoreoTab() {
  const [vinculos, setVinculos] = useState<VinculoSenalSensor[]>([]);
  const [medidas, setMedidas] = useState<Record<string, MedicionSensor | null>>({});
  const [senales, setSenales] = useState<CatalogoItem[]>([]);
  const [sensores, setSensores] = useState<SensorRegistro[]>([]);
  const [idSenal, setIdSenal] = useState('');
  const [idSensor, setIdSensor] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  const cargar = useCallback(
    () =>
      monitoreoService
        .listVinculos()
        .then((lista) =>
          Promise.all(
            lista.map((vinculo): Promise<[string, MedicionSensor | null]> =>
              monitoreoService
                .getUltimaMedicion(vinculo.id_senal, vinculo.id_sensor)
                .then((medicion): [string, MedicionSensor | null] => [vinculo.id_senal_sensor, medicion])
            )
          ).then((pares) => {
            setVinculos(lista);
            setMedidas(Object.fromEntries(pares));
            setError(null);
          })
        )
        .catch(() => {
          setError('No se pudieron cargar las señales monitoreadas');
        })
        .finally(() => {
          setCargando(false);
        }),
    []
  );

  useEffect(() => {
    void cargar();
    void senalesService.getSenales().then((res) => {
      if (res.success && Array.isArray(res.data)) {
        setSenales(
          (res.data as { id_senal: string; codigo_lsm: string; nombre: string | null }[]).map((senal) => ({
            id: senal.id_senal,
            nombre: etiquetaSenal(senal.codigo_lsm, senal.nombre),
          }))
        );
      }
    });
    void monitoreoService.listSensores().then(setSensores).catch(() => setError('No se pudieron cargar los sensores'));
  }, [cargar]);

  const grupos = useMemo<GrupoSenal[]>(() => {
    const mapa = new Map<string, GrupoSenal>();
    for (const vinculo of vinculos) {
      const grupo = mapa.get(vinculo.id_senal) ?? {
        idSenal: vinculo.id_senal,
        etiqueta: etiquetaSenal(vinculo.senal?.codigo_lsm, vinculo.senal?.nombre),
        vinculos: [],
      };
      grupo.vinculos.push(vinculo);
      mapa.set(vinculo.id_senal, grupo);
    }
    return [...mapa.values()];
  }, [vinculos]);

  const vincular = async (event: FormEvent) => {
    event.preventDefault();
    if (esVacio(idSenal) || esVacio(idSensor)) {
      setError('Elige una señal y un sensor');
      return;
    }
    setGuardando(true);
    setError(null);
    const respuesta = await monitoreoService.vincularSensor(idSenal, idSensor);
    setGuardando(false);
    if (respuesta.success) {
      setIdSensor('');
      setCargando(true);
      await cargar();
    } else {
      setError(respuesta.message);
    }
  };

  const desvincular = async (vinculo: VinculoSenalSensor) => {
    setError(null);
    const respuesta = await monitoreoService.desvincularSensor(vinculo.id_senal_sensor);
    if (respuesta.success) {
      await cargar();
    } else {
      setError(respuesta.message);
    }
  };

  if (cargando) {
    return (
      <div className="flex items-center justify-center py-12 text-gray-600 dark:text-gray-300">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-icon" />
        Cargando señales...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <Alert className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20">
          <AlertDescription className="text-red-700 dark:text-red-300">{error}</AlertDescription>
        </Alert>
      )}

      <form onSubmit={(e) => { void vincular(e); }} className="grid grid-cols-1 items-end gap-3 md:grid-cols-[1fr_1fr_auto]">
        <CommandSelect
          label="Señal"
          placeholder="Seleccione una señal"
          searchPlaceholder="Buscar por código o nombre..."
          items={senales}
          value={idSenal}
          onValueChange={setIdSenal}
          disabled={guardando}
        />
        <CommandSelect
          label="Sensor"
          placeholder="Seleccione un sensor"
          searchPlaceholder="Buscar sensor..."
          items={sensores.map((sensor) => ({ id: sensor.id_sensor, nombre: sensor.nombre ?? sensor.clave_medicion ?? '' }))}
          value={idSensor}
          onValueChange={setIdSensor}
          disabled={guardando}
        />
        <Button type="submit" variant="brand" disabled={guardando}>
          <Plus className="h-4 w-4" />
          Vincular
        </Button>
      </form>

      {grupos.length === 0 ? (
        <EmptyState icon={<Anchor />} title="Sin señales monitoreadas" description="Vincula un sensor a una señal para ver sus últimas mediciones." />
      ) : (
        grupos.map((grupo) => (
          <Card key={grupo.idSenal} className="shadow-md border-gray-200 dark:border-gray-700 dark:bg-gray-800">
            <CardHeader>
              <CardTitle className="text-lg text-gray-800 dark:text-white">{grupo.etiqueta}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {grupo.vinculos.map((vinculo) => {
                const medicion = medidas[vinculo.id_senal_sensor] ?? null;
                const nombre = vinculo.sensor?.nombre ?? vinculo.id_sensor;
                return (
                  <div key={vinculo.id_senal_sensor} className="flex flex-col gap-2 rounded-md border p-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-medium">{nombre}</p>
                      <p className="text-sm text-muted-foreground">
                        {medicion
                          ? `Última medición: ${medicion.valor} (${fechaLegible(medicion.fecha_medicion)})`
                          : 'Sin mediciones'}
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      aria-label={`Desvincular sensor ${nombre} de ${grupo.etiqueta}`}
                      onClick={() => { void desvincular(vinculo); }}
                    >
                      <Link2Off className="h-4 w-4" />
                      Desvincular
                    </Button>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}
